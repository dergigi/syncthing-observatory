# Device reporting for Observatory

## First launch without pairing

The viewer finds the local Syncthing configuration, reads the loopback API and shows local folders and peer estimates. The local view remains useful without any report folders. A connected peer can report completion for shared folders without revealing its own filesystem or other connections.

## Optional direct reports

Use one package in two modes. The viewer runs the local web interface. The reporter runs the same local collector without opening a listening port. See the [setup instructions](../README.md#optional-synced-reports).

```mermaid
flowchart LR
    A[Local Syncthing API] --> B[Reporter]
    B --> C[Send-only folder]
    C -->|Syncthing| D[Receive-only folder]
    D --> E[Viewer]
    F[Viewer's local Syncthing API] --> E
    E --> G[Browser]
```

Each dedicated share has exactly two members. The folder ID uses the reporter’s first seven device ID characters for discovery. The viewer checks the full expected identity against the report. That check catches mix-ups. It does not independently authenticate the status or protect against a compromised writer. Only share with trusted devices.

The reporter atomically replaces one status.json file after each successful collection. The versioned JSON contains the collection time, device ID, display names, connection state, folder membership, normalized folder status, counts, peer estimates and volume summaries. Credentials, configuration paths, raw errors, directory trees and file lists stay local. The viewer accepts bounded, validated data only and cannot request commands from the reporter.

The viewer uses the collection timestamp, never the sync arrival time. A stale report may indicate a suspended machine, a stopped reporter, a sync failure or an unavailable API. It does not establish that the device is offline. If the share itself stops syncing, the latest failure may never arrive. Keep clocks synchronized and verify important events on the source.

Report folders are excluded from normal folder summaries. Directory scans are available only on the viewer’s own device. Local preferences remain separate from shared reports.
