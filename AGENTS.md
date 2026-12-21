# Observatory project conventions

## Zero setup

A first launch with Syncthing running must give a useful local view and show known peers automatically. Keep files, manual API key entry, pairing and device classification optional. Explain missing data in the interface and provide sensible defaults when no preferences exist.

## Development

- Commit early and often. Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) and keep each commit focused on a single reviewable change.
- Maintain [CHANGELOG.md](CHANGELOG.md) using [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Describe the user impact of notable changes in the same commit, under Unreleased. Group by Added, Changed, Deprecated, Removed, Fixed or Security. Omit empty categories.
- Use [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html). Keep initial development in 0.y.z. Document the public interface before 1.0.0. After 1.0.0, bump the major version for incompatible changes, minor for compatible additions or deprecations, patch for compatible fixes.
- On release, move the pending entries to a newest-first section headed `## [X.Y.Z] - YYYY-MM-DD`, update comparison links, and start a fresh Unreleased section. Use Git tags of the form `vX.Y.Z`. Do not create a release for each commit.
- Keep Observatory read-only toward Syncthing. Never log in to other machines or execute commands on them. Verify changes in a browser with no writes to the connected services.

## Data boundary

Use wholly fictional examples in documentation, design assets, screenshots, fixtures, tests and commit messages. Never use a real installation as a template, even with names changed. Do not copy real topology, counts, measurements, hostnames, addresses, identifiers, paths, files or incidents into this repository.

Keep all runtime configuration, credentials, response bodies, caches, exports and logs outside the checkout, including ignored files. Inspect staged diffs and asset metadata before each commit.
