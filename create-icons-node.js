// 使用 Node.js 生成图标（需要安装 canvas 包）
// 如果 canvas 未安装，请使用 HTML 生成器：extension/icons/generate-icons.html

const fs = require('fs');
const path = require('path');

// 检查是否安装了 canvas
let createCanvas;
try {
  const canvas = require('canvas');
  createCanvas = canvas.createCanvas;
} catch (e) {
  console.log('❌ 未安装 canvas 库');
  console.log('📝 请使用以下方法之一：');
  console.log('');
  console.log('方法 1：安装 canvas 库');
  console.log('  npm install canvas');
  console.log('  然后重新运行此脚本');
  console.log('');
  console.log('方法 2：使用 HTML 生成器（推荐）');
  console.log('  在浏览器中打开：extension/icons/generate-icons.html');
  console.log('  点击"一键下载所有图标"按钮');
  console.log('');
  process.exit(1);
}

function createIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  
  // 背景
  ctx.fillStyle = '#667eea';
  ctx.fillRect(0, 0, size, size);
  
  // 书签形状
  ctx.fillStyle = 'white';
  const margin = size / 8;
  ctx.beginPath();
  ctx.moveTo(margin, margin);
  ctx.lineTo(size - margin, margin);
  ctx.lineTo(size - margin, size - margin * 2);
  ctx.lineTo(size / 2, size - margin * 3);
  ctx.lineTo(margin, size - margin * 2);
  ctx.closePath();
  ctx.fill();
  
  return canvas;
}

// 生成图标
const iconDir = path.join(__dirname, 'extension', 'icons');
const sizes = [16, 48, 128];

console.log('🎨 开始生成图标...\n');

sizes.forEach(size => {
  const canvas = createIcon(size);
  const buffer = canvas.toBuffer('image/png');
  const filePath = path.join(iconDir, `icon${size}.png`);
  fs.writeFileSync(filePath, buffer);
  console.log(`✅ 已创建 icon${size}.png (${size}x${size})`);
});

console.log('\n🎉 所有图标已生成完成！');
console.log('现在可以安装 Chrome 插件了。');

