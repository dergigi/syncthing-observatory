"""Discover and exchange status reports in Syncthing folders."""
import json
import math
import os
from pathlib import Path
import re
import stat
import tempfile
import time

LIMIT = 2 * 1024 * 1024
SHARED_ID = "observatory"
ID = re.compile(r"[A-Z2-7]{7}(?:-[A-Z2-7]{7}){7}")
COUNTS = ("globalBytes", "globalFiles", "localBytes", "localFiles", "needBytes",
          "needFiles", "needDeletes", "needTotalItems", "pullErrors")


def channel_id(device):
    return "observatory-" + device[:7].lower()


def channel(config, me):
    """Keep private two-party reports separate from the shared report folder."""
    members = {d["deviceID"] for d in config["devices"]}
    if me not in members:
        return None
    if config["id"] == SHARED_ID:
        if config["type"] == "sendonly":
            return "publish", None
        if config["type"] in ("sendreceive", "receiveonly"):
            return "shared", None
        return None
    if len(members) != 2:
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


def report_path(path, label, identity):
    """Choose a portable filename without taking over another device's name."""
    stem = re.sub(r"[^a-zA-Z0-9._-]+", "-", label)[:100].strip(" .-") or "device"
    if re.fullmatch(r"(?i:con|prn|aux|nul|com\d|lpt\d)(?:\..*)?", stem):
        stem = "_" + stem
    stem = re.sub(r"(?i)\.sync-conflict-", "-sync-conflict-", stem)
    for name in (stem, stem + "-" + identity[:7].lower(), stem + "-" + identity.lower()):
        target = path / (name + ".json")
        if not os.path.lexists(target):
            return target, False
        if read_report(target, identity):
            return target, True
    raise ValueError("No available name for report")


def publish(config, data, label):
    path = directory(config)
    target, replace = (report_path(path, label, data["id"]) if config["id"] == SHARED_ID
                       else (path / "status.json", True))
    payload = json.dumps(dict(version=1, label=label, data=data), allow_nan=False).encode()
    if len(payload) > LIMIT:
        raise ValueError("Report exceeds size limit")
    write_json(target, payload, replace)


def write_json(target, payload, replace):
    path = target.parent
    with tempfile.NamedTemporaryFile(dir=path, prefix=".syncthing.", suffix=".tmp",
                                     delete=False) as f:
        temp = Path(f.name)
        try:
            f.write(payload)
            f.close()
            if replace:
                temp.replace(target)
            else:
                # Publish the complete file only if the name is still free.
                os.link(temp, target)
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
    identity = device(data["id"])
    check(expected is None or identity == expected)
    checked = number(data["checked"])
    check(checked <= time.time() + 30)
    names = {device(k): text(v) for k, v in entries(data["names"])}
    links = {device(k): v is True for k, v in entries(data["links"])}
    versions = {}
    for peer, version in entries(data.get("versions", {})):
        if (peer == identity or links.get(peer)) and isinstance(version, str) and 0 < len(version) <= 128:
            versions[device(peer)] = version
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
    version = data.get("observatoryVersion")
    if not isinstance(version, str) or not re.fullmatch(r"[0-9]{1,10}(?:\.[0-9]{1,10}){2}", version):
        version = None
    hardware = data.get("hardwareType")
    if hardware not in ("Laptop", "Desktop", "Server", "Tablet"):
        hardware = None
    return dict(label=text(raw["label"] or names.get(identity) or identity[:7]),
                data=dict(id=identity, names=names, links=links, versions=versions, volumes=volumes,
                          folders=folders, checked=checked, hardwareType=hardware,
                          observatoryVersion=version),
                local=False, error=None, updated=checked)


def read_json(path, limit):
    check(not path.is_symlink() and path.is_file())
    fd = os.open(path, os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0) | getattr(os, "O_NONBLOCK", 0))
    with os.fdopen(fd, "rb") as file:
        check(stat.S_ISREG(os.fstat(fd).st_mode))
        payload = file.read(limit + 1)
    check(len(payload) <= limit)
    return json.loads(payload)


DEVICE_TYPES = ("Server", "NAS", "Laptop", "Desktop", "Computer", "Phone", "Tablet", "Unknown")


def type_directory(config):
    path = directory(config) / "device-types"
    check(not path.is_symlink() and (not path.exists() or path.is_dir()))
    return path


def read_type(target):
    value = read_json(target, 256)
    check(isinstance(value, dict) and value.get("type") in DEVICE_TYPES)
    return value["type"]


def shared_types(config, identities):
    path = type_directory(config)
    result = {}
    for identity in identities:
        try:
            result[identity] = read_type(path / (device(identity) + ".json"))
        except (ValueError, OSError):
            continue
    return result


def save_type(config, identity, value):
    check(config["type"] == "sendreceive" and (value == "" or value in DEVICE_TYPES))
    target = type_directory(config) / (device(identity) + ".json")
    exists = os.path.lexists(target)
    if exists:
        read_type(target)  # Leave unrelated files and symlinks alone.
    if value:
        target.parent.mkdir(exist_ok=True)
        write_json(target, json.dumps({"type": value}).encode(), exists)
    elif exists:
        target.unlink()


def read_report(path, peer=None):
    try:
        return validate(read_json(path, LIMIT), peer)
    except (OSError, ValueError, TypeError, KeyError, AttributeError, RecursionError, OverflowError):
        return None


def incoming_reports(channels, local_id):
    """Keep the freshest snapshot per full device ID across all report folders."""
    latest = {}
    missing = {}
    for config, peer, name in channels:
        if peer:
            missing[peer] = name
        try:
            root = directory(config)
            for path in root.iterdir():
                filename = path.name.lower()
                if (not filename.endswith(".json") or filename.startswith((".", "~syncthing~"))
                        or ".sync-conflict-" in filename):
                    continue
                report = read_report(path, peer)
                if not report:
                    continue
                identity = report["data"]["id"]
                if identity == local_id:
                    continue
                if identity not in latest or report["updated"] > latest[identity]["updated"]:
                    latest[identity] = report
        except (OSError, ValueError):
            if not peer:
                missing[None] = "Observatory"
    for identity, name in missing.items():
        if identity not in latest:
            latest[identity] = dict(label=name, local=False, data=None, updated=None,
                                    error="Waiting for a valid synced report" if identity else
                                    "Check the shared report folder and its marker")
    return sorted(latest.values(), key=lambda r: r["label"].casefold())
