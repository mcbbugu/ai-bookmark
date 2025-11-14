# 图标生成说明

## 方法 1：使用在线工具转换 SVG

1. 打开 `icon.svg` 文件
2. 访问在线 SVG 转 PNG 工具（如 https://cloudconvert.com/svg-to-png）
3. 上传 `icon.svg`
4. 分别生成以下尺寸：
   - 16x16 像素 → 保存为 `icon16.png`
   - 48x48 像素 → 保存为 `icon48.png`
   - 128x128 像素 → 保存为 `icon128.png`

## 方法 2：使用 ImageMagick（命令行）

如果你安装了 ImageMagick：

```bash
cd extension/icons
convert icon.svg -resize 16x16 icon16.png
convert icon.svg -resize 48x48 icon48.png
convert icon.svg -resize 128x128 icon128.png
```

## 方法 3：使用 Chrome 开发者工具

1. 在浏览器中打开 `icon.svg`
2. 右键 → 检查元素
3. 修改 SVG 的 viewBox 或尺寸
4. 截图保存为对应尺寸的 PNG

## 临时方案

如果暂时没有图标，可以：
1. 使用 Chrome 默认的扩展图标
2. 或者创建一个纯色图标（16x16, 48x48, 128x128 的 PNG 文件）

