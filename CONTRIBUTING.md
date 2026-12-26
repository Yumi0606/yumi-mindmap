# Contributing to Yumi Mind Map

English and Chinese issues and pull requests are welcome. 欢迎使用中文或英文反馈问题、提交改进。

## Build locally

Use Node.js 22 and npm. Run these commands in the repository root.

```sh
npm ci
npm test
npm run build
npm run test:gestures
npm run package
```

The gesture suite launches a local Microsoft Edge installation in headless mode. It drives the built webview with a mock VS Code messaging bridge. Run the build again after editing TypeScript. The package command creates `yumi-mindmap-<version>.vsix` and may download the pinned VSCE CLI on first use.

For host integration, open the repository in VS Code, run `npm run dev`, press F5, and open a copy of [the sample outline](examples/reading-club.md) in the Extension Development Host. Use **Open as Yumi Mind Map**. Verify both directions by renaming a topic on the canvas and editing its text in Markdown. Check the saved diff after undo and redo.

## Where to work

- `src/` owns editor registration, document writes and VS Code commands.
- `webview/controller/` and `webview/model/` own changes and undo history.
- `webview/layout/` and `webview/render/` compute geometry and handle pointer gestures.
- `webview/sync/` parses and serializes Markdown. Keep unrelated frontmatter intact.
- `test/` contains Vitest tests. `scripts/gestures.cjs` covers browser interactions.

Keep changes focused. Include a failing example or regression test for fixes. For visual changes, include before and after screenshots with invented sample content. Test pointer changes at multiple zoom levels and check that a cancelled gesture leaves the source untouched. Do not include personal notes, credentials, build outputs or unrelated formatting changes.

## Reporting issues

Use [Issues](https://github.com/Yumi0606/yumi-mindmap/issues). Include extension and editor versions, OS, layout, zoom level, steps, expected behavior and actual result. Use a minimal, anonymized Markdown example. For potential security issues, see [SECURITY.md](SECURITY.md).

Contributions are accepted under the [MIT license](LICENSE). Preserve upstream copyright and license notices. Historical notes are in the [upstream archive](docs/upstream/INDEX.md).
