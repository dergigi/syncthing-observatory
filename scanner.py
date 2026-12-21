"""On-demand POSIX directory summaries, bundled before the collector over stdin."""
import os
from pathlib import Path
import stat
import time


OPEN_DIR = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW
MAX_CHILDREN = 12
DISPLAY_DEPTH = 4
MAX_ENTRIES = 400_000
SKIP = {".stignore", ".stversions", ".stfolder", ".DS_Store", "Thumbs.db"}


def open_root(path):
    """Keep directory descriptors throughout so renamed links cannot redirect a scan."""
    root = Path(path).expanduser()
    if not root.is_absolute() or len(root.parts) < 2 or ".." in root.parts:
        raise ValueError("Invalid root")
    fd = os.open(root.anchor, OPEN_DIR)
    try:
        for component in root.parts[1:]:
            child = os.open(component, OPEN_DIR, dir_fd=fd)
            os.close(fd)
            fd = child
        return fd
    except Exception:
        os.close(fd)
        raise


def node(name, size, children=None):
    return dict(name=name, bytes=size, children=children or [])


class DirectoryScan:
    def __init__(self, device, marker):
        self.device = device
        self.marker = marker
        self.deadline = time.monotonic() + 30
        self.remaining = MAX_ENTRIES
        self.partial = False

    def walk(self, fd, name, depth=0):
        direct = total = 0
        children = []
        with os.scandir(fd) as entries:
            for entry in entries:
                if self.remaining <= 0 or time.monotonic() >= self.deadline:
                    self.partial = True
                    break
                self.remaining -= 1
                if (entry.name in SKIP or entry.name == self.marker or
                        entry.name.startswith((".syncthing.", "~syncthing~"))):
                    continue
                try:
                    metadata = entry.stat(follow_symlinks=False)
                    if metadata.st_dev != self.device:
                        self.partial = True
                        continue
                    if stat.S_ISREG(metadata.st_mode):
                        direct += metadata.st_size
                        total += metadata.st_size
                    elif stat.S_ISDIR(metadata.st_mode):
                        if depth >= 48:
                            self.partial = True
                            continue
                        child = os.open(entry.name, OPEN_DIR, dir_fd=fd)
                        try:
                            if not os.path.samestat(metadata, os.fstat(child)):
                                self.partial = True
                                continue
                            branch = self.walk(child, entry.name, depth + 1)
                        finally:
                            os.close(child)
                        total += branch["bytes"]
                        if depth < DISPLAY_DEPTH and branch["bytes"]:
                            children.append(branch)
                            if len(children) > 2 * MAX_CHILDREN:
                                children.sort(key=lambda c: -c["bytes"])
                                del children[MAX_CHILDREN:]
                except OSError:
                    self.partial = True

        if depth < DISPLAY_DEPTH:
            children.sort(key=lambda c: -c["bytes"])
            del children[MAX_CHILDREN:]
            other = total - direct - sum(c["bytes"] for c in children)
            if direct:
                children.append(node("Files", direct))
            if other:
                children.append(node("Other folders", other))
            children.sort(key=lambda c: -c["bytes"])
        return node(name, total, children)


def scan(api, folder, volume):
    share = next(f for f in api.get("config/folders")
                 if f["id"] == folder and not f.get("paused"))
    marker = share.get("markerName") or ".stfolder"
    if marker in (".", "..") or "/" in marker:
        raise ValueError("Invalid marker")
    fd = open_root(share["path"])
    try:
        device = os.fstat(fd).st_dev
        if str(device) != volume or os.stat(marker, dir_fd=fd, follow_symlinks=False).st_dev != device:
            raise ValueError("Volume changed")
        scanner = DirectoryScan(device, marker)
        tree = scanner.walk(fd, share.get("label") or folder)
        return dict(tree=tree, partial=scanner.partial)
    finally:
        os.close(fd)
