# Mind Map Studio · 知识树

基于 [Mind Map View v0.0.2](https://github.com/burak3000/vs-code-mind-map) 的本地 MIT 分支，保留原许可证。

在 TRAE 或 VS Code 中从 VSIX 安装，打开 Markdown 后执行 Open as Mind Map Studio。推荐使用一个一级标题和两空格缩进列表。编辑时会重新序列化 Markdown，折叠等操作可能附加元数据。首次使用请在副本上验证。

双击编辑，Tab 添加子节点，Enter 添加同级，Ctrl + 滚轮缩放。左下角切换布局或分支线。向下布局暂时忽略手动定位。默认标题深度为 0，可通过 mindmapStudio.headingDepth 调整。

构建使用 Node 22，依次执行 npm ci、npm test、npm run package。
