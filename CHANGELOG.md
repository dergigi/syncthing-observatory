# Changelog

Notable changes are recorded here following [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Releases use [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-21

### Added

- The footer shows the Observatory version (0.1.0) and links to the GitHub repository.

- Select a device name on an Overview card to open its profile and highlight its connections in Devices. Back returns to the card.

- Copy the full Syncthing device ID from the icon beside its short ID in Devices.

- Observatory follows your system’s light or dark theme, including changes while the page is open.

- Unconfirmed peers show sharing and connection status, estimated progress and pending work when available. Disconnected peers can show their last contact with local Syncthing.

- Activity estimates each syncing folder’s speed and time remaining from recent progress on that device.

- Redundancy groups folder icons by current copy count. Select a group to filter the list or a folder to inspect its devices.

- The header shows local download and upload speeds and a bell with the current issue count. Select them to open Activity or Issues.

- Both swarm maps mark devices with errors or warnings. Devices also shows overall swarm health.

- Overview shows a compact swarm map. Select it to open the interactive graph in Devices.

- See and search Syncthing versions in Devices. Offline devices show the last version this browser saw.

- Reports include the local Syncthing version and versions advertised by connected peers. Older reports still work.

- Run `syncthing-observatory install` to create or join the reports folder and start reporting at login on macOS and Linux with systemd. The README covers setup and the `--dry-run` preview.

- Select a drive in Overview to open its disk map in Storage. Back returns to the drive on the device card.
- Select a column heading to sort folders, devices, issues or storage by that column. Select it again to reverse the order and a third time to restore the default.

- Redundancy shows which devices report current copies, highlights folders below the three-copy target and previews the impact of losing a device.
- Share one `observatory` folder across trusted devices. Each reporter writes a device-named JSON file. The viewer reads all valid reports and shows the latest per device.
- Tap a device’s issue count to see its affected folders and suggested fixes. Choose **All issues** to return to the full list.
- Run `syncthing-observatory report` to publish a summary through a dedicated Syncthing share. Viewers recognize incoming reports automatically and flag stale readings.
- Keep connected peers’ completion estimates visible alongside synced reports.

- Initial design scope covering device and folder health, storage, transfers and troubleshooting.
- A companion design that starts from one Syncthing instance and distinguishes local observations from peer estimates.
- Proposed automatic local discovery and optional pairing for direct device reports.
- Read-only local collection of folder status, storage and connected peers’ completion estimates.
- A loopback server with local checks and last known reports for unreachable sources.
- A searchable live folder matrix, per-disk breakdowns, transfers, issues and a comparison of direct reports with peer estimates.
- Pin folders to the top of the overview from a row or its details. Each browser remembers its own pins in the order you added them.
- Group volumes by device and show volume names in the overview, storage and folder details. macOS reports include internal or external when available.
- Browse direct reports and known peers in Devices, including shared folders and observed connections.
- Identify nested shares and collect bounded directory summaries on demand for disk analysis.
- Explore volumes in a radial disk map with a ranked list, optional subfolder scans and a capacity ring. Switch to List for the grouped overview.
- Select a device on the swarm map to focus its observed connections. Show inactive peers on demand and distinguish configured links from live connections.
- Load optional device types from a private inventory keyed by full Syncthing device ID.
- See device icons on the map and roster, search by type and override automatic guesses in your browser.
- Launch directly into a browser with automatic local discovery, retry guidance and connected peer estimates on installations with one source.
- Install Observatory as a standalone `syncthing-observatory` command with no third-party runtime dependencies.

### Changed

- Device profile icons now show the same red or orange outline as the swarm map when a device needs attention.

- Overview labels remote devices **Reporting** or **Stale** according to report freshness.

- Status icons replace pills. Checkmarks keep healthy folders quiet, active transfers show progress, and errors retain their labels and clickable device issue counts. Sync icons respect reduced motion.

- Estimated copies appear alongside direct reports with **100% (est.)** and the observing device’s name.

- Redundancy includes fully synced peer estimates in copy totals and device-loss previews. Solid drives indicate direct reports and outlined drives indicate estimates.

- Renamed the Redundancy filter from **Report issues** to **Needs review**. It includes ordinary sync activity as well as errors.

- Missing and stale reports appear in Issues without repeating a banner on Activity and Redundancy.

- Overview shows the folder total and the number of devices on the swarm map. Filtering shows how many folders match.

- Activity groups transfers, waiting folders and paused folders by state. The device and drive overview stays on Overview.

- Storage uses icons for disk and list views, volume selection, folder scans and navigation.

- Folder pins, sync states, issue types and device controls now use Font Awesome icons.

- All six tabs use Font Awesome icons. On phones, only the active tab shows its label so navigation fits on one row. Search fields have a magnifying glass and a shorter prompt on narrow Redundancy screens.

- Redundancy puts the 3-2-1 link and device loss simulation below the folder list. Starting a simulation brings the preview into view.

- The Overview map shows only devices and connections, with colored rings for warnings and errors. The full map shows overall health in the legend and displays a heading only when a device is selected.

- Device cards and the Storage list show each drive’s icon, available space and capacity together. A low-space label appears below 5% free.
- Overview highlights the device running Observatory with a teal column and a Local label.
- Removed inline guides and repeated tips across the dashboard. Live warnings, status labels and the 3-2-1 reference remain.
- Redundancy marks each current direct copy with a checkmark.

- Redundancy now shows the distribution of reported copies. Select a count to filter the list and expand a folder to compare device reports with peer estimates.

- Navigation starts with Overview, Redundancy and Activity. Existing Transfers links open Activity.
- Issues shows “Missing paths” when several folders on one device have missing paths.
- The Issues view groups affected folders by problem and device. Select a group and open a folder to compare its copies. Transfer errors show the largest pending transfers first.
- The new dome and orbit logo appears in the header, browser tab and README.

- Renamed the app to Observatory for Syncthing. The command, package and configuration directory now use `syncthing-observatory`. Browser preferences start fresh.

- Devices now pairs a searchable, filterable roster with a selected device’s connections, folders and local status or peer estimates. Each view has a link you can bookmark.

### Fixed

- Device icons and group headings no longer overlap when scrolling the device list.

- Recover after a timed-out folder request so subsequent folders can still report.
- Keep hardware icon outlines visible on every swarm node.

### Removed

- Removed SSH polling, remote execution and remote directory scans. Observatory ignores the former source list.

- Retired the offline mockups ahead of the live app.

[Unreleased]: https://github.com/dergigi/syncthing-observatory/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/dergigi/syncthing-observatory/tree/v0.1.0
