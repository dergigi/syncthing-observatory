#!/usr/bin/env bash
# Build the .deb and .rpm from this checkout into dist/. Needs dpkg-deb and rpmbuild.
set -euo pipefail
umask 022
cd "$(dirname "$0")/.."

name=syncthing-observatory
version=$(python3 -B -c 'import syncthing_observatory; print(syncthing_observatory.__version__)')
url=https://github.com/dergigi/syncthing-observatory
summary='Read-only dashboard for a Syncthing swarm'
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
root=$work/root
lib=$root/usr/lib/$name
share=$root/usr/share

# A private module directory works with any distribution's Python version.
install -Dm644 -t "$lib/syncthing_observatory" syncthing_observatory/*.py
install -Dm644 -t "$lib/syncthing_observatory/web" syncthing_observatory/web/*
install -Dm755 packaging/aur/launch "$lib/launch"
install -Dm644 -t "$root/usr/lib/systemd/user" "packaging/aur/$name-viewer.service"
install -Dm644 -t "$share/applications" "packaging/aur/$name.desktop"
install -Dm644 syncthing_observatory/web/observatory.svg "$share/icons/hicolor/scalable/apps/$name.svg"
install -Dm644 README.md "$share/doc/$name/README.md"
install -Dm644 LICENSE "$share/doc/$name/copyright"
install -d "$root/usr/bin"
cat > "$root/usr/bin/$name" <<EOF
#!/usr/bin/python3 -B
import sys
sys.path.insert(0, "/usr/lib/$name")
from syncthing_observatory.server import main
main()
EOF
chmod 755 "$root/usr/bin/$name"
mkdir -p dist

cat > "$work/$name.spec" <<EOF
Name: $name
Version: $version
Release: 1
Summary: $summary
License: MIT AND CC-BY-4.0
URL: $url
BuildArch: noarch
AutoReqProv: no
Requires: python3 >= 3.8
Requires: bash
Requires: curl
Recommends: systemd
Recommends: xdg-utils
Suggests: syncthing
Suggests: chromium
Suggests: libnotify

%description
See which devices have a copy of each Syncthing folder, what is still
syncing and where you might be down to your last copy.

%install
cp -a "$root/." "%{buildroot}/"

%files
/usr/bin/$name
/usr/lib/$name
/usr/lib/systemd/user/$name-viewer.service
/usr/share/applications/$name.desktop
/usr/share/icons/hicolor/scalable/apps/$name.svg
%dir /usr/share/doc/$name
%doc /usr/share/doc/$name/README.md
%license /usr/share/doc/$name/copyright
EOF
# RPM 6 defaults to a package format that older distributions cannot install.
rpmbuild -bb --quiet \
  --define "_topdir $work/rpm" --define "_rpmdir $PWD/dist" \
  --define '_build_name_fmt %%{NAME}-%%{VERSION}-%%{RELEASE}.%%{ARCH}.rpm' \
  --define '_rpmformat 4' --define '_buildhost localhost' --define '__os_install_post %{nil}' \
  "$work/$name.spec"

mkdir "$root/DEBIAN"
cat > "$root/DEBIAN/control" <<EOF
Package: $name
Version: $version
Section: net
Priority: optional
Architecture: all
Maintainer: dergigi <dergigi@pm.me>
Installed-Size: $(du -sk "$root/usr" | cut -f1)
Depends: python3 (>= 3.8), curl
Recommends: systemd, xdg-utils
Suggests: syncthing, chromium, libnotify-bin
Homepage: $url
Description: $summary
 See which devices have a copy of each Syncthing folder, what is still
 syncing and where you might be down to your last copy.
EOF
# Ubuntu defaults to zstd, which older Debian releases cannot read.
dpkg-deb --root-owner-group -Zxz --build "$root" "dist/${name}_${version}_all.deb"
