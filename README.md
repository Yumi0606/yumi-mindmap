<img src="media/icon.png" width="80" height="80" alt="Yumi Mind Map">

# Yumi Mind Map · 羽思导图

> A lightweight, editable Markdown mind map inspired by Feishu's mind mapping experience.
>
> 一款轻量、可编辑的 Markdown 思维导图插件，设计灵感来自飞书思维导图。

[中文使用指南](README.zh-CN.md) · [Example](examples/reading-club.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md)

Edit a Markdown outline on a canvas in VS Code or TRAE. Rename topics, move whole branches and resize labels. The map and text editor share one `.md` document, so changes are easy to review in Git.

![Edit Markdown, move a branch, resize a topic and toggle folding](docs/demo.gif)

The left panel illustrates Markdown changes. The right panel runs the extension webview. [Static preview](docs/preview.png)

## Try it

1. Download the latest `.vsix` from [Releases](https://github.com/Yumi0606/yumi-mindmap/releases/latest). For a development build, open a successful **main** run in [Actions](https://github.com/Yumi0606/yumi-mindmap/actions/workflows/ci.yml), download **yumi-mindmap-vsix** and unzip it. You can also [build locally](CONTRIBUTING.md).
2. In the Extensions view, choose **… → Install from VSIX…**. The extension targets VS Code 1.85+ and compatible editors that support custom editors.
3. Open [the example](examples/reading-club.md) or a Markdown file. Run **Open as Yumi Mind Map** from the command palette, or use **Reopen Editor With… → Yumi Mind Map · 羽思导图**.

Start with one H1 and indent each list level by two spaces. To use a single-root bullet outline, turn the top bullet into an H1 and outdent all other lines by one level.

```markdown
# Reading club
- Choose a book
  - Collect suggestions
  - Vote
- Host the discussion
  - Reserve a room
```

## Edit the map

| Action | How |
| --- | --- |
| Rename a topic | Double-click or press F2 |
| Add a child or sibling | Tab or Enter |
| Move a branch | Drop on a topic to nest it, or on its edge to reorder |
| Cancel a drag | Press Esc or drop on empty canvas |
| Adjust width | Drag the outer handle. Right-click and choose **恢复自动宽度** to reset |
| Fold or expand | Click the branch button. It stays under the pointer |
| Pan or zoom | Drag the canvas or hold Ctrl and scroll |
| Switch layout | Use the lower-left controls for right, left, balanced or downward layout and two connector styles |
| Switch from text to map / back | Ctrl+Alt+M / Ctrl+M (Cmd+Alt+M / Cmd+M on macOS) |

## What changes in the file

Opening a map or changing the view leaves the file alone. **Editing rewrites the outline.** The default format uses an H1 and nested lists. `yumiMindMap.headingDepth` controls how many levels below the root become headings. Fold state, widths, badges and links can add a `mindmap:` YAML section and trailing `^blockid` markers. Review the first diff, especially for documents with mixed Markdown. Avoid simultaneous edits while a map change is pending.

## Upgrading from Mind Map Studio

The new extension ID is `yumi0606.yumi-mindmap`. Disable the old local extension to avoid duplicate editors and keybindings. Move any custom `mindmapStudio.*` settings to `yumiMindMap.*`. The map uses structural layout. Legacy `pos` coordinates are ignored and removed on the next edit.

## Origins and credits

Yumi Mind Map is an independently maintained derivative of [Mind Map View v0.0.2](https://github.com/burak3000/vs-code-mind-map/tree/v0.0.2) by [burak3000](https://github.com/burak3000). Thank you for publishing the original Markdown editor under the MIT License. The upstream commit history and copyright notice are preserved.

Feishu’s mind mapping experience inspired the canvas and interaction design. This is an independent project with no affiliation with Feishu.

[Yumi0606](https://github.com/Yumi0606) maintains the project. [OpenAI Codex](https://openai.com/codex/) assisted with implementation, refactoring, testing and documentation. See [Contributors](CONTRIBUTORS.md), [MIT License](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.txt).
