# 快速创建图标 - 最简单的方法

由于系统限制，我为你创建了一个 HTML 图标生成器。

## 方法 1：使用 HTML 生成器（推荐）

1. 在浏览器中打开：`extension/icons/generate-icons.html`
2. 点击"一键下载所有图标"按钮
3. 将下载的三个 PNG 文件移动到 `extension/icons/` 目录

## 方法 2：手动创建简单图标（最快）

如果上面的方法不行，可以快速创建纯色图标：

```bash
# 进入图标目录
cd extension/icons

# 使用 macOS 的 sips 命令创建简单图标（如果可用）
# 或者使用在线工具：https://www.favicon-generator.org/
```

## 方法 3：临时跳过图标（仅用于测试）

如果只是想快速测试功能，可以临时修改 manifest.json，注释掉图标引用：

但**不推荐**，因为 Chrome 扩展需要图标才能正常显示。

---

**推荐使用方法 1**，打开 HTML 文件后一键下载即可！

