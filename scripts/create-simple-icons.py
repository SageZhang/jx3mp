#!/usr/bin/env python3
"""
创建简单的TabBar图标占位符
使用PIL库生成简单的PNG图标
"""

try:
    from PIL import Image, ImageDraw
    import os
    
    # 创建目录
    icon_dir = os.path.join(os.path.dirname(__file__), '../src/static/tabbar')
    os.makedirs(icon_dir, exist_ok=True)
    
    # 颜色定义
    colors = {
        'inactive': (167, 167, 167, 255),  # #A7A7A7
        'active': (212, 175, 55, 255)       # #D4AF37
    }
    
    def create_icon(name, color, size=81):
        """创建简单的图标"""
        img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        if 'home' in name:
            # 绘制简单的房子图标
            # 屋顶
            draw.polygon([(size//2, size//4), (size//4, size//2), (size*3//4, size//2)], fill=color)
            # 房子主体
            draw.rectangle([size//4, size//2, size*3//4, size*3//4], fill=color)
            
        elif 'team' in name:
            # 绘制简单的团队图标（三个圆）
            r = size // 8
            draw.ellipse([size//2-r, size//3-r, size//2+r, size//3+r], fill=color)
            draw.ellipse([size//3-r, size//2-r, size//3+r, size//2+r], fill=color)
            draw.ellipse([size*2//3-r, size//2-r, size*2//3+r, size//2+r], fill=color)
            
        elif 'profile' in name:
            # 绘制简单的用户图标
            # 头部
            r = size // 6
            draw.ellipse([size//2-r, size//3-r, size//2+r, size//3+r], fill=color)
            # 身体
            draw.ellipse([size//2-r*1.5, size//2, size//2+r*1.5, size*2//3], fill=color)
        
        return img
    
    # 生成所有图标
    icons = [
        ('home.png', 'inactive'),
        ('home-active.png', 'active'),
        ('team.png', 'inactive'),
        ('team-active.png', 'active'),
        ('profile.png', 'inactive'),
        ('profile-active.png', 'active'),
    ]
    
    print('开始生成TabBar图标...\n')
    
    for filename, state in icons:
        color = colors[state]
        img = create_icon(filename, color)
        filepath = os.path.join(icon_dir, filename)
        img.save(filepath, 'PNG')
        print(f'✓ 已创建: {filename}')
    
    print('\n✓ 所有图标已生成！')
    print(f'图标位置: {icon_dir}\n')
    
except ImportError:
    print('错误: 需要安装PIL库')
    print('请运行: pip install Pillow')
    print('\n或者手动创建图标文件，放置在 src/static/tabbar/ 目录下')
