# Release checklist

1. Review the changes since the previous version, update [CHANGELOG.md](CHANGELOG.md), and keep both READMEs current. Confirm the extension name, publisher and repository in `package.json`.
2. On a clean checkout with Node.js 22, run the full [contributor checks](CONTRIBUTING.md). Inspect the VSIX for the two bundles, CSS, license and third-party notices. Install it in a clean editor profile and test the sample, clipboard, undo, saving and reopening.
3. For a new patch, use `npm version patch --no-git-tag-version` before the final build. Commit the manifest and lockfile together with the release notes. Push main and confirm CI succeeds.
4. When ready to publish a GitHub Release, tag the verified main commit with `vX.Y.Z` matching the manifest and push that single tag. **Pushing a version tag publishes a release automatically.** Do not push inherited upstream tags.
5. The [release workflow](.github/workflows/release.yml) verifies ancestry and version, tests, packages and attaches the VSIX. Download it from Releases and verify the filename and installation. Document regressions and publish fixes under a new version.

The [CI workflow](.github/workflows/ci.yml) creates test artifacts on main and pull requests. Neither workflow publishes to VS Code Marketplace or Open VSX.
