"""Collect an allowlisted snapshot on the same host as Syncthing (Python 3.8+)."""
import argparse
import http.client
import json
import os
from pathlib import Path
import plistlib
import shutil
import ssl
import subprocess
import sys
import time
from urllib.parse import urlencode
import xml.etree.ElementTree as ET

if __package__:
    from . import __version__, reporting
else:
    import reporting
    from __init__ import __version__


def discover():
    if shutil.which("syncthing"):
        try:
            result = subprocess.run(["syncthing", "paths"], capture_output=True,
                                    text=True, timeout=5)
            for line in result.stdout.splitlines():
                candidate = Path(line.strip())
                if candidate.name == "config.xml" and candidate.is_file():
                    return candidate
        except (OSError, subprocess.TimeoutExpired):
            pass
    for var, suffix in (("STCONFDIR", ""), ("STHOMEDIR", ""), ("XDG_STATE_HOME", "syncthing"),
                        ("XDG_CONFIG_HOME", "syncthing"), ("LOCALAPPDATA", "Syncthing")):
        if os.environ.get(var):
            candidate = Path(os.environ[var]).expanduser() / suffix / "config.xml"
            if candidate.is_file():
                return candidate
    for folder in ("Library/Application Support/Syncthing", ".local/state/syncthing",
                   ".config/syncthing", "AppData/Local/Syncthing"):
        candidate = Path.home() / folder / "config.xml"
        if candidate.is_file():
            return candidate
    raise FileNotFoundError("Syncthing configuration")


class API:
    def __init__(self, path):
        gui = ET.parse(path).find("gui")
        self.key = gui.findtext("apikey")
        self.port = int(gui.findtext("address").rsplit(":", 1)[1])
        self.pin = None
        if gui.get("tls") == "true":
            cert = path.with_name("https-cert.pem").read_text()
            self.pin = ssl.PEM_cert_to_DER_cert(cert)
        self.client = None

    def get(self, endpoint, **params):
        if not self.client or self.client.sock is None:
            # Pin the local GUI certificate before sending any credentials.
            if self.pin:
                context = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
                context.check_hostname = False
                context.verify_mode = ssl.CERT_NONE
                client = http.client.HTTPSConnection("127.0.0.1", self.port,
                                                     context=context, timeout=15)
                client.connect()
                if client.sock.getpeercert(binary_form=True) != self.pin:
                    client.close()
                    raise ssl.SSLError("GUI certificate changed")
            else:
                client = http.client.HTTPConnection("127.0.0.1", self.port, timeout=15)
            self.client = client
        url = "/rest/" + endpoint + ("?" + urlencode(params) if params else "")
        try:
            self.client.request("GET", url, headers={"X-API-Key": self.key})
            response = self.client.getresponse()
            data = response.read()
        except TimeoutError:
            self.client.close()
            raise
        except (OSError, http.client.HTTPException) as exc:
            self.client.close()
            raise OSError("API request failed") from exc
        if response.status != 200:
            raise OSError("API unavailable")
        return json.loads(data)


def issue(status):
    text = (status.get("error") or status.get("watchError") or "").lower()
    for phrase, label in [
        ("insufficient space", "Low disk space"),
        ("operation not permitted", "Access denied"),
        ("permission denied", "Access denied"),
        ("folder path missing", "Missing path"),
        ("folder marker missing", "Missing marker"),
    ]:
        if phrase in text:
            return label
    if text or status.get("state") == "error":
        return "Folder error"
    if status.get("pullErrors"):
        return "Transfer errors"
    if status.get("receiveOnlyTotalItems"):
        return "Local changes"
    return None


def volume_info(path):
    if sys.platform == "darwin":
        try:
            # Use the backing device so APFS data volumes get their own names.
            listing = subprocess.check_output(["/bin/df", "-P", str(path)], timeout=2)
            device = listing.splitlines()[1].split()[0].decode()
            if device.startswith("/dev/disk"):
                raw = subprocess.check_output(["/usr/sbin/diskutil", "info", "-plist", device],
                                              timeout=3)
                info = plistlib.loads(raw)
                return dict(name=info.get("VolumeName") or device.split("/")[-1],
                            internal=info.get("Internal"))
        except (OSError, subprocess.SubprocessError, ValueError, IndexError, plistlib.InvalidFileException):
            pass
    for parent in (path, *path.parents):
        if parent.is_mount():
            return dict(name=parent.name or "System volume", internal=None)
    return dict(name="Volume", internal=None)


def volume(path, volumes):
    try:
        path = Path(path).expanduser().resolve(strict=True)
        device = str(path.stat().st_dev)
        if device not in volumes:
            usage = shutil.disk_usage(path)
            volumes[device] = dict(total=usage.total, free=usage.free, used=usage.used,
                                   **volume_info(path))
        return device
    except (OSError, RuntimeError):
        return None


