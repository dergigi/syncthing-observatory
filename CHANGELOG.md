# Changelog

Notable changes are recorded here following [Keep a Changelog](https://keepachangelog.com/en/1.0.0/). Releases use [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Stable releases include a `.deb` for Debian and Ubuntu and an `.rpm` for Fedora and openSUSE. Both add Observatory to the app menu.

### Changed

- The Linux app launcher opens the dashboard in your default browser when Chromium isn’t installed.
- The device type picker now shows a message only while saving or when there’s a problem.
- Device profiles show Syncthing and Observatory versions side by side when space allows.
- Homebrew checks for new stable releases hourly. Stable releases now trigger an Arch build and AUR publication after the package passes installation checks.

## [0.5.0] - 2026-12-22

### Added

- Device profiles show the Observatory version that produced each report. Search Devices by version to find peers running the same release.
- Devices running Observatory on macOS or Linux can report their hardware category automatically. Manual choices take priority.
- The AUR package includes an Observatory launcher. On Omarchy it opens the dashboard in its own web app window and starts the local viewer on demand.

### Changed

- Device type choices now sync through the Observatory share. Receive Only viewers and viewers without a share can still choose icons locally. Set previous browser or inventory choices again in Devices.
- Report times and last-seen times now show how long ago a device checked in. Hover over a time to see the exact date and time.

### Removed

- Observatory no longer reads the manual device inventory file.

## [0.4.0] - 2026-12-21

### Added

- The footer links to [dergigi.com](https://dergigi.com/) and lets you choose a light or dark theme or follow your system. Your browser remembers the choice.
- The README shows how selecting a device highlights its connections and lists its shared folders.

## [0.3.0] - 2026-12-21

### Added

- The README lists what each JSON report shares and what it leaves out.
- README screenshots follow your browser’s color preference and show how a fictional recording studio tracks transfers, checks copies and manages disk space.

### Changed

- Overview uses a white check in dark mode and a dark check in light mode for complete peer estimates. Direct reports keep their green checks.
- Both swarm maps and the Storage disk map now follow the system theme. In light mode, the active device filter, selected map label and profile icon match the highlighted device in the list.
- In light mode, the Redundancy summary now uses the same white background and copy colors as the folder table.
- The README puts Homebrew, AUR and launch commands above the first screenshot.

### Fixed

- Hovering over a copy count in Redundancy highlights the whole group and keeps its selection outline visible. Click anywhere in the group to filter, or click a folder to open it.

## [0.2.0] - 2026-12-21

### Added

- Install Observatory from the Homebrew tap or the Arch User Repository (AUR). Reporting remains optional.

- Run `syncthing-observatory --version` to check the installed version without starting the dashboard.

- Observatory is available under the MIT License. Bundled Font Awesome icons retain their CC BY 4.0 license.

### Changed

- The compact footer links the running version to its GitHub tag and keeps the repository link beside it. It sits at the bottom of short pages and follows the content on longer ones.

## [0.1.0] - 2026-12-21

### Added

- Observatory discovers a running local Syncthing instance and opens a read-only dashboard in your browser. The standalone command runs without third-party Python dependencies.
- **Overview** compares folder status across devices. Pin folders, search, sort columns and open a device, drive or folder for details.
- **Redundancy** groups folders by copy count against a three-copy target. Solid drives represent direct reports and outlined drives represent complete peer estimates. Preview how losing a device would affect each folder.
- **Activity** shows pending transfers, pauses, speed and estimated time remaining per folder and device.
- **Storage** shows available space and a radial map of each volume. Scan local subfolders on demand or switch to a ranked list.
- **Issues** groups problems by device and cause. Open the notification bell or select a device’s issue count to see affected folders.
- **Devices** maps the swarm. Select a device to highlight its connections, inspect its shared folders and Syncthing version, set its type or copy its ID.
- Optional reporters share status through Syncthing. Use `syncthing-observatory install` on macOS or Linux with systemd. The viewer distinguishes stale reports from live observations.
- The interface follows the system theme and reduced-motion preference. The footer links to GitHub and shows the running version.

[Unreleased]: https://github.com/dergigi/syncthing-observatory/compare/v0.5.0...HEAD
[0.5.0]: https://github.com/dergigi/syncthing-observatory/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/dergigi/syncthing-observatory/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/dergigi/syncthing-observatory/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/dergigi/syncthing-observatory/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/dergigi/syncthing-observatory/tree/v0.1.0
