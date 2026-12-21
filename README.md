<img src="syncthing_observatory/web/observatory.svg" alt="" width="80">

# Observatory for Syncthing

Which devices have finished syncing this folder?

I kept opening [Syncthing](https://syncthing.net/) on one machine after another to figure that out. I wanted to open the folder once and see the progress on each device side by side. If a device was falling behind, I wanted to know how much was left to transfer and whether the disk at the other end had room for it.

That’s why I built Observatory. It’s an independent, read-only dashboard that works as soon as you run it alongside Syncthing. You can see what your computer knows about its peers without installing anything on them.

I didn’t want to give a dashboard login access to every machine. So when you need a disk reading from another device, you can have it write a small status report. Syncthing delivers that file just like any other.

## Run locally

Start Syncthing under your own account. With Python 3.8 or newer and pipx installed, run these commands from this checkout.

```sh
pipx install .
syncthing-observatory
```

You can also run `python3 -B -m syncthing_observatory` from the checkout without installing the package.

Observatory finds your local Syncthing configuration and opens in your browser. You don’t need to copy an API key or create a configuration file. Use `--no-browser` to skip opening the browser or `--port` to change the listening port. Press Ctrl-C to stop.

Run Observatory only on a computer you trust. Other local processes can read its reports without signing in.

## Follow a folder

Open a folder in **Overview** to compare its status across devices. Pin it to keep it at the top of the list. This browser saves pins by folder ID in local storage.

For connected peers, Syncthing estimates completion from its index. Even 100% can’t tell you whether you could restore a backup from that device. To see the peer’s own folder errors and disk readings, set up [synced reports](#optional-synced-reports).

The header shows average download and upload speeds for the Syncthing instance running alongside Observatory. It takes two readings to show speeds. Select them to open **Activity**. The bell opens **Issues** and counts each affected folder per device, plus one for each unavailable report.

**Activity** groups transfers, waiting folders and paused folders. When the bytes remaining for a folder drop between two fresh reports, the tab estimates progress per second and time left using up to three minutes of readings. These estimates reset on reload, a pause, a stall or a change in folder size. The header measures network traffic separately.

**Issues** groups problems by device and cause. Select a group to see affected folders, then open a folder to compare copies. For transfer errors, each bar shows the folder’s share of the pending bytes in the group. Make any changes in Syncthing itself.

## Redundancy

Each folder icon represents one synced folder. Select a folder to see which devices have a current copy, or select a group to filter the list. A single current copy needs attention. Two give you a second copy, and three or more meet the target. **Unconfirmed** means no device qualifies for the count. The files may still be there.

Choose a device under **Simulate device loss** below the list to see which folders would lose their last known copy. The preview only changes the numbers on screen.

The three-copy target comes from the [3-2-1 backup rule](https://www.backblaze.com/learning-center/3-2-1-backup-strategy). Keep three copies including the original, on two types of media, with one copy offsite.

Each device can contribute one copy per folder. A device’s own folder report takes precedence over peer estimates.

- **Solid drive** — A recent report shows an accessible disk, an idle folder with files, matching local and global file counts and byte totals, and no errors or pending work. Encrypted replicas don’t qualify as direct copies.
- **Outlined drive** — A connected peer shares the folder back and shows exactly 100% completion with zero pending bytes, items or deletions. The observer must have a recent report and a nonempty folder index. Conflicting folder totals or incomplete readings from connected observers leave the peer unconfirmed.

Expand a folder to see which device supplied each estimate. **Last seen** records contact with the local Syncthing instance, independent of any folder. These timestamps stay out of shared reports.

Each device compares against its own index. Check differences in folder totals and ignore rules before relying on the copies. Matching totals can’t prove identical contents, separate physical storage or an offsite location. [Syncthing can propagate deletions](https://docs.syncthing.net/pdf/FAQ.pdf#page=17), so keep an independent backup and test restoring it.

## Devices

Select the map in **Overview** to open **Devices**. Select a device to highlight its neighbors and see which folders they share. Select it again or choose **Show all** to reset the map.

**Needs attention** means a device reported an error or warning, or a report is unavailable. Red rings flag reported folder errors. Amber rings flag local changes, unknown folder status or disks with less than 5% free. Gray devices have no current report. **Healthy** means the available reports are current and show none of these problems. Peers without reporters can’t confirm their own health.

A solid line means at least one device with a current report saw the connection. Dashed lines show which peers the selected device is configured to connect to. Turn on **Include inactive peers** to see other known devices. If neither end reports to Observatory, the map can’t tell whether they’re connected.

Search by Syncthing version in **Devices**. Your browser remembers the last version seen for each device.

### Device types

Select a device on the map or in the list and use **Device type** to change its icon. Your browser remembers the choice by device ID, so you can rename the device without losing it.

Choose **Automatic** to use your inventory if you have one. Otherwise, Observatory guesses from the device name. A question mark means it’s a guess. If the name is ambiguous, you’ll see Unknown.

You can keep an optional inventory in `~/.config/syncthing-observatory/device-types.json` outside the project. It maps full Syncthing IDs to `Server`, `NAS`, `Laptop`, `Desktop`, `Computer`, `Phone`, `Tablet` or `Unknown`. Use Computer if you’re unsure what kind it is. Observatory reads the file on each refresh.

## Disk map

In **Storage**, the outer ring shows how much space the filesystem uses and how much is available. The folder sizes come from Syncthing’s local index. Observatory skips nested folder roots when adding them up. The total can differ from actual disk use because of sparse files, compression, hard links or an incomplete index.

To see where the space goes inside a local folder, select **Scan folder**. On POSIX systems, the scan shows directory names and logical sizes up to four levels deep. File names stay on this computer. Your browser keeps the results in memory until you leave the folder or reload the page.

The scan includes ignored files and counts each hard link separately. It skips symlinks, Syncthing metadata and other filesystems. If it hits 30 seconds or 400,000 entries, it stops and marks the results as partial.

## Optional synced reports

On macOS or Linux with systemd, install the package on each device you want reports from. Run this as your Syncthing user, without sudo.

```sh
syncthing-observatory install
```

Choose trusted peers on the first device. On the others, confirm the invitation. Setup creates or reuses the `observatory` share and starts the reporter at login. Preview with `syncthing-observatory install --dry-run`.

Everyone in the share can read device names, disk usage and folder labels, even for folders they don’t share. Writers can change any report.

For manual setup, share an empty folder with ID `observatory` outside other shares. Use **Send & Receive** on publishers and run `syncthing-observatory report`. Add `--once` for one update or `--label` to name the report. Viewers can use **Receive Only**.

Each reporter updates a device-named JSON file about once a minute. Observatory shows the freshest report per device and uses its own local reading for itself.

If you’re switching from a private one-way share, pause the old report share before starting the new publisher. The reporter won’t choose between two writable report folders.

Observatory marks reports older than three minutes as stale. If you see that label, check whether the reporter is running and whether Syncthing has delivered the latest file.

## Local collection

Observatory looks for Syncthing’s configuration using `syncthing paths` and common user directories. Use `--config` to point to a nonstandard config.xml or `--label` to set the local display name.

The Syncthing GUI must be reachable over TCP on IPv4 loopback. Observatory needs read access to config.xml and, for HTTPS, https-cert.pem. The dashboard and reporter read the local API key and make only GET requests. Only the interactive installer can add the reports folder, after confirmation. No mode logs in to peers.

The local report refreshes about every 25 seconds. If a check fails, Observatory marks the previous report as stale. Reports omit credentials, full paths and file lists. They show folder labels, device names and volume names. When a volume has no name, Observatory uses the last part of its mount path. Folder scans run only on this computer.

## Project notes

Observatory follows [Semantic Versioning](https://semver.org/). Its public interface consists of the documented command-line options and the [shared report format](design/reporting.md). Both may change during 0.x development.

Observatory uses the [MIT License](LICENSE). The interface includes locally bundled [Font Awesome Free](https://fontawesome.com/) solid, regular and brand icons by Fonticons, Inc., under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The SVGs are reduced to path data and dimensions.

The [product goals](design/README.md) and [reporting design](design/reporting.md) explain how Observatory works. See the [changelog](CHANGELOG.md) for notable changes and [project conventions](AGENTS.md) for the development workflow.

All examples are fictional. Keep deployment data and configuration outside this repository.
