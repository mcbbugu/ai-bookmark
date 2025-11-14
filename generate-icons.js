// 生成简单的占位图标
// 使用方法：node generate-icons.js

const fs = require('fs');
const path = require('path');

// 简单的 SVG 转 Base64 PNG 数据（使用 Canvas API）
// 注意：这个脚本需要在 Node.js 环境中运行，并且需要安装 canvas 包
// 或者你可以使用在线工具转换 icon.svg

console.log('图标生成脚本');
console.log('请使用以下方法之一生成图标：');
console.log('');
console.log('方法 1：使用在线工具');
console.log('1. 打开 extension/icons/icon.svg');
console.log('2. 访问 https://cloudconvert.com/svg-to-png');
console.log('3. 上传 icon.svg 并生成以下尺寸：');
console.log('   - 16x16 → icon16.png');
console.log('   - 48x48 → icon48.png');
console.log('   - 128x128 → icon128.png');
console.log('');
console.log('方法 2：使用 ImageMagick');
console.log('cd extension/icons');
console.log('convert icon.svg -resize 16x16 icon16.png');
console.log('convert icon.svg -resize 48x48 icon48.png');
console.log('convert icon.svg -resize 128x128 icon128.png');
console.log('');
console.log('方法 3：临时方案 - 创建纯色图标');
console.log('可以使用任何图片编辑工具创建 16x16, 48x48, 128x128 的纯色 PNG 文件');

