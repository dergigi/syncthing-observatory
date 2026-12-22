#!/usr/bin/env bash
# Publish only the package files verified by the Arch build.
set -euo pipefail
artifact=$1
tag=$2
[[ $tag =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]]
latest=$(gh api repos/dergigi/syncthing-observatory/releases/latest --jq .tag_name)
[[ $tag == "$latest" ]]
grep -Fxq "pkgver=${tag#v}" "$artifact/PKGBUILD"
grep -Fxq $'\tpkgver = '"${tag#v}" "$artifact/.SRCINFO"

checkout=$(mktemp -d)
trap 'rm -rf "$checkout"' EXIT
git clone --quiet ssh://aur@aur.archlinux.org/syncthing-observatory.git "$checkout"
files=(PKGBUILD .SRCINFO launch syncthing-observatory.desktop syncthing-observatory-viewer.service)
for file in "${files[@]}"; do
  install -m644 "$artifact/$file" "$checkout/$file"
done
cd "$checkout"
git add -- "${files[@]}"
git diff --cached --check
git diff --cached
if git diff --cached --quiet; then
  echo "AUR already matches $tag"
  exit 0
fi
git show HEAD:.SRCINFO > old-info
python3 - <<'PY'
from pathlib import Path
import re

def version(path):
    text = Path(path).read_text()
    number, = re.findall(r"^\s*pkgver = ([0-9.]+)$", text, re.M)
    revision, = re.findall(r"^\s*pkgrel = ([0-9]+)$", text, re.M)
    return tuple(map(int, number.split("."))) + (int(revision),)

if version(".SRCINFO") <= version("old-info"):
    raise SystemExit("Refusing to overwrite an existing AUR version")
PY
git commit -m "build: package Observatory ${tag#v}"
git push origin HEAD:master
