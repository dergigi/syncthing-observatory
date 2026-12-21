"""One dedicated Syncthing share per reporter and one latest status file."""
import json
import math
import os
from pathlib import Path
import re
import stat
import tempfile
import time

LIMIT = 2 * 1024 * 1024
FILENAME = "status.json"
ID = re.compile(r"[A-Z2-7]{7}(?:-[A-Z2-7]{7}){7}")
COUNTS = ("globalBytes", "globalFiles", "localBytes", "localFiles", "needBytes",
          "needFiles", "needDeletes", "needTotalItems", "pullErrors")


def channel_id(device):
    return "observatory-" + device[:7].lower()


def channel(config, me):
    """Recognize only two-party channels with one explicit reporting device."""
    members = {d["deviceID"] for d in config["devices"]}
    if me not in members or len(members) != 2 or config.get("paused"):
        return None
    peer, = members - {me}
    if config["type"] == "sendonly" and config["id"] == channel_id(me):
        return "publish", peer
    if config["type"] == "receiveonly" and config["id"] == channel_id(peer):
        return "receive", peer
    return None


def directory(config):
    path = Path(config["path"]).expanduser()
    if not path.is_absolute() or path.is_symlink() or not (path / ".stfolder").is_dir():
        raise ValueError("Check the report share and its marker")
    return path


def publish(config, data, label):
    path = directory(config)
    payload = json.dumps(dict(version=1, label=label, data=data), allow_nan=False).encode()
    if len(payload) > LIMIT:
        raise ValueError("Report exceeds size limit")
    with tempfile.NamedTemporaryFile(dir=path, prefix=".syncthing.", suffix=".tmp",
                                     delete=False) as f:
        temp = Path(f.name)
        try:
            f.write(payload)
            f.close()
            temp.replace(path / FILENAME)
        finally:
            temp.unlink(missing_ok=True)


def check(condition):
    if not condition:
        raise ValueError("Invalid report")


def text(value):
    check(isinstance(value, str) and len(value) <= 512)
    return value


def device(value):
    check(ID.fullmatch(text(value)))
    return value


def number(value):
    check(type(value) in (float, int) and 0 <= value < 2**64 and math.isfinite(value))
    return value


def counts(data, keys):
    return {k: number(data[k]) if data.get(k) is not None else None for k in keys}


def entries(data, limit=1024):
    check(isinstance(data, dict) and len(data) <= limit)
    return data.items()


def validate(raw, expected):
    """Only allow summary fields of known shapes into the browser."""
    check(raw["version"] == 1)
    data = raw["data"]
    check(device(data["id"]) == expected)
    checked = number(data["checked"])
    check(checked <= time.time() + 30)
    names = {device(k): text(v) for k, v in entries(data["names"])}
    links = {device(k): v is True for k, v in entries(data["links"])}
    volumes = {}
    for key, v in entries(data["volumes"], 128):
        check(text(key).isdecimal())
        volumes[key] = dict(total=number(v["total"]), free=number(v["free"]),
                            used=number(v["used"]), name=text(v["name"]),
                            internal=v.get("internal") if type(v.get("internal")) is bool else None)
    folders = {}
    for fid, f in entries(data["folders"]):
        check(re.fullmatch(r"[a-zA-Z0-9._-]+", text(fid)))
        peers = {}
        for peer, p in entries(f["peers"]):
            estimate = counts(p, ("completion", "needBytes", "needItems", "needDeletes"))
            estimate["remoteState"] = text(p.get("remoteState") or "unknown")
            peers[device(peer)] = estimate
        check(f["volume"] is None or f["volume"] in volumes)
        folders[fid] = dict(counts(f, COUNTS), peers=peers, volume=f["volume"],
                            nested=f.get("nested") is True, issue=text(f["issue"] or ""),
                            label=text(f["label"]), mode=text(f["mode"]),
                            state=text(f["state"] or "unknown"))
    return dict(label=text(raw["label"] or names.get(expected) or expected[:7]),
                data=dict(id=expected, names=names, links=links, volumes=volumes,
                          folders=folders, checked=checked),
                local=False, error=None, updated=checked)


def receive(config, peer, name):
    try:
        path = directory(config) / FILENAME
        if path.is_symlink() or not path.is_file():
            raise ValueError()
        fd = os.open(path, os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0) | getattr(os, "O_NONBLOCK", 0))
        with os.fdopen(fd, "rb") as file:
            check(stat.S_ISREG(os.fstat(fd).st_mode))
            payload = file.read(LIMIT + 1)
        check(len(payload) <= LIMIT)
        return validate(json.loads(payload), peer)
    except (OSError, ValueError, TypeError, KeyError, AttributeError, RecursionError, OverflowError):
        return dict(label=name, local=False, data=None, updated=None,
                    error="Waiting for a valid synced report")
