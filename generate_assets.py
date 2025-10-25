#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
网站资源生成器
生成网站所需的所有图标和图片资源
"""

import os
import sys
from PIL import Image, ImageDraw, ImageFont
import math
import random
from datetime import datetime

class AssetGenerator:
    def __init__(self):
        self.output_dir = "assets"
        self.icons_dir = os.path.join(self.output_dir, "icons")
        self.images_dir = os.path.join(self.output_dir, "images")
        
        # 创建目录
        os.makedirs(self.icons_dir, exist_ok=True)
        os.makedirs(self.images_dir, exist_ok=True)
        
        # 颜色方案
        self.colors = {
            'primary': '#667eea',
            'secondary': '#764ba2',
            'success': '#48bb78',
            'warning': '#ed8936',
            'error': '#e53e3e',
            'info': '#4299e1',
            'light': '#f7fafc',
            'dark': '#2d3748',
            'white': '#ffffff',
            'gray': '#718096'
        }
        
        # 图标尺寸
        self.icon_sizes = [16, 24, 32, 48, 64, 128, 256]
        
    def hex_to_rgb(self, hex_color):
        """将十六进制颜色转换为RGB"""
        hex_color = hex_color.lstrip('#')
        return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))
    
    def create_gradient_background(self, width, height, color1, color2, direction='diagonal'):
        """创建渐变背景"""
        image = Image.new('RGB', (width, height))
        draw = ImageDraw.Draw(image)
        
        if direction == 'diagonal':
            for y in range(height):
                for x in range(width):
                    ratio = (x + y) / (width + height)
                    r = int(color1[0] * (1 - ratio) + color2[0] * ratio)
                    g = int(color1[1] * (1 - ratio) + color2[1] * ratio)
                    b = int(color1[2] * (1 - ratio) + color2[2] * ratio)
                    draw.point((x, y), (r, g, b))
        elif direction == 'vertical':
            for y in range(height):
                ratio = y / height
                r = int(color1[0] * (1 - ratio) + color2[0] * ratio)
                g = int(color1[1] * (1 - ratio) + color2[1] * ratio)
                b = int(color1[2] * (1 - ratio) + color2[2] * ratio)
                draw.rectangle([0, y, width, y+1], (r, g, b))
        
        return image
    
    def create_logo(self):
        """创建网站Logo"""
        size = 256
        image = self.create_gradient_background(
            size, size, 
            self.hex_to_rgb(self.colors['primary']), 
            self.hex_to_rgb(self.colors['secondary'])
        )
        draw = ImageDraw.Draw(image)
        
        # 绘制盾牌形状
        center_x, center_y = size // 2, size // 2
        shield_size = size // 3
        
        # 盾牌路径
        shield_points = [
            (center_x, center_y - shield_size),
            (center_x + shield_size * 0.8, center_y - shield_size * 0.3),
            (center_x + shield_size * 0.8, center_y + shield_size * 0.3),
            (center_x, center_y + shield_size),
            (center_x - shield_size * 0.8, center_y + shield_size * 0.3),
            (center_x - shield_size * 0.8, center_y - shield_size * 0.3)
        ]
        
        # 绘制盾牌
        draw.polygon(shield_points, fill=self.colors['white'])
        
        # 绘制文件图标
        file_size = shield_size // 3
        file_x = center_x - file_size // 2
        file_y = center_y - file_size // 2
        
        # 文件主体
        draw.rectangle([file_x, file_y, file_x + file_size, file_y + file_size * 1.2], 
                      fill=self.colors['primary'])
        
        # 文件折叠角
        fold_size = file_size // 4
        draw.polygon([
            (file_x + file_size - fold_size, file_y),
            (file_x + file_size, file_y + fold_size),
            (file_x + file_size - fold_size, file_y + fold_size)
        ], fill=self.colors['secondary'])
        
        # 保存不同尺寸
        for icon_size in self.icon_sizes:
            resized = image.resize((icon_size, icon_size), Image.Resampling.LANCZOS)
            resized.save(os.path.join(self.icons_dir, f'logo_{icon_size}.png'))
        
        # 保存favicon
        favicon = image.resize((32, 32), Image.Resampling.LANCZOS)
        favicon.save(os.path.join(self.icons_dir, 'favicon.ico'))
        
        print("✓ Logo已生成")
    
    def create_icon(self, name, symbol, size=64, bg_color=None, fg_color=None):
        """创建通用图标"""
        if bg_color is None:
            bg_color = self.colors['primary']
        if fg_color is None:
            fg_color = self.colors['white']
        
        # 创建圆形背景
        image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        
        # 绘制圆形背景
        margin = size // 8
        draw.ellipse([margin, margin, size - margin, size - margin], 
                    fill=self.hex_to_rgb(bg_color))
        
        # 绘制符号
        try:
            # 尝试使用系统字体
            font_size = size // 2
            font = ImageFont.truetype("arial.ttf", font_size)
        except:
            # 使用默认字体
            font = ImageFont.load_default()
        
        # 获取文本尺寸
        bbox = draw.textbbox((0, 0), symbol, font=font)
        text_width = bbox[2] - bbox[0]
        text_height = bbox[3] - bbox[1]
        
        # 居中绘制文本
        text_x = (size - text_width) // 2
        text_y = (size - text_height) // 2 - 2
        
        draw.text((text_x, text_y), symbol, fill=self.hex_to_rgb(fg_color), font=font)
        
        # 保存图标
        image.save(os.path.join(self.icons_dir, f'{name}.png'))
        return image
    
    def create_upload_icon(self):
        """创建上传图标"""
        size = 64
        image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image)
        
        # 绘制云朵形状
        cloud_points = [
            (size * 0.2, size * 0.5),
            (size * 0.1, size * 0.4),
            (size * 0.2, size * 0.3),
            (size * 0.4, size * 0.2),
            (size * 0.6, size * 0.2),
            (size * 0.8, size * 0.3),
            (size * 0.9, size * 0.5),
            (size * 0.8, size * 0.7),
            (size * 0.6, size * 0.8),
            (size * 0.4, size * 0.8),
            (size * 0.2, size * 0.7)
        ]
        
        # 绘制云朵
        draw.polygon(cloud_points, fill=self.hex_to_rgb(self.colors['info']))
        
        # 绘制箭头
        arrow_size = size // 4
        arrow_x = size // 2
        arrow_y = size // 2
        
        arrow_points = [
            (arrow_x, arrow_y - arrow_size),
            (arrow_x - arrow_size // 2, arrow_y),
            (arrow_x + arrow_size // 2, arrow_y)
        ]
        
        draw.polygon(arrow_points, fill=self.hex_to_rgb(self.colors['white']))
        
        image.save(os.path.join(self.icons_dir, 'upload.png'))
        print("✓ 上传图标已生成")
    
    def create_file_type_icons(self):
        """创建文件类型图标"""
        icons = {
            'archive': ('📦', self.colors['warning']),
            'video': ('🎬', self.colors['error']),
            'process': ('⚙️', self.colors['success']),
            'clear': ('🗑️', self.colors['error']),
            'download': ('⬇️', self.colors['info']),
            'new': ('➕', self.colors['success']),
            'shield': ('🛡️', self.colors['primary']),
            'speed': ('⚡', self.colors['warning']),
            'format': ('📄', self.colors['info'])
        }
        
        for name, (symbol, color) in icons.items():
            self.create_icon(name, symbol, 64, color)
        
        print("✓ 文件类型图标已生成")
    
    def create_background_patterns(self):
        """创建背景图案"""
        # 创建几何图案背景
        size = 400
        image = Image.new('RGB', (size, size), self.hex_to_rgb(self.colors['light']))
        draw = ImageDraw.Draw(image)
        
        # 绘制几何图案
        for i in range(0, size, 40):
            for j in range(0, size, 40):
                if (i + j) % 80 == 0:
                    draw.ellipse([i, j, i + 20, j + 20], 
                               fill=self.hex_to_rgb(self.colors['primary']) + (50,))
        
        image.save(os.path.join(self.images_dir, 'pattern.png'))
        print("✓ 背景图案已生成")
    
    def create_hero_image(self):
        """创建英雄区域背景图"""
        width, height = 1200, 600
        image = self.create_gradient_background(
            width, height,
            self.hex_to_rgb(self.colors['primary']),
            self.hex_to_rgb(self.colors['secondary'])
        )
        
        draw = ImageDraw.Draw(image)
        
        # 添加装饰性元素
        for i in range(20):
            x = random.randint(0, width)
            y = random.randint(0, height)
            size = random.randint(10, 30)
            alpha = random.randint(30, 80)
            
            color = self.hex_to_rgb(self.colors['white']) + (alpha,)
            draw.ellipse([x, y, x + size, y + size], fill=color)
        
        image.save(os.path.join(self.images_dir, 'hero-bg.png'))
        print("✓ 英雄背景图已生成")
    
    def create_feature_icons(self):
        """创建功能特性图标"""
        features = {
            'security': {
                'symbol': '🔒',
                'color': self.colors['success'],
                'description': '安全加密'
            },
            'speed': {
                'symbol': '⚡',
                'color': self.colors['warning'],
                'description': '快速处理'
            },
            'compatibility': {
                'symbol': '🔧',
                'color': self.colors['info'],
                'description': '广泛兼容'
            },
            'privacy': {
                'symbol': '👤',
                'color': self.colors['primary'],
                'description': '隐私保护'
            }
        }
        
        for name, config in features.items():
            self.create_icon(name, config['symbol'], 128, config['color'])
        
        print("✓ 功能图标已生成")
    
    def create_status_indicators(self):
        """创建状态指示器"""
        statuses = {
            'success': ('✓', self.colors['success']),
            'error': ('✗', self.colors['error']),
            'warning': ('⚠', self.colors['warning']),
            'info': ('ℹ', self.colors['info']),
            'loading': ('⟳', self.colors['primary'])
        }
        
        for name, (symbol, color) in statuses.items():
            self.create_icon(name, symbol, 32, color)
        
        print("✓ 状态指示器已生成")
    
    def create_ui_elements(self):
        """创建UI元素"""
        # 创建按钮样式预览
        button_width, button_height = 200, 60
        image = Image.new('RGB', (button_width, button_height), self.hex_to_rgb(self.colors['primary']))
        draw = ImageDraw.Draw(image)
        
        # 添加圆角效果（简单实现）
        draw.rectangle([5, 5, button_width - 5, button_height - 5], 
                      fill=self.hex_to_rgb(self.colors['primary']))
        
        image.save(os.path.join(self.images_dir, 'button-preview.png'))
        print("✓ UI元素已生成")
    
    def create_loading_animation_frames(self):
        """创建加载动画帧"""
        size = 64
        frames = []
        
        for frame in range(8):
            image = Image.new('RGBA', (size, size), (0, 0, 0, 0))
            draw = ImageDraw.Draw(image)
            
            # 绘制旋转的圆环
            angle = frame * 45
            for i in range(8):
                x = size // 2 + math.cos(math.radians(angle + i * 45)) * 20
                y = size // 2 + math.sin(math.radians(angle + i * 45)) * 20
                
                alpha = 255 - i * 30
                color = self.hex_to_rgb(self.colors['primary']) + (alpha,)
                draw.ellipse([x - 3, y - 3, x + 3, y + 3], fill=color)
            
            frames.append(image)
        
        # 保存第一帧作为静态图标
        frames[0].save(os.path.join(self.icons_dir, 'loading.png'))
        print("✓ 加载动画已生成")
    
    def create_social_icons(self):
        """创建社交媒体图标"""
        social_icons = {
            'github': ('🐙', self.colors['dark']),
            'twitter': ('🐦', self.colors['info']),
            'facebook': ('📘', self.colors['primary']),
            'linkedin': ('💼', self.colors['info']),
            'email': ('📧', self.colors['warning'])
        }
        
        for name, (symbol, color) in social_icons.items():
            self.create_icon(name, symbol, 48, color)
        
        print("✓ 社交媒体图标已生成")
    
    def create_file_format_icons(self):
        """创建文件格式图标"""
        formats = {
            'zip': ('📦', self.colors['warning']),
            'rar': ('🗜️', self.colors['error']),
            '7z': ('📁', self.colors['info']),
            'mp4': ('🎥', self.colors['error']),
            'avi': ('🎬', self.colors['primary']),
            'mkv': ('🎞️', self.colors['secondary']),
            'jpg': ('🖼️', self.colors['success']),
            'png': ('🖼️', self.colors['info']),
            'gif': ('🎞️', self.colors['warning'])
        }
        
        for name, (symbol, color) in formats.items():
            self.create_icon(name, symbol, 32, color)
        
        print("✓ 文件格式图标已生成")
    
    def create_app_screenshots(self):
        """创建应用截图预览"""
        # 创建主界面预览
        width, height = 800, 600
        image = Image.new('RGB', (width, height), self.hex_to_rgb(self.colors['light']))
        draw = ImageDraw.Draw(image)
        
        # 绘制界面框架
        draw.rectangle([50, 50, width - 50, height - 50], 
                      fill=self.hex_to_rgb(self.colors['white']),
                      outline=self.hex_to_rgb(self.colors['gray']))
        
        # 绘制标题栏
        draw.rectangle([50, 50, width - 50, 100], 
                      fill=self.hex_to_rgb(self.colors['primary']))
        
        # 绘制内容区域
        draw.rectangle([70, 120, width - 70, height - 70], 
                      fill=self.hex_to_rgb(self.colors['light']),
                      outline=self.hex_to_rgb(self.colors['gray']))
        
        image.save(os.path.join(self.images_dir, 'app-preview.png'))
        print("✓ 应用截图已生成")
    
    def create_all_assets(self):
        """生成所有资源"""
        print("开始生成网站资源...")
        print("=" * 50)
        
        try:
            self.create_logo()
            self.create_upload_icon()
            self.create_file_type_icons()
            self.create_background_patterns()
            self.create_hero_image()
            self.create_feature_icons()
            self.create_status_indicators()
            self.create_ui_elements()
            self.create_loading_animation_frames()
            self.create_social_icons()
            self.create_file_format_icons()
            self.create_app_screenshots()
            
            print("=" * 50)
            print("✓ 所有资源生成完成！")
            print(f"资源保存在: {self.output_dir}")
            
        except Exception as e:
            print(f"❌ 生成资源时出错: {e}")
            return False
        
        return True
    
    def create_readme(self):
        """创建资源说明文档"""
        readme_content = f"""# 网站资源文件

