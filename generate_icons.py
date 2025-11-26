#!/usr/bin/env python3
"""
Generate Chrome extension icons
"""
try:
    from PIL import Image, ImageDraw
    import os
    
    def create_icon(size, filename):
        # Create image with transparent background
        img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # Calculate dimensions
        center = size // 2
        radius = int(size * 0.4)
        line_width = max(2, int(size * 0.08))
        
        # Draw red circle background
        draw.ellipse(
            [center - radius, center - radius, center + radius, center + radius],
            fill=(234, 67, 53, 255),  # Google red
            outline=(255, 255, 255, 255),
            width=line_width
        )
        
        # Draw X
        x_size = int(size * 0.25)
        draw.line(
            [center - x_size, center - x_size, center + x_size, center + x_size],
            fill=(255, 255, 255, 255),
            width=line_width
        )
        draw.line(
            [center + x_size, center - x_size, center - x_size, center + x_size],
            fill=(255, 255, 255, 255),
            width=line_width
        )
        
        # Save
        img.save(filename, 'PNG')
        print(f"Created {filename}")
    
    # Generate all sizes
    sizes = [16, 48, 128]
    for size in sizes:
        create_icon(size, f'icon{size}.png')
    
    print("\nAll icons generated successfully!")
    
except ImportError:
    print("PIL/Pillow not installed. Please install it with: pip install Pillow")
    print("Or use the generate-icons.html file in your browser instead.")
except Exception as e:
    print(f"Error: {e}")
    print("Please use the generate-icons.html file in your browser instead.")

