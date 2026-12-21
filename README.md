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

If a folder falls behind, check **Activity** for remaining work and paused folders. **Issues** groups problems by device and cause. Select a group to see affected folders, then open a folder to compare copies. For transfer errors, each bar shows the folder’s share of the pending bytes in the group. Make any changes in Syncthing itself.

## Redundancy

Which folders would lose their last reported copy if a device failed? Open **Redundancy** and choose a device under **Simulate device loss**. The preview only changes the numbers on screen. Select a number to filter the list and open a folder to see which devices report an up-to-date copy and what needs attention elsewhere.

The three-copy target comes from the [3-2-1 backup rule](https://www.backblaze.com/learning-center/3-2-1-backup-strategy). Keep three copies including the original, on two types of media, with one copy offsite.

Each Syncthing device ID can contribute one copy per folder ID. For **Up to date**, a recent direct report must show an accessible disk, an idle folder with files, matching local and global file counts and byte totals, and no errors or pending work. Observatory excludes peer estimates and encrypted replicas. Zero means no device reported an up-to-date copy. The files may still be there.

Each device compares against its own index. Check differences in folder totals and ignore rules before relying on the copies. Matching totals can’t prove identical contents, separate physical storage or an offsite location. [Syncthing can propagate deletions](https://docs.syncthing.net/pdf/FAQ.pdf#page=17), so keep an independent backup and test restoring it.

## Devices

Select **View swarm** to open the map. Select a device to highlight its neighbors and see which folders they share. Select it again or choose **Show all** to reset the map.

A solid line means at least one device with a current report saw the connection. Dashed lines show which peers the selected device is configured to connect to. Turn on **Include inactive peers** to see other known devices. If neither end reports to Observatory, the map can’t tell whether they’re connected.

### Device types

Select a device on the map or in the list and use **Device type** to change its icon. Your browser remembers the choice by device ID, so you can rename the device without losing it.

Choose **Automatic** to use your inventory if you have one. Otherwise, Observatory guesses from the device name. A question mark means it’s a guess. If the name is ambiguous, you’ll see Unknown.

You can keep an optional inventory in `~/.config/syncthing-observatory/device-types.json` outside the project. It maps full Syncthing IDs to `Server`, `NAS`, `Laptop`, `Desktop`, `Computer`, `Phone`, `Tablet` or `Unknown`. Use Computer if you’re unsure what kind it is. Observatory reads the file on each refresh.

## Disk map

In **Storage**, the outer ring shows how much space the filesystem uses and how much is available. The folder sizes come from Syncthing’s local index. Observatory skips nested folder roots when adding them up. The total can differ from actual disk use because of sparse files, compression, hard links or an incomplete index.

To see where the space goes inside a local folder, select **Scan folder**. On POSIX systems, the scan shows directory names and logical sizes up to four levels deep. File names stay on this computer. Your browser keeps the results in memory until you leave the folder or reload the page.

The scan includes ignored files and counts each hard link separately. It skips symlinks, Syncthing metadata and other filesystems. If it hits 30 seconds or 400,000 entries, it stops and marks the results as partial.

## Optional synced reports

Install the same package on each device you want a report from. You can leave the rest of your devices as ordinary Syncthing peers.

Everyone in the report folder can read every report. That includes device and volume names, peer IDs, folder labels and health information, even for folders the devices don’t share. Anyone who can write to the folder can also change someone else’s report. Share it only with devices you trust.

1. In Syncthing, create a new folder with the folder ID `observatory`. Give it an empty directory outside your other shares and keep the default folder marker.
2. Share it with the other devices. Use **Send & Receive** on each device that publishes a report. A device that only views reports can use **Receive Only**.
3. On each publisher, run `syncthing-observatory report`. From a checkout, use `python3 -B -m syncthing_observatory report`. Start it at login for continuous updates or add `--once` to write a single report.

Each publisher updates a JSON file about once a minute. The filename comes from its Syncthing device name or the label you give it with `--label`. Use a distinct name for each publisher.

Open Observatory on any device in the share. It reads all valid reports in the top level of the folder automatically. If several files describe the same device, the newest report wins. The viewer always uses its own local reading for itself. Run the reporter alongside the viewer if you want to share that reading too.

If you’re switching from a private one-way share, pause the old report share before starting the new publisher. The reporter won’t choose between two writable report folders.

Observatory marks reports older than three minutes as stale. If you see that label, check whether the reporter is running and whether Syncthing has delivered the latest file.

## Local collection

Observatory looks for Syncthing’s configuration using `syncthing paths` and common user directories. Use `--config` to point to a nonstandard config.xml or `--label` to set the local display name.

The Syncthing GUI must be reachable over TCP on IPv4 loopback. Observatory needs read access to config.xml and, for HTTPS, https-cert.pem. It reads the API key locally and makes only GET requests to the local Syncthing REST API. It never logs in to peers or changes Syncthing settings.

The local report refreshes about every 25 seconds. If a check fails, Observatory marks the previous report as stale. Reports omit credentials, full paths and file lists. They show folder labels, device names and volume names. When a volume has no name, Observatory uses the last part of its mount path. Folder scans run only on this computer.

## Project notes

The interface includes locally bundled [Font Awesome Free](https://fontawesome.com/) solid icons by Fonticons, Inc., under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The SVGs are reduced to path data and dimensions.

The [product goals](design/README.md) and [reporting design](design/reporting.md) explain how Observatory works. See the [changelog](CHANGELOG.md) for notable changes and [project conventions](AGENTS.md) for the development workflow. No releases yet.

All examples are fictional. Keep deployment data and configuration outside this repository.
