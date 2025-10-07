#!/usr/bin/env python3
"""
Systematically theme FeedScreen.tsx by replacing hardcoded colors with theme colors.
This script is careful to preserve structure and only modify color values.
"""
import re

def main():
    # Read the file
    with open('src/screens/FeedScreen.tsx', 'r') as f:
        content = f.read()
    
    # =======================
    # 1. Simple color replacements for icons
    # =======================
    # Replace #666 (gray icons) with theme color
    content = content.replace('color="#666"', 'color={colors.textSecondary}')
    content = content.replace('color="#6b7280"', 'color={colors.textSecondary}')
    content = content.replace('color="#4b5563"', 'color={colors.textSecondary}')
    
    # Replace hardcoded black for main icons (but preserve semantic colors like red hearts, blue buttons)
    content = content.replace('name="chatbubble-ellipses-outline" size={29} color="#000"',
                               'name="chatbubble-ellipses-outline" size={29} color={colors.text}')
    content = content.replace('name="arrow-back" size={28} color="#000"',
                               'name="arrow-back" size={28} color={colors.text}')
    
    # =======================
    # 2. Wrap Haptics calls with hapticsEnabled check
    # =======================
    # Pattern 1: Light feedback
    content = re.sub(
        r'(\s+)(Haptics\.impactAsync\(Haptics\.ImpactFeedbackStyle\.Light\);)',
        lambda m: f'{m.group(1)}if (hapticsEnabled) {{\n{m.group(1)}  {m.group(2)}\n{m.group(1)}}}',
        content
    )
    
    # Pattern 2: Medium feedback
    content = re.sub(
        r'(\s+)(Haptics\.impactAsync\(Haptics\.ImpactFeedbackStyle\.Medium\);)',
        lambda m: f'{m.group(1)}if (hapticsEnabled) {{\n{m.group(1)}  {m.group(2)}\n{m.group(1)}}}',
        content
    )
    
    # Pattern 3: Heavy feedback
    content = re.sub(
        r'(\s+)(Haptics\.impactAsync\(Haptics\.ImpactFeedbackStyle\.Heavy\);)',
        lambda m: f'{m.group(1)}if (hapticsEnabled) {{\n{m.group(1)}  {m.group(2)}\n{m.group(1)}}}',
        content
    )
    
    # Pattern 4: Success notification
    content = re.sub(
        r'(\s+)(Haptics\.notificationAsync\(Haptics\.NotificationFeedbackType\.Success\);)',
        lambda m: f'{m.group(1)}if (hapticsEnabled) {{\n{m.group(1)}  {m.group(2)}\n{m.group(1)}}}',
        content
    )
    
    # Pattern 5: Warning notification
    content = re.sub(
        r'(\s+)(Haptics\.notificationAsync\(Haptics\.NotificationFeedbackType\.Warning\);)',
        lambda m: f'{m.group(1)}if (hapticsEnabled) {{\n{m.group(1)}  {m.group(2)}\n{m.group(1)}}}',
        content
    )
    
    # Write the file back
    with open('src/screens/FeedScreen.tsx', 'w') as f:
        f.write(content)
    
    print("✅ Theme colors applied to FeedScreen.tsx")
    print("✅ Hap tics wrapped with hapticsEnabled checks")
    print("")
    print("Changes applied:")
    print("  - Icon colors (#666, #6b7280, #4b5563) → colors.textSecondary")
    print("  - Main icon colors (#000) → colors.text")
    print("  - All Haptics calls wrapped with hapticsEnabled check")

if __name__ == '__main__':
    main()
