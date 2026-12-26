<img src="syncthing_observatory/web/observatory.svg" alt="" width="80">

# Observatory for Syncthing

I kept opening [Syncthing](https://syncthing.net/) on one machine after another to answer a simple question. Which devices actually have a copy of this folder?

I built Observatory so I could see the answers side by side. It’s a read-only dashboard that runs on one computer and shows what Syncthing knows about its peers. You can see which folders are still syncing, what’s stuck and where you might be down to your last copy.

## Install

**[Homebrew](https://github.com/dergigi/homebrew-tap)** · macOS or Linux

```sh
brew install dergigi/tap/syncthing-observatory
```

**[AUR](https://aur.archlinux.org/packages/syncthing-observatory)** · Arch Linux with yay

```sh
yay -S syncthing-observatory
```

**Debian or Ubuntu** · download the `.deb` from the [latest release](https://github.com/dergigi/syncthing-observatory/releases/latest)

```sh
sudo apt install ./syncthing-observatory_*_all.deb
```

**Fedora** · download the `.rpm` from the [latest release](https://github.com/dergigi/syncthing-observatory/releases/latest)

```sh
sudo dnf install ./syncthing-observatory-*.noarch.rpm
```

The `.deb` and `.rpm` need Python 3.8+ and don’t update themselves. Install the newer file to upgrade.

The Linux packages add **Observatory** to your app menu. On **Omarchy**, press **Super + Space** and search for it. With Omarchy or Chromium it opens in its own window, otherwise in your default browser. It starts the viewer if needed. Closing the window leaves the viewer running. To stop the launcher’s viewer, run `systemctl --user stop syncthing-observatory-viewer`.

## Run locally

With Syncthing running, start Observatory under the same account.

```sh
syncthing-observatory
```

Observatory opens the dashboard in your browser and prints its address in the terminal. Press Ctrl-C to stop.

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/overview-light.png">
  <img src="docs/screenshots/overview.png" alt="Overview shows a fictional recording studio syncing seven folders across six devices, with two transfers in progress and one error.">
</picture>

When I need a disk reading or an error message from another machine, I let Syncthing deliver it. An [optional reporter](#optional-synced-reports) on that machine writes a small JSON file into a shared folder. Each device keeps its own API key.

Use `--no-browser` to skip opening the browser, `--port` to change the listening port or `--version` to check the installed version.

From a source checkout with Python 3.8+, run `pipx install .` or start directly with `python3 -B -m syncthing_observatory`.

The dashboard listens on loopback. Other processes on the same computer can read its reports without signing in.

## Is my folder up to date?

Click a folder in **Overview** to see how far each device has synced. Pin it to keep it at the top of the list in this browser.

A green check means the device itself says it’s up to date. A white check (dark in light mode) means Syncthing estimates it’s 100% synced. For the device’s own errors and disk usage, [set up synced reports](#optional-synced-reports).

Click the transfer speeds to open **Activity** and see how much time is left. If a folder gets stuck, click the bell to check **Issues**.

## Redundancy

Each folder icon represents one synced folder. Select a folder to see which devices have a current copy, or select a group to filter the list. A single current copy needs attention. Two give you a second copy, and three or more meet the target. **Unconfirmed** means no device qualifies for the count. The files may still be there.

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/redundancy-light.png">
  <img src="docs/screenshots/redundancy.png" alt="Redundancy shows three copies of Album masters. Two devices report directly and a third has a 100% peer estimate.">
</picture>

Choose a device under **Simulate device loss** below the list to see which folders would lose their last known copy. The preview only changes the numbers on screen.

The three-copy target comes from the [3-2-1 backup rule](https://www.backblaze.com/learning-center/3-2-1-backup-strategy). Keep three copies including the original, on two types of media, with one copy offsite.

Observatory counts at most one copy per device. A device’s own report takes priority over estimates.

- A **solid drive** means the device recently reported a current copy. The disk is accessible and the folder is idle, with no errors or pending work. The folder contains files, and its file count and byte total match Syncthing’s global index. Encrypted replicas don’t count as direct copies.
- An **outlined drive** means another device estimates the copy is complete. The peer must be connected and share the folder back. Every recent report on that connection must show a nonempty index, exactly 100% completion and no pending bytes, items or deletions. If totals disagree or a reading is incomplete, the peer stays unconfirmed.

Expand a folder to see which device supplied each estimate. **Last seen** records contact with the local Syncthing instance, independent of any folder. These timestamps stay out of shared reports.

Each device compares against its own index. Check differences in folder totals and ignore rules before relying on the copies. Matching totals can’t prove identical contents, separate physical storage or an offsite location. [Syncthing can propagate deletions](https://docs.syncthing.net/pdf/FAQ.pdf#page=17), so keep an independent backup and test restoring it.

## Devices

Select a device name in **Overview** to open its profile. The icon beside the short ID copies the full Syncthing device ID. Select the map to explore the whole swarm, then select a device to highlight its connections. Choose **Show all** to reset the map.

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/devices-light.png">
  <img src="docs/screenshots/devices.png" alt="The Devices map highlights Mix Laptop’s connections to Cedar Studio and Harbor NAS. Its profile lists three shared folders.">
</picture>

Red rings flag folder errors. Amber rings flag local changes, unknown folder status or disks with less than 5% free. A clock marks a stale report. Peers without reporters can’t confirm their own health.

A solid line means at least one device with a current report saw the connection. Dashed lines show which peers the selected device is configured to connect to. Turn on **Include inactive peers** to see other known devices. If neither end reports to Observatory, the map can’t tell whether they’re connected.

In **Devices**, search by Syncthing or Observatory version. The device profile shows which Observatory version produced the latest report. Older reports may omit it. Your browser remembers the last Syncthing version seen for each device.

### Device types

Select a device on the map or in the list and choose **Device type**. With the `observatory` share set to **Send & Receive**, your choice follows the device ID across renames and syncs to other viewers. Choose **Automatic** to clear the shared choice.

On **Receive Only** viewers, your choice applies to this browser. Choose **Automatic** to follow the shared choice again. Without a report share, your browser remembers your choices locally.

Automatic uses the device’s own hardware category when available. Observatory checks the Mac model family on macOS and the chassis type on Linux. Only the category goes into the report. If a device has no reporter or its hardware is inconclusive, Observatory guesses from its name. A question mark indicates a guess. Ambiguous names show Unknown.

## Disk map

In **Storage**, the outer ring shows how much space the filesystem uses and how much is available. The folder sizes come from Syncthing’s local index. Observatory skips nested folder roots when adding them up. The total can differ from actual disk use because of sparse files, compression, hard links or an incomplete index.

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/storage-light.png">
  <img src="docs/screenshots/storage.png" alt="The Studio SSD disk map shows 216 GB free and Album masters as the largest folder at 289.6 GB.">
</picture>

To see where the space goes inside a local folder, select **Scan folder**. On POSIX systems, the scan shows directory names and logical sizes up to four levels deep. File names stay on this computer. Your browser keeps the results in memory until you leave the folder or reload the page.

The scan includes ignored files and counts each hard link separately. It skips symlinks, Syncthing metadata and other filesystems. If it hits 30 seconds or 400,000 entries, it stops and marks the results as partial.

## Optional synced reports

To see disk usage and folder errors from another computer, [install Observatory](#install) there too. On macOS or Linux with systemd, run the setup command as your Syncthing user, without sudo.

```sh
syncthing-observatory install
```

Run setup on the first computer and choose which trusted peers to invite. Run it on each invited computer to accept. Setup creates or reuses the `observatory` share and starts the reporter at login. Preview with `syncthing-observatory install --dry-run`.

For manual setup, share an empty folder with ID `observatory` outside other shares. Use **Send & Receive** on publishers and run `syncthing-observatory report`. Add `--once` for one update or `--label` to name the report. Viewers can use **Receive Only**.

### What’s in a report?

Each reporter updates its own JSON file about once a minute. It records the time of the check along with these details.

- Device names and IDs, detected device type when available, Syncthing versions, Observatory version and connection status
- Folder labels and IDs, which devices share each folder, sync modes, file counts, sizes, progress estimates and error categories
- Volume names, capacity, used space and free space

Reports leave out API keys, passwords, file names, file contents, full paths and raw error messages.

Only invite trusted devices. Everyone in the report share can see these details, even for folders they don’t sync. Anyone with write access can change any report.

Observatory uses the latest report from each device and reads local status directly.

If a synced report is more than three minutes old, Observatory marks it as stale. Check whether the reporter is running and whether Syncthing has delivered the latest file.

## Local collection

Observatory looks for Syncthing’s configuration using `syncthing paths` and common user directories. Use `--config` to point to a nonstandard config.xml or `--label` to set the local display name.

The Syncthing GUI must be reachable over TCP on IPv4 loopback. Observatory needs read access to config.xml and, for HTTPS, https-cert.pem. The dashboard and reporter read the local API key and make only GET requests. Only the interactive installer can add the reports folder, after confirmation. No mode logs in to peers.

The local report refreshes about every 25 seconds. If a check fails, Observatory marks the previous report as stale. When a volume has no name, Observatory uses the last part of its mount path. Folder scans run only on this computer.

## Package updates

The [Homebrew tap](https://github.com/dergigi/homebrew-tap) checks for stable releases hourly. Publishing a stable GitHub release triggers the [AUR workflow](https://github.com/dergigi/syncthing-observatory/actions/workflows/aur.yml). It updates the recipe for that build, checks the installed version on Arch, and publishes the tested package files to the AUR. The publishing job requires the `AUR_SSH_PRIVATE_KEY` repository secret for a registered AUR key.

To retry, run **AUR package** on `master` and select **Publish the latest stable release to the AUR**. Leave it unchecked for a build without publishing.

A stable release also triggers the [Linux packages workflow](https://github.com/dergigi/syncthing-observatory/actions/workflows/packages.yml). It builds the `.deb` and `.rpm`, installs them on Debian, Ubuntu, Fedora and openSUSE, and attaches them to the release. To build both into `dist/` yourself, run `bash packaging/build_packages.sh` with `dpkg-deb` and `rpmbuild` installed.

## Project notes

Observatory follows [Semantic Versioning](https://semver.org/). Its public interface consists of the documented command-line options and the [shared report format](design/reporting.md). Both may change during 0.x development.

Observatory uses the [MIT License](LICENSE). The interface includes locally bundled [Font Awesome Free](https://fontawesome.com/) solid, regular and brand icons by Fonticons, Inc., under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The SVGs are reduced to path data and dimensions.

The [product goals](design/README.md) and [reporting design](design/reporting.md) explain how Observatory works. See the [changelog](CHANGELOG.md) for notable changes and [project conventions](AGENTS.md) for the development workflow.
