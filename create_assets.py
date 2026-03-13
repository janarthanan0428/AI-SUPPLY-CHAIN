#!/usr/bin/env python3
"""
Script to create placeholder images for the AI Supply Chain project
Run this script to generate placeholder images if real ones aren't available
"""

import os
from PIL import Image, ImageDraw, ImageFont
import colorsys

def create_logo():
    """Create a placeholder logo"""
    # Create images directory if it doesn't exist
    os.makedirs('static/assets/images', exist_ok=True)
    os.makedirs('static/assets/images/icons', exist_ok=True)
    
    # Create main logo (256x256)
    img = Image.new('RGB', (256, 256), color='#2c3e50')
    draw = ImageDraw.Draw(img)
    
    # Draw AI robot icon
    # Body
    draw.ellipse([64, 64, 192, 192], fill='#3498db', outline='#2980b9', width=4)
    # Head
    draw.ellipse([96, 32, 160, 96], fill='#3498db', outline='#2980b9', width=4)
    # Eyes
    draw.ellipse([112, 48, 120, 56], fill='white')
    draw.ellipse([136, 48, 144, 56], fill='white')
    # Antenna
    draw.line([128, 32, 128, 16], fill='#e74c3c', width=4)
    draw.ellipse([124, 12, 132, 20], fill='#e74c3c')
    
    # Add text
    try:
        font = ImageFont.truetype("arial.ttf", 20)
    except:
        font = ImageFont.load_default()
    
    draw.text((128, 200), "AI SCM", fill='white', font=font, anchor='mm')
    draw.text((128, 230), "Supply Chain", fill='#bdc3c7', font=font, anchor='mm')
    
    img.save('static/assets/images/logo.png')
    print("✅ Created: static/assets/images/logo.png")

def create_supply_chain_image():
    """Create a placeholder supply chain diagram"""
    img = Image.new('RGB', (800, 400), color='white')
    draw = ImageDraw.Draw(img)
    
    # Draw supply chain flow
    colors = ['#e74c3c', '#f39c12', '#3498db', '#2ecc71', '#9b59b6']
    stages = ['Suppliers', 'Manufacturer', 'Distribution', 'Retailer', 'Customers']
    
    for i, (stage, color) in enumerate(zip(stages, colors)):
        x = 80 + i * 160
        y = 200
        
        # Draw node
        draw.ellipse([x-40, y-40, x+40, y+40], fill=color, outline='white', width=3)
        
        # Draw stage text
        try:
            font = ImageFont.truetype("arial.ttf", 16)
        except:
            font = ImageFont.load_default()
        
        draw.text((x, y), stage[:3], fill='white', font=font, anchor='mm')
        
        # Draw full label
        draw.text((x, y+60), stage, fill='#2c3e50', font=font, anchor='mm')
        
        # Draw arrows between nodes
        if i < len(stages) - 1:
            draw.line([x+40, y, x+120, y], fill='#95a5a6', width=3)
            # Arrow head
            draw.polygon([(x+110, y-8), (x+130, y), (x+110, y+8)], fill='#95a5a6')
    
    # Add title
    try:
        title_font = ImageFont.truetype("arial.ttf", 24)
    except:
        title_font = ImageFont.load_default()
    
    draw.text((400, 50), "AI-Powered Supply Chain Flow", fill='#2c3e50', font=title_font, anchor='mm')
    
    # Add AI brain icon
    draw.ellipse([700, 50, 750, 100], fill='#3498db', outline='#2980b9', width=3)
    draw.text((725, 75), "AI", fill='white', font=title_font, anchor='mm')
    
    img.save('static/assets/images/supply-chain.png')
    print("✅ Created: static/assets/images/supply-chain.png")

def create_icons():
    """Create placeholder icons"""
    icons = [
        ('dashboard', '📊'),
        ('forecast', '📈'),
        ('inventory', '📦'),
        ('suppliers', '🏭'),
        ('distribution', '🚚'),
        ('alerts', '⚠️'),
        ('reports', '📄'),
        ('settings', '⚙️'),
        ('user', '👤'),
        ('logout', '🚪'),
        ('search', '🔍'),
        ('notification', '🔔'),
        ('refresh', '🔄'),
        ('download', '⬇️'),
        ('upload', '⬆️'),
        ('edit', '✏️'),
        ('delete', '🗑️'),
        ('add', '➕'),
        ('check', '✅'),
        ('warning', '⚠️'),
        ('error', '❌'),
        ('info', 'ℹ️'),
        ('question', '❓'),
        ('calendar', '📅'),
        ('clock', '⏰'),
        ('money', '💰'),
        ('graph', '📊'),
        ('robot', '🤖'),
        ('ai', '🧠'),
        ('chain', '🔗')
    ]
    
    for icon_name, emoji in icons:
        img = Image.new('RGBA', (64, 64), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        try:
            font = ImageFont.truetype("arial.ttf", 32)
        except:
            # Try to use a font that supports emojis
            try:
                font = ImageFont.truetype("seguiemj.ttf", 32)
            except:
                font = ImageFont.load_default()
        
        draw.text((32, 32), emoji, fill='#2c3e50', font=font, anchor='mm')
        img.save(f'static/assets/images/icons/{icon_name}.png')
    
    print(f"✅ Created {len(icons)} icons in static/assets/images/icons/")

def create_favicon():
    """Create a simple favicon"""
    img = Image.new('RGB', (32, 32), color='#3498db')
    draw = ImageDraw.Draw(img)
    draw.ellipse([8, 8, 24, 24], fill='#2c3e50')
    draw.text((16, 16), "AI", fill='white', anchor='mm')
    img.save('static/assets/images/favicon.ico')
    print("✅ Created: static/assets/images/favicon.ico")

def create_font_placeholder():
    """Create placeholder font files or use web fonts"""
    # Create a readme file explaining font usage
    with open('static/assets/fonts/README.md', 'w') as f:
        f.write("""# Font Assets
        
This project uses Google Fonts via CDN:
- Primary font: 'Poppins' for headings
- Secondary font: 'Roboto' for body text

To use local fonts, download from:
1. Poppins: https://fonts.google.com/specimen/Poppins
2. Roboto: https://fonts.google.com/specimen/Roboto

Place the font files (.ttf or .woff) in this directory.
""")
    
    # Create a CSS file for local fonts (if needed)
    with open('static/assets/fonts/fonts.css', 'w') as f:
        f.write("""/* Local font fallbacks */
@font-face {
    font-family: 'Poppins';
    src: url('Poppins-Regular.ttf') format('truetype');
    font-weight: normal;
    font-style: normal;
}

@font-face {
    font-family: 'Poppins';
    src: url('Poppins-Bold.ttf') format('truetype');
    font-weight: bold;
    font-style: normal;
}

@font-face {
    font-family: 'Roboto';
    src: url('Roboto-Regular.ttf') format('truetype');
    font-weight: normal;
    font-style: normal;
}

@font-face {
    font-family: 'Roboto';
    src: url('Roboto-Bold.ttf') format('truetype');
    font-weight: bold;
    font-style: normal;
}
""")
    
    print("✅ Created font documentation in static/assets/fonts/")

if __name__ == "__main__":
    print("🎨 Creating placeholder assets for AI Supply Chain...")
    create_logo()
    create_supply_chain_image()
    create_icons()
    create_favicon()
    create_font_placeholder()
    print("\n🎉 All placeholder assets created successfully!")
    print("📁 Check the 'static/assets/' directory for generated files.")