本目录包含文件伪装大师网站的所有图标和图片资源。

## 生成时间
{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}

## 目录结构
```
assets/
├── icons/          # 图标文件
│   ├── logo_*.png  # 不同尺寸的Logo
│   ├── favicon.ico # 网站图标
│   └── *.png       # 各种功能图标
└── images/         # 图片文件
    ├── pattern.png # 背景图案
    ├── hero-bg.png # 英雄区域背景
    └── *.png       # 其他图片资源
```

## 图标说明
- logo: 网站主Logo
- upload: 上传图标
- archive: 压缩包图标
- video: 视频图标
- process: 处理图标
- clear: 清空图标
- download: 下载图标
- new: 新建图标
- shield: 安全图标
- speed: 速度图标
- format: 格式图标

## 颜色方案
- 主色调: {self.colors['primary']}
- 辅助色: {self.colors['secondary']}
- 成功色: {self.colors['success']}
- 警告色: {self.colors['warning']}
- 错误色: {self.colors['error']}
- 信息色: {self.colors['info']}

## 使用说明
所有图标和图片都已优化，支持不同尺寸显示。
建议在网页中使用时根据实际需要选择合适的尺寸。
"""
        
        with open(os.path.join(self.output_dir, 'README.md'), 'w', encoding='utf-8') as f:
            f.write(readme_content)
        
        print("✓ 资源说明文档已生成")

def main():
    """主函数"""
    print("文件伪装大师 - 资源生成器")
    print("=" * 50)
    
    # 检查依赖
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        print("❌ 请安装Pillow库: pip install Pillow")
        return False
    
    # 创建生成器
    generator = AssetGenerator()
    
    # 生成所有资源
    success = generator.create_all_assets()
    
    if success:
        # 创建说明文档
        generator.create_readme()
        print("\n🎉 资源生成完成！")
        return True
    else:
        print("\n❌ 资源生成失败！")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
