# Device reporting for Observatory

## First launch without pairing

The viewer finds the local Syncthing configuration, reads the loopback API and shows local folders and peer estimates. The local view remains useful without any report folders. A connected peer can report completion for shared folders without revealing its own filesystem or other connections.

## Optional direct reports

Use one package in two modes. The viewer runs the local web interface. The reporter runs the same local collector without opening a listening port. See the [setup instructions](../README.md#optional-synced-reports).

```mermaid
flowchart LR
    A[Local Syncthing API] --> B[Reporter]
    B --> C[Device JSON file]
    C -->|Syncthing| D[Shared report folder]
    D --> E[Viewer]
    F[Viewer's local Syncthing API] --> E
    E --> G[Browser]
```

The viewer discovers the shared folder by its Syncthing ID, `observatory`. Each member can read all reports. Any writer can claim another device’s identity. Only share this folder with trusted devices.

Each reporter writes a temporary file and publishes the completed JSON under a filesystem-safe device name. If the filename is already taken by another device or an unrelated file, the reporter appends a device ID suffix. The viewer checks every top-level JSON report, skipping hidden files, temporary files, Syncthing conflict copies, symlinks and invalid reports. Reports are limited to 2 MiB each. The viewer keeps the latest collection per full device ID and uses its own local reading for itself.

The versioned JSON contains the collection time, device ID, display names, connection state, folder membership, normalized folder status, counts, peer estimates and volume summaries. Credentials, configuration paths, raw errors, directory trees and file lists stay local. The viewer cannot request commands from the reporter.

Private two-device shares still use `observatory-` followed by the reporter’s first seven device ID characters in lowercase. The sender writes `status.json` in Send Only mode. The Receive Only viewer checks the full device ID against its configured peer. A reporter requires exactly one active writable report folder.

The viewer uses the collection timestamp, never the sync arrival time. A stale report may indicate a suspended machine, a stopped reporter, a sync failure or an unavailable API. It does not establish that the device is offline. If the share itself stops syncing, the latest failure may never arrive. Keep clocks synchronized and verify important events on the source.

Report folders are excluded from normal folder summaries. Directory scans are available only on the viewer’s own device. Local preferences remain separate from shared reports.
