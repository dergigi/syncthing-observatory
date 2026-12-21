# Device reporting for Observatory

**Decision for review** — Use one companion program with two roles. Observatory can collect from its own Syncthing instance and accept reports from other machines. A reporter only needs outbound access to Observatory. The live connection has not been implemented.

```mermaid
flowchart LR
    subgraph Device["Each participating device"]
        ST["Syncthing"] -->|"Local REST reads and events"| R["Reporter"]
        D["Optional volume readings"] --> R
    end
    R -->|"HTTPS POST · summary"| H["Observatory service"]
    H --> S[("Latest reports")]
    H -->|"Snapshot and live updates"| B["Browser"]
```

## First launch without pairing

The default experience is **install, open, see the local view**. Skip account creation, host lists, API key forms and per-device installs on the common path.

1. Run as the same user as Syncthing. Locate the active local configuration using [Syncthing's paths command](https://docs.syncthing.net/users/syncthing.html) where available or [documented configuration locations](https://docs.syncthing.net/users/config.html). Read the GUI settings and key in memory. Respect platform permissions. Never modify Syncthing's configuration or start another instance.
2. Connect only to a local endpoint. Verify the TLS certificate when configured, using the local GUI certificate for a self-signed installation. Validate the returned identity. If several local instances are valid, offer a picker. If none is accessible, provide a file chooser or manual connection as a fallback.
3. Open Observatory with a local session. Populate all configured peers, shared folders, connection state and available completion estimates. Update membership automatically. Do not probe discovered addresses for admin APIs.
4. On an estimated device, show what is missing and an optional **Add direct reports** action. Existing Syncthing pairing does not authorize access to another device's management API.

## Optional direct reports

1. Use a stable HTTPS address reachable by the reporters. Keep the local-only default until the operator enables remote reporting. Observatory on a sleeping computer cannot collect updates while asleep.
2. Offer a QR code or pairing link containing the Observatory address and a short-lived, single-use enrollment code. Use the same application on the other device in reporter mode. It repeats local discovery. Confirm the reported device identity before issuing a revocable credential scoped to submitting updates for that identity only. Authenticate viewers separately.
3. Remember the pairing and reconnect automatically. Never send the Syncthing key to Observatory, browser or another device. Devices without a reporter remain useful in the peer view.

## What travels over the wire

The reporter reads [folder and device membership](https://docs.syncthing.net/rest/config.html), [connections](https://docs.syncthing.net/rest/system-connections-get.html), [local status](https://docs.syncthing.net/rest/db-status-get.html) and selected [peer estimates](https://docs.syncthing.net/rest/db-completion-get.html). The [REST API](https://docs.syncthing.net/dev/rest.html) can also make changes. Restrict the reporter to explicit read endpoints and parameters. Never accept arbitrary requests from Observatory.

- Send a full summary on startup and reconnection. While online, use the [event feed](https://docs.syncthing.net/dev/events.html) to trigger fresh reads. Combine bursts of changes, send a heartbeat every 30 seconds and reconcile every five minutes. These intervals are proposals.
- Keep a local event cursor. [Events can be missed](https://docs.syncthing.net/rest/events-get.html), so recover from gaps or restarts with a fresh summary. Retry failed posts with backoff and jitter. Keep only the newest unsent state.
- Include a schema version, reporter identity, monotonically increasing report number, collection time, device ID, folder IDs, membership, status, counts, byte totals and normalized issue categories. Scope ordering to a reporter enrollment. Reject updates for other identities, ignore duplicate or older reports, and record server receipt time.
- Send only selected display labels. Omit file lists, filenames, absolute paths, addresses, raw config, raw events and raw error messages. Report available capacity only when the reporter can identify the actual filesystem. Keep folder size and free disk space separate.
- A reporter can be healthy while its Syncthing API is down. Treat missing reports as stale after three missed heartbeats. Keep the last reading and timestamp. Never infer a deletion, outage or healthy copy from silence.

## Browser and storage

Start with a single service and SQLite for the latest accepted snapshots. The browser fetches an authenticated snapshot, then receives revision notifications over [Server-Sent Events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events). Refetch on connect and on revision changes. Multiple viewers share the same collection work. The UI distinguishes direct, peer-estimated, stale and unknown observations. Keep both observations when they disagree.

[WebSockets](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket) are an option if a future version needs sustained two-way traffic. The initial workflow only needs outbound reports and one-way browser updates. It has no remote command channel.

## Alternatives and limits

Observatory can poll explicitly configured, reachable APIs without installing reporters. This concentrates API credentials in Observatory and requires a network route to each API. Prefer it only where operators accept those tradeoffs. A device that supports neither option remains visible through peer observations, without a direct claim about local health, storage or unshared folders.

The first milestone is one Observatory instance with its local reporter and a browser. Demonstrate automatic discovery, a clear fallback, a transfer, a peer disconnect and recovery. No second install should be necessary. The next milestone adds remote pairing, stale reports, reconnection and rejection of out-of-order updates. Use fictional fixtures for development.
