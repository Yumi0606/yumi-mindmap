# Mind Map Studio · 知识树

基于 [Mind Map View v0.0.2](https://github.com/burak3000/vs-code-mind-map) 的本地 MIT 分支，保留原许可证。

在 TRAE 或 VS Code 中从 VSIX 安装，打开 Markdown 后执行 Open as Mind Map Studio。推荐使用一个一级标题和两空格缩进列表。编辑时会重新序列化 Markdown，折叠等操作可能附加元数据。首次使用请在副本上验证。

双击编辑，Tab 添加子节点，Enter 添加同级，Ctrl + 滚轮缩放。左下角切换布局或分支线。默认标题深度为 0，可通过 mindmapStudio.headingDepth 调整。

构建使用 Node 22，依次执行 npm ci、npm test、npm run package。

## 0.2.0 结构化编辑

拖动节点时预览整个可见分支。松在目标中部可成为最后一个子节点，松在两端或相邻节点的间隙可以排序。向下布局按左右位置判断顺序，其余布局按上下位置判断。拖到空白处或按 Esc 取消。Alt 不再改变拖动行为。

拖动外侧手柄可以固定宽度，文字和后代实时重排。右键选择“恢复自动宽度”可取消固定。首次编辑旧文档时会清除插件存储的 pos 坐标，其他节点元数据继续使用。打开或仅选择节点不会清除坐标。

运行 npm run build 和 npm run test:gestures 可用本机 Edge 验证鼠标交互。测试使用内存文档，不连接 TRAE。
