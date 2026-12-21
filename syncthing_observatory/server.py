"""Observatory for Syncthing. Listens on loopback only. No Syncthing credentials leave the collector."""
import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import re
import shlex
import subprocess
import sys
import threading
import time
import webbrowser
from urllib.parse import parse_qs

ROOT = Path(__file__).resolve().parent
SOURCES = Path.home() / ".config" / "syncthing-observatory" / "sources.json"
DEVICE_TYPES = SOURCES.with_name("device-types.json")
ASSETS = {"/": ("index.html", "text/html"), "/app.js": ("app.js", "text/javascript"),
          "/slices.js": ("slices.js", "text/javascript"),
          "/style.css": ("style.css", "text/css")}
INTERVAL = 25
SCAN_LOCK = threading.Lock()


def command(source):
    host = source.get("ssh")
    args = [sys.executable, "-B", "-"]
    if source.get("path"):
        args.append(source["path"])
    if not host:
        return args
    if not re.fullmatch(r"[a-zA-Z0-9_][a-zA-Z0-9@_.:-]*", host):
        raise ValueError("Invalid SSH destination")
    args[0] = "python3"
    user = source.get("as_user")
    if user:
        if not re.fullmatch(r"[a-zA-Z_][a-zA-Z0-9_-]*", user):
            raise ValueError("Invalid service account")
        args = ["runuser", "-u", user, "--"] + args
    ssh = ["ssh", "-T", "-oBatchMode=yes", "-oStrictHostKeyChecking=yes",
           "-oConnectTimeout=6", "-oClearAllForwardings=yes", "-oForwardAgent=no"]
    alias = source.get("host_key_alias")
    if alias:
        if not re.fullmatch(r"[a-zA-Z0-9_.:-]+", alias):
            raise ValueError("Invalid host key alias")
        ssh.append("-oHostKeyAlias=" + alias)
    return ssh + [host, shlex.join(args)]


class Source:
    def __init__(self, config):
        self.command = command(config)
        self.use_device_name = not config.get("label")
        self.label = config.get("label") or ("Remote" if config.get("ssh") else "Local")
        self.report = dict(label=self.label, data=None, error=None, updated=None)

    def refresh(self):
        try:
            result = subprocess.run(self.command, input=(ROOT / "collector.py").read_bytes(),
                                    capture_output=True, timeout=30, check=True)
            data = json.loads(result.stdout)
            if not isinstance(data, dict) or not data.get("id"):
                raise ValueError()
            label = data["names"].get(data["id"]) if self.use_device_name else self.label
            self.report = dict(label=label or self.label, data=data, error=None, updated=int(time.time()))
            return
        except subprocess.TimeoutExpired:
            message = "Timed out"
        except subprocess.CalledProcessError as e:
            message = {41: "Syncthing configuration missing", 42: "Access denied",
                       43: "Syncthing is unreachable", 255: "SSH unavailable"}.get(
                           e.returncode, "Check Syncthing and config access")
        except (ValueError, OSError):
            message = "Collector unavailable"
        self.report = dict(self.report, error=message)

    def watch(self):
        while True:
            self.refresh()
            time.sleep(INTERVAL)


def scan_tree(sources, query):
    try:
        params = parse_qs(query, strict_parsing=True, max_num_fields=2, errors="strict")
        index, folder = params["source"][0], params["folder"][0]
        if not re.fullmatch(r"[0-9]{1,6}", index):
            raise ValueError()
        source = sources[int(index)]
        report = source.report
        if report["error"] or not report["data"] or time.time() - report["updated"] > 65:
            return dict(error="Wait for a live device report before scanning.")
        item = report["data"]["folders"][folder]
        if not item["volume"] or item["state"] == "paused":
            return dict(error="This folder is paused or unavailable.")
    except (ValueError, KeyError, IndexError):
        return dict(error="Unknown source or folder.")
    if not SCAN_LOCK.acquire(blocking=False):
        return dict(error="Another scan is running. Please try again shortly.")
    try:
        # Pass data as an escaped string tuple over stdin, never as shell arguments.
        request = ascii((folder, item["volume"])).encode("ascii")
        program = ((ROOT / "scanner.py").read_bytes() + b"\nSCAN_REQUEST = " +
                   request + b"\n" + (ROOT / "collector.py").read_bytes())
        result = subprocess.run(source.command, input=program, capture_output=True,
                                timeout=50, check=True)
        return json.loads(result.stdout)
    except subprocess.TimeoutExpired:
        return dict(error="Scan timed out. Try again when the device is less busy.")
    except (OSError, ValueError, subprocess.CalledProcessError):
        return dict(error="Unable to scan. Check the folder mount, marker and access permissions.")
    finally:
        SCAN_LOCK.release()


def snapshot(sources):
    """Attach private inventory types only to identities seen in each report."""
    try:
        inventory = json.loads(DEVICE_TYPES.read_text())
    except (OSError, ValueError):
        inventory = {}
    if not isinstance(inventory, dict):
        inventory = {}
    reports = []
    for source in sources:
        report = source.report
        data = report["data"]
        ids = set(data["names"]) | {data["id"]} if data else set()
        types = {i: inventory[i] for i in ids if isinstance(inventory.get(i), str)}
        reports.append(dict(report, deviceTypes=types))
    return reports


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.headers.get("Host") != "127.0.0.1:%s" % self.server.server_port:
            return self.send_error(403)
        if self.path == "/api/snapshot" or self.path.startswith("/api/tree?"):
            if self.headers.get("X-Observatory") != "1":
                return self.send_error(403)
            mime = "application/json"
            if self.path == "/api/snapshot":
                data = snapshot(self.server.sources)
            else:
                data = scan_tree(self.server.sources, self.path.partition("?")[2])
            body = json.dumps(data).encode()
        elif self.path in ASSETS:
            name, mime = ASSETS[self.path]
            body = (ROOT / "web" / name).read_bytes()
        else:
            return self.send_error(404)
        self.send_response(200)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Security-Policy", "default-src 'self'; frame-ancestors 'none'; "
                         "object-src 'none'; base-uri 'none'; form-action 'none'")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(body)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--no-browser", action="store_true", help="Run without opening a browser")
    options = parser.parse_args()
    settings = json.loads(SOURCES.read_text()) if SOURCES.exists() else [{}]
    if not isinstance(settings, list) or not settings:
        parser.error("Provide a nonempty array of sources")
    with ThreadingHTTPServer(("127.0.0.1", options.port), Handler) as server:
        server.sources = [Source(s) for s in settings]
        for source in server.sources:
            threading.Thread(target=source.watch, daemon=True).start()
        url = "http://127.0.0.1:%s/" % server.server_port
        print(url, flush=True)
        if not options.no_browser:
            threading.Thread(target=webbrowser.open, args=(url,), daemon=True).start()
        server.serve_forever()


if __name__ == "__main__":
    main()
