# Syncthing Dashboard

An independent, read-only companion for [Syncthing](https://syncthing.net/). Connect one instance to explore its folders and devices. Add more sources when you need their local view.

The [product goals](design/README.md) and [connection proposal](design/reporting.md) cover four questions.

- Where are my files, and which copies can I rely on?
- Which disks are running out of space?
- What is transferring, waiting or stuck?
- What should I check first when something goes wrong?

The dashboard should distinguish a direct check from a peer's estimate. A machine can be connected while its disk is missing.

All examples are fictional. Keep deployment data and configuration outside this repository.

## Project history

See the [changelog](CHANGELOG.md) for notable changes and [project conventions](AGENTS.md) for the development workflow. No releases yet.