def hardware_type():
    """Only return a broad category. Firmware details stay on this device."""
    try:
        if sys.platform == "darwin":
            raw = subprocess.check_output(
                ["/usr/sbin/system_profiler", "SPHardwareDataType", "-json"],
                timeout=3, stderr=subprocess.DEVNULL)
            name = json.loads(raw)["SPHardwareDataType"][0]["machine_name"]
            if isinstance(name, str) and name.startswith("MacBook"):
                return "Laptop"
            if name in ("iMac", "iMac Pro", "Mac mini", "Mac Studio", "Mac Pro"):
                return "Desktop"
        elif sys.platform == "linux":
            # SMBIOS system enclosure types. Leave ambiguous chassis unclassified.
            chassis = int(Path("/sys/class/dmi/id/chassis_type").read_text())
            if chassis in (8, 9, 10, 14, 31):
                return "Laptop"
            if chassis in (3, 4, 6, 7, 13, 35, 36):
                return "Desktop"
            if chassis in (17, 23, 28, 29):
                return "Server"
            if chassis == 30:
                return "Tablet"
    except (OSError, ValueError, KeyError, IndexError, TypeError, subprocess.SubprocessError):
        pass
    return None


def collect(api, publishing=False, label=None):
    system = api.get("system/status")
    me = system["myID"]
    devices = api.get("config/devices")
    names = {d["deviceID"]: d.get("name") or d["deviceID"][:7] for d in devices}
    connections = api.get("system/connections")
    sampled = time.monotonic()
    links = connections["connections"]
    connected = {i: bool(link.get("connected")) for i, link in links.items()}
    versions = {i: link["clientVersion"] for i, link in links.items()
                if connected[i] and link.get("clientVersion")}
    try:
        version = api.get("system/version").get("version")
        if version:
            versions[me] = version
    except OSError:
        pass
    volumes = {}
    folders = {}
    roots = {}
    channels = []
    for config in api.get("config/folders"):
        channel = reporting.channel(config, me)
        if channel:
            if not config.get("paused"):
                channels.append((config, *channel))
            continue
        fid = config["id"]
        peers = {}
        for peer in config["devices"]:
            device = peer["deviceID"]
            if device == me:
                continue
            estimate = {}
            if connected.get(device) and not config.get("paused"):
                try:
                    remote = api.get("db/completion", folder=fid, device=device)
                    estimate = {k: remote.get(k) for k in (
                        "remoteState", "completion", "needBytes", "needItems", "needDeletes")}
                except OSError:
                    pass
            peers[device] = estimate
        if config.get("paused"):
            status = {"state": "paused"}
        else:
            try:
                status = api.get("db/status", folder=fid)
            except OSError:
                status = {"state": "unknown"}
        item = {k: status.get(k) for k in (
            "state", "globalBytes", "globalFiles", "localBytes", "localFiles",
            "needBytes", "needFiles", "needDeletes", "needTotalItems", "pullErrors")}
        item.update(label=config.get("label") or fid, mode=config["type"],
                    issue=issue(status), peers=peers,
                    volume=volume(config["path"], volumes))
        folders[fid] = item
        if item["volume"]:
            try:
                roots[fid] = Path(config["path"]).expanduser().resolve(strict=True)
            except (OSError, RuntimeError):
                pass
    for fid, path in roots.items():
        folders[fid]["nested"] = any(
            (parent in path.parents or (parent == path and other < fid))
            and folders[other]["volume"] == folders[fid]["volume"]
            and folders[other]["localBytes"] is not None
            for other, parent in roots.items() if other != fid)
    data = dict(id=me, observatoryVersion=__version__, names=names, links=connected, versions=versions, volumes=volumes,
                folders=folders, checked=int(time.time()))
    detected = hardware_type()
    if detected:
        data["hardwareType"] = detected
    if publishing:
        outgoing = [config for config, role, _ in channels if role == "publish" or
                    (role == "shared" and config["type"] == "sendreceive")]
        if len(outgoing) != 1:
            raise SystemExit(44)
        reporting.publish(outgoing[0], data, label or names.get(me) or me[:7])
        return dict(checked=data["checked"])
    # Last contact is device-wide and stays out of published reports.
    try:
        stats = api.get("stats/device")
        data["lastSeen"] = {i: stats[i]["lastSeen"] for i in names
                            if not connected.get(i) and isinstance(stats.get(i, {}).get("lastSeen"), str)}
    except OSError:
        pass
    # These descriptors stay inside the local viewer process.
    incoming = [({"path":config["path"], "type":config["type"]}, peer, (names.get(peer) or peer[:7]) if peer else None)
                for config, role, peer in channels if role in ("receive", "shared")]
    total = connections.get("total") or {}
    traffic = dict(sampled=sampled, started=system.get("startTime"),
                   received=total.get("inBytesTotal"), sent=total.get("outBytesTotal"))
    return dict(local=data, incoming=incoming, traffic=traffic)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--config", type=Path)
    parser.add_argument("--scan", action="store_true")
    parser.add_argument("--publish", action="store_true")
    parser.add_argument("--label")
    options = parser.parse_args()
    try:
        api = API(options.config.expanduser() if options.config else discover())
        if options.scan:
            from scanner import scan
            print(json.dumps(scan(api, *json.load(sys.stdin))))
        else:
            print(json.dumps(collect(api, options.publish, options.label)))
    except FileNotFoundError:
        sys.exit(41)
    except PermissionError:
        sys.exit(42)
    except ConnectionRefusedError:
        sys.exit(43)
    except TimeoutError:
        sys.exit(45)
