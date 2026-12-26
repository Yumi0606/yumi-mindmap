<img src="media/icon.png" width="80" height="80" alt="Yumi Mind Map">

# 羽思导图 · Yumi Mind Map

> 一款轻量、可编辑的 Markdown 思维导图插件，设计灵感来自飞书思维导图。

[English](README.md) · [示例文件](examples/reading-club.md) · [更新记录](CHANGELOG.md) · [参与贡献](CONTRIBUTING.md)

在 VS Code 或 TRAE 中直接编辑 Markdown 思维导图。你可以在画布上改文字、移动整条分支、调整节点宽度，切回文本查看同一份文件，也可以用 Git 审查每次改动。

![双向编辑、拖动分支、实时调宽与原位折叠演示](docs/demo.gif)

左侧演示面板显示 Markdown 变化，右侧为实际插件画布。[查看静态截图](docs/preview.png)

## 安装和打开

1. 在 [Releases](https://github.com/Yumi0606/yumi-mindmap/releases/latest) 下载最新 VSIX。若要试用开发版，可以登录 GitHub，在 [Actions](https://github.com/Yumi0606/yumi-mindmap/actions/workflows/ci.yml) 打开一次成功的 main 构建，下载并解压 **yumi-mindmap-vsix**，或按[贡献指南](CONTRIBUTING.md)在本地构建。
2. 打开编辑器扩展面板，点击右上角 **… → 从 VSIX 安装**。插件面向 VS Code 1.85 及以上版本，其他编辑器需要支持自定义编辑器和 VSIX 安装。
3. 打开[读书会示例](examples/reading-club.md)，按 Ctrl+Shift+P，执行 **Open as Yumi Mind Map**。也可以右键标签页，选择 **重新打开编辑器的方式 → Yumi Mind Map · 羽思导图**。

## 文档格式

推荐用一个一级标题作为中心主题，每层列表缩进两个空格。若原文件只有一个顶层列表项，把它改成一级标题，其他行统一减少两格缩进。

```markdown
# 城市读书会
- 选书
  - 收集提名
  - 读者投票
- 现场交流
  - 预约场地
```

## 常用操作

| 目的 | 操作 |
| --- | --- |
| 修改文字 | 双击节点或按 F2 |
| 新增子节点、同级节点 | Tab、Enter |
| 移动整个分支 | 拖到目标中部成为子节点，拖到边缘或间隙调整顺序。向下布局按左右判断，其他布局按上下判断 |
| 取消拖动 | 按 Esc 或松在空白处 |
| 调整宽度 | 拖动节点外侧手柄，文字实时换行。右键选择“恢复自动宽度” |
| 折叠、展开 | 点击分支按钮，重排后可以在原处再次点击 |
| 平移、缩放 | 拖动画布、Ctrl 加滚轮，或使用左下角缩放面板 |
| 改变布局 | 左下角选择向左、向右、双侧或向下，切换圆角折线或曲线 |
| 从源码进入导图、返回源码 | Ctrl+Alt+M、Ctrl+M。macOS 用 Cmd 代替 Ctrl |

## 文件写回与旧版迁移

仅打开、选择节点或切换布局不会修改文件。**编辑后插件会重新生成整份大纲**，默认写成一个一级标题和多层列表。可用 `yumiMindMap.headingDepth` 指定根节点以下写为标题的层数。折叠状态、宽度、标记和链接可能生成 `mindmap:` YAML 元数据和行末的 `^blockid`。混合排版的笔记建议先用副本试用并查看 Git 差异。导图有待写回的改动时，请避免同时在其他编辑器修改同一文件。

旧版 Mind Map Studio 用户请停用旧扩展，避免重复的编辑器入口和快捷键冲突。新版扩展 ID 为 `yumi0606.yumi-mindmap`，原有 `mindmapStudio.*` 自定义设置可迁移到 `yumiMindMap.*`。新版按树形结构布局，忽略旧版 `pos` 坐标，在下一次编辑时清除它们。

## 来源与致谢

羽思导图由 [Yumi0606](https://github.com/Yumi0606) 独立维护，基于 [burak3000](https://github.com/burak3000) 的 [Mind Map View v0.0.2](https://github.com/burak3000/vs-code-mind-map/tree/v0.0.2) 二次开发，保留原始提交历史和版权声明。感谢原作者以 MIT 协议开放源码。

特别致敬飞书思维导图。它的画布、分支线和交互体验为本项目提供了设计灵感。羽思导图是独立项目，与飞书无官方关联。

OpenAI Codex 作为 AI 开发工具参与了实现、重构、测试和文档编写。详见[贡献者与致谢](CONTRIBUTORS.md)、[MIT 许可证](LICENSE)及[第三方声明](THIRD_PARTY_NOTICES.txt)。
