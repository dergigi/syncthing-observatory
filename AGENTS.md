# Observatory project conventions

## Zero setup

A first launch with Syncthing running must give a useful local view and show known peers automatically. Keep files, manual API key entry, pairing and device classification optional. Explain missing data in the interface and provide sensible defaults when no preferences exist.

## Development

- Commit early and often. Commit each focused, working change as soon as it is ready. Follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). Use `feat` for features, `fix` for fixes, and a descriptive type such as `docs` or `refactor` for other changes. Mark breaking changes with `!` or a `BREAKING CHANGE:` footer.
- Fetch upstream before starting work and reconcile incoming changes. Push completed commits and verify the branch is in sync with its upstream.
- Maintain [CHANGELOG.md](CHANGELOG.md) using [Keep a Changelog 1.0.0](https://keepachangelog.com/en/1.0.0/). Describe the user impact of notable changes in the same commit under `## [Unreleased]`. Consolidate related entries for readers. Group by Added, Changed, Deprecated, Removed, Fixed or Security. Omit empty categories.
- Follow [Semantic Versioning 2.0.0](https://semver.org/). Use plain `MAJOR.MINOR.PATCH` releases. Set the version in `syncthing_observatory/__init__.py` so the package and footer agree. Keep the public interface documented in the README. During initial development use `0.y.z`. From 1.0.0 onward, increment the major version for incompatible changes, minor for compatible additions or deprecations, and patch for compatible fixes.
- On release, move pending entries to a newest-first section headed `## [X.Y.Z] - YYYY-MM-DD`, update comparison links, and start a fresh Unreleased section. Tag the release commit `vX.Y.Z` and push the tag. Keep published releases immutable. Do not create a release for each commit.
- Keep Observatory read-only toward Syncthing. Never log in to other machines or execute commands on them. Verify changes in a browser with no writes to the connected services.

## Data boundary

Use wholly fictional examples in documentation, design assets, screenshots, fixtures, tests and commit messages. Never use a real installation as a template, even with names changed. Do not copy real topology, counts, measurements, hostnames, addresses, identifiers, paths, files or incidents into this repository.

Keep all runtime configuration, credentials, response bodies, caches, exports and logs outside the checkout, including ignored files. Inspect staged diffs and asset metadata before each commit.
