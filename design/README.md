# Product proposal

An independent, read-only companion for people running Syncthing. Start with one instance. A second connection is useful but optional. No fixed device roster, vendor, filesystem layout, central server or particular VPN is assumed.

## First use

1. Connect the local Syncthing instance using its GUI address and API key. Explain where to find the key and validate the instance before saving anything. Default to a loopback-only companion.
2. Show that instance's configured folders and peers immediately, including disconnected peers. Explain which figures are reported by a peer. Never assume that unobserved parts of a network are empty.
3. Offer another direct connection when the user needs a remote device's own view. Only contact addresses the user explicitly supplies. Match full device and folder IDs across sources. Names are display labels and may differ or collide.

## What to show

| View | Question | Design intent |
|---|---|---|
| Folders | Where are the copies? | Compare devices in columns. Pin the folder column. On small screens open a folder as a list of devices. |
| Map | Who exchanges this folder? | Filter by a single folder. Draw observed sharing relationships, distinguish a disconnected peer and show the reporting device. Avoid inferring links between peers. |
| Storage | Where is space going? | Compare indexed logical size by folder. Show capacity only from a trusted measurement of the actual volume. Avoid adding peer replicas or nested roots together as unique data. |
| Transfers | Is sync progressing? | Show remaining bytes, pending items, deletions and observation time. Derive a trend from successive samples. Omit an ETA when throughput is unknown. |
| Issues | What needs attention? | Group related problems. Show evidence, affected folders, last successful check and a suggested diagnostic step. Leave changes to Syncthing's own interface. |

## Evidence rules

Use a distinct symbol and text for each state. Label local status and estimates separately. A direct folder error takes precedence over any peer estimate. Display stale values with a timestamp and unknowns with a reason. Show unshared only when the evidence supports it. A disconnected peer can still have a local copy. No completion percentage establishes a restorable backup.

Folder labels and device names are private. Avoid collecting filenames by default. Display only the summary fields needed by the view. Keep the API key in the local companion, outside page scripts, logs and project files. Use a fixed set of GET requests with constrained parameters. The Syncthing key itself can authorize writes. Do not expose a general API proxy.

## Integration references

- [Syncthing REST API](https://docs.syncthing.net/dev/rest.html) for authentication and endpoint coverage.
- [Configuration](https://docs.syncthing.net/rest/config.html) and [connections](https://docs.syncthing.net/rest/system-connections-get.html) for folder membership and observed links.
- [Local folder status](https://docs.syncthing.net/rest/db-status-get.html) and [peer completion](https://docs.syncthing.net/rest/db-completion-get.html) for separate observations. Handle missing fields on older versions.
- Disk capacity is optional. A local filesystem reading requires access to the matching volume. In a sandbox or on a remote instance, show unavailable if the volume cannot be measured.

## Decisions for review

Which view should open first? Should remote connections be part of the initial setup or offered only when a detail is missing? Packaging, supported platforms and implementation language remain open.
