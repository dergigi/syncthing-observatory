"""Prepare the AUR recipe for the latest stable Observatory release."""
import hashlib
import json
from pathlib import Path
import re
import sys
import urllib.request

REPO = "dergigi/syncthing-observatory"


def version(value):
    if not re.fullmatch(r"(?:0|[1-9][0-9]*)(?:\.(?:0|[1-9][0-9]*)){2}", value):
        raise ValueError("Expected MAJOR.MINOR.PATCH")
    return tuple(map(int, value.split(".")))


def update(recipe, target, digest):
    old, = re.findall(r"^pkgver=(.+)$", recipe, re.M)
    checksum, = re.findall(r"^sha256sums=\('([0-9a-f]{64})'", recipe, re.M)
    if version(target) < version(old):
        raise ValueError("Refusing to downgrade the recipe")
    if target == old:
        if checksum != digest:
            raise ValueError("Published archive checksum changed")
        return recipe
    recipe = recipe.replace("pkgver=" + old, "pkgver=" + target)
    recipe, count = re.subn(r"^pkgrel=[0-9]+$", "pkgrel=1", recipe, flags=re.M)
    if count != 1:
        raise ValueError("Expected one package revision")
    return recipe.replace(checksum, digest, 1)


def main(tag):
    with urllib.request.urlopen(f"https://api.github.com/repos/{REPO}/releases/latest", timeout=30) as response:
        release = json.load(response)
    latest = release["tag_name"]
    if release["draft"] or release["prerelease"] or not latest.startswith("v") or (tag and tag != latest):
        raise ValueError("Only the latest stable release can be published")
    version(latest[1:])
    url = f"https://github.com/{REPO}/archive/refs/tags/{latest}.tar.gz"
    with urllib.request.urlopen(url, timeout=60) as response:
        digest = hashlib.sha256(response.read()).hexdigest()
    path = Path(__file__).parent / "aur/PKGBUILD"
    path.write_text(update(path.read_text(), latest[1:], digest))
    print(latest)


if __name__ == "__main__":
    main(sys.argv[1])
