<img src="syncthing_observatory/web/observatory.svg" alt="" width="80">

# Observatory for Syncthing

An independent, read-only companion for [Syncthing](https://syncthing.net/). With Syncthing running under your account, launch Observatory to see your folders, storage and known peers. No setup wizard, configuration files or manual API key entry required.

The [product goals](design/README.md) and [reporting design](design/reporting.md) cover four questions.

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

Overview includes connected peers’ completion estimates. Select **View swarm** to explore the device map. Peer estimates cannot verify disk space or local errors.

The collector looks for the local Syncthing config using `syncthing paths` and common user directories. It needs a TCP GUI reachable on IPv4 loopback and read access to config.xml and, for HTTPS, https-cert.pem. It reads the API key locally, issues GET requests, and returns a summary without credentials, full paths or file lists. Folder labels, device names and volume names are visible. Where a volume name is unavailable the collector uses the mount point’s last component.

Use the pin beside a folder to keep it at the top of Overview. Pins are stored by folder ID in this browser’s local storage.

## Devices

The map draws a solid line for each connection observed by at least one current source. Select a device to highlight its neighbors and inspect shared folders below. Select it again or use **Show all** to reset. **Include inactive peers** adds other known devices. Dashed links show configured relationships to the selected device. Connections between two devices without direct reports are unknown.

### Device types

Select a device on the map or in the roster. Use **Device type** to change its icon. Choices stay in your browser and follow the device ID across renames. Choose **Automatic** to use an inventory entry or a best guess from the name. A question mark marks an estimate. Ambiguous devices show as Unknown.

The optional `~/.config/syncthing-observatory/device-types.json` file maps full Syncthing IDs to type names. It is read on each refresh. Supported values are `Server`, `NAS`, `Laptop`, `Desktop`, `Computer`, `Phone`, `Tablet` and `Unknown`. Use Computer if the form factor is unclear. Keep this inventory outside the project.

## Disk map

The outer capacity ring shows filesystem use and available space. The folder breakdown estimates how much of the used space is accounted for by local Syncthing indexes. Nested roots are excluded from the total. Sparse files, compression, hard links and incomplete indexes can cause differences.

Choose a local share and select **Scan folder** to read directory sizes on demand. On POSIX systems the collector returns directory names and logical sizes up to four levels deep. File names stay on the host. This includes ignored files and counts hard links separately. Symlinks, Syncthing metadata and other filesystems are skipped. The scan stops after 30 seconds or 400,000 entries. Partial results are marked. The browser keeps the current scan in memory until you leave the folder or reload.

## Optional synced reports

Install the same package on a trusted device when you want its disk readings, folder errors and view of the swarm. Other devices can remain ordinary Syncthing peers. Observatory never changes Syncthing settings.

1. On the reporting device run `syncthing-observatory report`. It prints a folder ID and waits. From a checkout use `python3 -B -m syncthing_observatory report`.
2. In Syncthing create a new, empty **Send Only** folder with the printed ID. Share it only with the viewer. Keep it separate from existing synced folders.
3. On the viewer accept the share as **Receive Only** in a new directory. Keep the default folder marker. Observatory discovers the folder automatically.

The reporter replaces `status.json` about once a minute while running. Run it at login for continuous updates or add `--once` to publish a single report. Use a separate share per reporter. Each report includes device and volume names, folder labels, peer IDs and health information, including folders not otherwise shared with the viewer. Only use this with trusted devices. Reports older than three minutes appear as stale.

## Local collection

Observatory reads the local Syncthing API on loopback. It never logs in to peers. Use `--config` to point to a nonstandard local config.xml or `--label` to set the local display name. Reports refresh about every 25 seconds. If the check fails, the previous report is marked stale. Folder scans run only on this computer.

All examples are fictional. Keep deployment data and configuration outside this repository.

## Project history

See the [changelog](CHANGELOG.md) for notable changes and [project conventions](AGENTS.md) for the development workflow. No releases yet.
