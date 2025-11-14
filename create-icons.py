#!/usr/bin/env python3
"""
快速生成简单的占位图标
"""
import os
from pathlib import Path

try:
    from PIL import Image, ImageDraw
except ImportError:
    print("需要安装 Pillow 库：pip3 install Pillow")
    exit(1)

def create_icon(size, output_path):
    """创建简单的书签图标"""
    # 创建图像
    img = Image.new('RGB', (size, size), color='#667eea')
    draw = ImageDraw.Draw(img)
    
    # 绘制简单的书签形状
    margin = size // 8
    points = [
        (margin, margin),
        (size - margin, margin),
        (size - margin, size - margin * 2),
        (size // 2, size - margin * 3),
        (margin, size - margin * 2)
    ]
    draw.polygon(points, fill='white')
    
    # 保存
    img.save(output_path, 'PNG')
    print(f"✓ 已创建 {output_path} ({size}x{size})")

# 创建图标目录
icon_dir = Path(__file__).parent / 'extension' / 'icons'
icon_dir.mkdir(parents=True, exist_ok=True)

# 生成三个尺寸的图标
sizes = [16, 48, 128]
for size in sizes:
    output_path = icon_dir / f'icon{size}.png'
    create_icon(size, output_path)

print("\n✅ 所有图标已生成！现在可以安装插件了。")

