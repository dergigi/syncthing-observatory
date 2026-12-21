"""Observatory for Syncthing. Listens on loopback only. No Syncthing credentials leave the collector."""
import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
import sys
import threading
import time
import webbrowser
from urllib.parse import parse_qs

from . import __version__
from .reporting import SHARED_ID, incoming_reports

ROOT = Path(__file__).resolve().parent
DEVICE_TYPES = Path.home() / ".config" / "syncthing-observatory" / "device-types.json"
ASSETS = {"/": ("index.html", "text/html"), "/app.js": ("app.js", "text/javascript"),
          "/observatory.svg": ("observatory.svg", "image/svg+xml"),
          "/slices.js": ("slices.js", "text/javascript"),
          "/style.css": ("style.css", "text/css")}
INTERVAL = 25
SCAN_LOCK = threading.Lock()


def local_command(path):
    args = [sys.executable, "-B", str(ROOT / "collector.py")]
    if path:
        args.extend(["--config", str(path)])
    return args


def transfer_rates(previous, current):
    """Average local Syncthing traffic between consecutive collector samples."""
    if not previous or not current or previous["started"] != current["started"]:
        return None
    elapsed = current["sampled"] - previous["sampled"]
    if not 0 < elapsed <= 90:
        return None
    rates = {}
    for key in ("received", "sent"):
        before, after = previous[key], current[key]
        if not isinstance(before, int) or not isinstance(after, int) or after < before:
            return None
        rates[key] = round((after - before) / elapsed)
    return rates


class Source:
    def __init__(self, path=None, label=None):
        self.command = local_command(path)
        self.label = label
        self.incoming = []
        self.traffic = None
        self.report = dict(label=label or "Local", data=None, error=None, updated=None, local=True)

    def refresh(self):
        try:
            result = subprocess.run(self.command, stdin=subprocess.DEVNULL,
                                    capture_output=True, timeout=55, check=True)
            result = json.loads(result.stdout)
            data = result["local"]
            if not isinstance(data, dict) or not data.get("id"):
                raise ValueError()
            label = self.label or data["names"].get(data["id"])
            current = result.get("traffic")
            if data["id"] == (self.report["data"] or {}).get("id"):
                data["rates"] = transfer_rates(self.traffic, current)
            self.traffic = current
            self.incoming = result["incoming"]
            self.report = dict(label=label or "Local", local=True, data=data, error=None, updated=int(time.time()))
            return
        except subprocess.TimeoutExpired:
            message = "Timed out"
        except subprocess.CalledProcessError as e:
            message = {41: "Syncthing configuration missing", 42: "Access denied",
                       45: "Syncthing API timed out",
                       43: "Syncthing is unreachable"}.get(
                           e.returncode, "Check Syncthing and config access")
        except (ValueError, OSError):
            message = "Collector unavailable"
        self.traffic = None
        self.report = dict(self.report, error=message)

    def watch(self):
        while True:
            self.refresh()
            time.sleep(INTERVAL)


def scan_tree(sources, query):
    try:
        params = parse_qs(query, strict_parsing=True, max_num_fields=2, errors="strict")
        index, folder = params["source"][0], params["folder"][0]
        if index != "0":
            return dict(error="Directory scans are local only.")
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
        request = json.dumps([folder, item["volume"]]).encode()
        result = subprocess.run(source.command + ["--scan"], input=request, capture_output=True,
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
    local = sources[0]
    incoming = incoming_reports(local.incoming, (local.report["data"] or {}).get("id"))
    for report in [local.report, *incoming]:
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
            if name == "index.html":
                body = body.replace(b"{{version}}", __version__.encode("ascii"))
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


def run_reporter(options):
    """Run separately from the viewer, with no network listener."""
    command = local_command(options.config) + ["--publish"]
    if options.label:
        command.extend(["--label", options.label])
    while True:
        try:
            result = subprocess.run(command, stdin=subprocess.DEVNULL, capture_output=True,
                                    timeout=60, check=True)
            print("Published at", json.loads(result.stdout)["checked"], flush=True)
            success = True
        except subprocess.CalledProcessError as e:
            success = False
            if e.returncode == 44:
                print("Configure exactly one writable report folder. Check the folder ID and sync mode.",
                      file=sys.stderr, flush=True)
            else:
                print("Cannot publish. Check local Syncthing and the report folder.", file=sys.stderr)
        except (OSError, ValueError, subprocess.TimeoutExpired):
            success = False
            print("Local collection failed.", file=sys.stderr)
        if options.once:
            raise SystemExit(0 if success else 1)
        time.sleep(45)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--version", action="version", version=f"Observatory {__version__}")
    parser.add_argument("mode", choices=["view", "report", "install"], nargs="?", default="view")
    parser.add_argument("--once", action="store_true", help="Publish one report and exit")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--no-browser", action="store_true", help="Run without opening a browser")
    parser.add_argument("--config", type=Path, help="Local Syncthing config.xml path")
    parser.add_argument("--label", help="Display name for this device")
    parser.add_argument("--dry-run", action="store_true", help="Preview reporter installation")
    parser.add_argument("--directory", type=Path, help="Directory for a new report share")
    options = parser.parse_args()
    if options.mode == "install":
        if options.once:
            parser.error("--once requires report mode")
        from .install import run
        return run(options)
    if options.dry_run or options.directory:
        parser.error("--dry-run and --directory require install mode")
    if options.mode == "report":
        print("Shared report folder ID", SHARED_ID, flush=True)
        return run_reporter(options)
    if options.once:
        parser.error("--once requires report mode")
    with ThreadingHTTPServer(("127.0.0.1", options.port), Handler) as server:
        server.sources = [Source(options.config, options.label)]
        for source in server.sources:
            threading.Thread(target=source.watch, daemon=True).start()
        url = "http://127.0.0.1:%s/" % server.server_port
        print(url, flush=True)
        if not options.no_browser:
            threading.Thread(target=webbrowser.open, args=(url,), daemon=True).start()
        server.serve_forever()


if __name__ == "__main__":
    main()
