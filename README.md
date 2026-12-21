# Observatory for Syncthing

An independent, read-only companion for [Syncthing](https://syncthing.net/). With Syncthing running under your account, launch Observatory to see your folders, storage and known peers. No setup wizard, configuration files or manual API key entry required.

The [product goals](design/README.md) and [connection proposal](design/reporting.md) cover four questions.

- Where are my files, and which copies can I rely on?
- Which disks are running out of space?
- What is transferring, waiting or stuck?
- What should I check first when something goes wrong?

## Run locally

With Syncthing running and Python 3.8 or newer, install from this checkout and launch Observatory.

```sh
pipx install .
syncthing-observatory
```

Or run `python3 -B -m syncthing_observatory` directly without installing anything. Observatory opens in your browser. Stop with Ctrl-C. Use `--no-browser` to suppress automatic launch or `--port` to change the listening port. Only use this on a trusted machine. Other local processes can read Observatory reports without signing in.

With one report, Overview includes connected peers’ completion estimates. Select **View swarm** to explore the device map. Additional direct reports replace estimate columns with each device’s local status. Peer estimates remain in folder details.

The collector looks for the local Syncthing config using `syncthing paths` and common user directories. It needs a TCP GUI reachable on IPv4 loopback and read access to config.xml and, for HTTPS, https-cert.pem. It reads the API key locally, issues GET requests, and returns a summary without credentials, full paths or file lists. Folder labels, device names and volume names are visible. Where a volume name is unavailable the collector uses the mount point’s last component.

Use the pin beside a folder to keep it at the top of Overview. Pins are stored by folder ID in this browser’s local storage.

## Devices

The map draws a solid line for each connection observed by at least one current source. Select a device to highlight its neighbors and inspect shared folders below. Select it again or use **Show all** to reset. **Include inactive peers** adds other known devices. Dashed links show configured relationships to the selected device. Connections between two devices without direct reports are unknown.

### Device types

Select a device on the map or in the roster. Use **Device type** to change its icon. Choices stay in your browser and follow the device ID across renames. Choose **Automatic** to use an inventory entry or a best guess from the name. A question mark marks an estimate. Ambiguous devices show as Unknown.

The optional `~/.config/syncthing-observatory/device-types.json` file maps full Syncthing IDs to type names. It is read on each refresh. Supported values are `Server`, `NAS`, `Laptop`, `Desktop`, `Computer`, `Phone`, `Tablet` and `Unknown`. Use Computer if the form factor is unclear. Keep this inventory outside the project.

## Disk map

The outer capacity ring shows filesystem use and available space. The folder breakdown estimates how much of the used space is accounted for by local Syncthing indexes. Nested roots are excluded from the total. Sparse files, compression, hard links and incomplete indexes can cause differences.

Choose a share and select **Scan folder** to read directory sizes on demand. On POSIX systems the collector returns directory names and logical sizes up to four levels deep. File names stay on the host. This includes ignored files and counts hard links separately. Symlinks, Syncthing metadata and other filesystems are skipped. The scan stops after 30 seconds or 400,000 entries. Partial results are marked. The browser keeps the current scan in memory until you leave the folder or reload.

## Optional direct reports

To replace automatic local discovery, create `~/.config/syncthing-observatory/sources.json` outside the checkout and restart. Use a JSON array with one object per source. Include `{}` for local discovery. Each source accepts optional fields.

| Field | Purpose |
|---|---|
| `label` | Display name |
| `path` | Config XML path on that host |
| `ssh` | Trusted SSH destination with verified host key and noninteractive access |
| `host_key_alias` | Existing SSH known-hosts alias |
| `as_user` | Optional remote service account via runuser, when permitted |

Remote checks send the collector code over SSH to Python 3 on a POSIX host. Use a restricted account with access to the relevant config and disks. No remote installation or exposed REST port is needed. Protect the checkout and settings from other writers. Pairing in the design notes is a proposal.

Each source is polled independently about every 25 seconds. Reports stay in memory. A failed check marks the previous report stale. A connected peer’s completion estimate cannot verify its disk or files.

All examples are fictional. Keep deployment data and configuration outside this repository.

## Project history

See the [changelog](CHANGELOG.md) for notable changes and [project conventions](AGENTS.md) for the development workflow. No releases yet.
