"""Interactive, local-only reporter setup. Never imported by the dashboard."""
import json
import os
from pathlib import Path
import subprocess
import time

from . import reporting
from .collector import API, discover
from .service import Service


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def validate_path(target, folders, creating):
    require(target.is_absolute() and not target.is_symlink(),
            "Use an absolute, non-symlink path for reports.")
    path = target.resolve()
    for folder in folders:
        if folder["id"] == reporting.SHARED_ID:
            continue
        other = Path(folder["path"]).expanduser()
        require(other.is_absolute(), "Check relative folder paths in Syncthing first.")
        other = other.resolve()
        require(path != other and path not in other.parents and other not in path.parents,
                "The report directory overlaps another Syncthing folder.")
    if creating:
        require(not path.exists() or (path.is_dir() and not any(path.iterdir())),
                "Choose an empty directory for reports with --directory.")
    return path


def existing(folders, me):
    shared = None
    for folder in folders:
        if folder["id"] == reporting.SHARED_ID:
            require(folder["type"] == "sendreceive" and not folder.get("paused")
                    and folder.get("markerName", ".stfolder") == ".stfolder",
                    "Check the observatory folder in Syncthing. It must be active "
                    "and use Send & Receive with the default folder marker.")
            shared = folder
        elif not folder.get("paused"):
            channel = reporting.channel(folder, me)
            require(not channel or channel[0] != "publish",
                    "Pause the private report folder in Syncthing first.")
    return shared


def choose(devices, offered, preview):
    choices = [d for d in devices if not d.get("paused") and not d.get("untrusted")
               and (not offered or d["deviceID"] in offered)]
    if offered:
        choices = [d for d in choices if not any(offered[d["deviceID"]].get(k)
                   for k in ("receiveEncrypted", "remoteEncrypted"))]
        require(choices, "No usable invitation. Review encrypted or paused peers in Syncthing.")
    if not choices:
        return []
    print("Invitations from" if offered else "Devices available to invite")
    for number, device in enumerate(choices, 1):
        print(f"  {number}. {device.get('name', '')!r}  {device['deviceID']}")
    if preview:
        return []
    if offered and len(choices) == 1:
        return [choices[0]["deviceID"]]
    answer = input("Select trusted device numbers separated by spaces"
                   + ("" if offered else " (Enter for local only)") + " > ").split()
    require((answer or not offered) and all(v.isdecimal() and 1 <= int(v) <= len(choices)
                                           for v in answer), "Invalid selection. No changes made.")
    return [choices[i]["deviceID"] for i in sorted({int(v) - 1 for v in answer})]


def create_folder(api, path, members):
    folder = api.get("config/defaults/folder")
    folder.update(id=reporting.SHARED_ID, label="Observatory", path=str(path),
                  filesystemType="basic", type="sendreceive", paused=False,
                  markerName=".stfolder", devices=[{"deviceID": d} for d in members])
    # A POST can also replace a folder. Never submit stale setup choices.
    folders = api.get("config/folders")
    require(not existing(folders, members[0]), "Folder configuration changed. Run setup again.")
    require(validate_path(path, folders, True) == path, "Report path changed. Run setup again.")
    api.client.request("POST", "/rest/config/folders", json.dumps(folder),
                       {"X-API-Key": api.key, "Content-Type": "application/json"})
    response = api.client.getresponse()
    response.read()
    require(200 <= response.status < 300,
            f"Syncthing declined the report folder (HTTP {response.status}).")


def setup(api, directory, preview, service):
    me = api.get("system/status")["myID"]
    folders = api.get("config/folders")
    shared = existing(folders, me)
    devices = [d for d in api.get("config/devices") if d["deviceID"] != me]
    names = {d["deviceID"]: d.get("name") for d in devices}
    if shared:
        path = validate_path(Path(shared["path"]).expanduser(), folders, False)
        require(not directory or directory.expanduser().resolve() == path,
                "The observatory folder already uses a different path.")
        peers = [d["deviceID"] for d in shared["devices"] if d["deviceID"] != me]
        print("Use existing observatory folder", path)
        for peer in peers:
            print(f"  {names.get(peer)!r}  {peer}")
    else:
        path = validate_path((directory or Path.home() / "Observatory" / "Reports").expanduser(),
                             folders, True)
        offered = api.get("cluster/pending/folders").get(reporting.SHARED_ID, {}).get("offeredBy", {})
        print("Accept observatory invitation at" if offered else "Create observatory folder at", path)
        peers = choose(devices, offered, preview)
    if not preview and not shared:
        print("Share with", ", ".join(repr(names[p] or p) for p in peers) or "this device only")
    print("Start reporter at login using", service.path)
    print("All members can read device names and folder labels. Writers can change any report.")
    if preview:
        print("Preview only. No changes made.")
        return
    service.check()
    require(input("Set up reporting? [y/N] ").strip().lower() in ("y", "yes"), "Cancelled.")
    require(api.get("system/status")["myID"] == me and api.get("config/folders") == folders,
            "Syncthing configuration changed. Run setup again.")
    if not shared:
        create_folder(api, path, [me] + peers)
    for _ in range(30):
        if (path / ".stfolder").is_dir():
            break
        time.sleep(1)
    require((path / ".stfolder").is_dir() and not (path / ".stfolder").is_symlink()
            and not path.is_symlink() and os.access(path, os.W_OK),
            "Check the report folder in Syncthing, then run setup again.")
    active = existing(api.get("config/folders"), me)
    require(active and Path(active["path"]).expanduser().resolve() == path
            and {d["deviceID"] for d in active["devices"]} == {me, *peers},
            "Report folder settings changed. Review them before starting the reporter.")
    service.start()
    print("Reporter started. Reports are in", path)
    if not peers:
        print("Share the observatory folder with trusted devices in Syncthing.")


def run(options):
    try:
        config = (options.config or discover()).expanduser().absolute()
        service = Service(config, options.label)
        setup(API(config), options.directory, options.dry_run, service)
    except (EOFError, KeyboardInterrupt):
        raise SystemExit("Setup interrupted. Check the report folder before retrying.") from None
    except subprocess.CalledProcessError:
        raise SystemExit("Check your user service manager, then run setup again.") from None
    except (OSError, ValueError) as exc:
        raise SystemExit(f"Could not complete local setup. {exc}") from None
