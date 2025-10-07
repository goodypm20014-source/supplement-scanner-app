#!/usr/bin/env python3
import re

# Read the file
with open('src/screens/FeedScreen.tsx', 'r') as f:
    lines = f.readlines()

modified_lines = []
for i, line in enumerate(lines):
    modified_line = line
    
    # Replace bg-white with backgroundColor: colors.background (but not in modals that need white)
    # For main content areas and posts
    if 'className="border-b border-gray-200 bg-white"' in line:
        modified_line = modified_line.replace(
            'className="border-b border-gray-200 bg-white"',
            'style={{ borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.background }}'
        )
    
    # Replace text-gray-400 with color: colors.textTertiary
    if 'className="text-gray-400' in line and 'Ionicons' not in line:
        if '<Text className="text-gray-400 text-lg mt-4 text-center">' in line:
            modified_line = modified_line.replace(
                '<Text className="text-gray-400 text-lg mt-4 text-center">',
                '<Text className="text-lg mt-4 text-center" style={{ color: colors.textTertiary }}>'
            )
        elif '<Text className="text-gray-400 mt-4">' in line:
            modified_line = modified_line.replace(
                '<Text className="text-gray-400 mt-4">',
                '<Text className="mt-4" style={{ color: colors.textTertiary }}>'
            )
        elif '<Text className="text-gray-400 text-sm mt-2">' in line:
            modified_line = modified_line.replace(
                '<Text className="text-gray-400 text-sm mt-2">',
                '<Text className="text-sm mt-2" style={{ color: colors.textTertiary }}>'
            )
        elif '<Text className="text-xs text-gray-400 mt-1">' in line:
            modified_line = modified_line.replace(
                '<Text className="text-xs text-gray-400 mt-1">',
                '<Text className="text-xs mt-1" style={{ color: colors.textTertiary }}>'
            )
    
    # Replace text-gray-500 with color: colors.textSecondary
    if 'text-gray-500' in line and '<Text' in line:
        modified_line = re.sub(
            r'<Text className="([^"]*?)text-gray-500([^"]*?)"',
            r'<Text className="\1\2" style={{ color: colors.textSecondary }}',
            modified_line
        )
    
    # Replace text-gray-600 with color: colors.textSecondary
    if 'text-gray-600' in line and '<Text' in line:
        modified_line = re.sub(
            r'<Text className="([^"]*?)text-gray-600([^"]*?)"',
            r'<Text className="\1\2" style={{ color: colors.textSecondary }}',
            modified_line
        )
    
    # Replace text-gray-700 with color: colors.textSecondary
    if 'text-gray-700' in line and '<Text' in line:
        modified_line = re.sub(
            r'<Text className="([^"]*?)text-gray-700([^"]*?)"',
            r'<Text className="\1\2" style={{ color: colors.textSecondary }}',
            modified_line
        )
    
    # Replace border-gray-200 with borderColor: colors.border
    if 'border-b border-gray-200' in line and 'style={{' not in line:
        if '<View className="px-' in line and 'border-b border-gray-200' in line:
            # Extract existing className content
            match = re.search(r'className="([^"]*border-b border-gray-200[^"]*)"', line)
            if match:
                old_classes = match.group(1)
                new_classes = old_classes.replace('border-b border-gray-200', '').strip()
                if new_classes:
                    modified_line = modified_line.replace(
                        f'className="{old_classes}"',
                        f'className="{new_classes}" style={{ borderBottomWidth: 1, borderBottomColor: colors.border }}'
                    )
                else:
                    modified_line = modified_line.replace(
                        f'className="{old_classes}"',
                        'style={{ borderBottomWidth: 1, borderBottomColor: colors.border }}'
                    )
    
    # Replace border-t border-gray-100
    if 'border-t border-gray-100' in line:
        match = re.search(r'className="([^"]*border-t border-gray-100[^"]*)"', line)
        if match:
            old_classes = match.group(1)
            new_classes = old_classes.replace('border-t border-gray-100', '').strip()
            if new_classes:
                modified_line = modified_line.replace(
                    f'className="{old_classes}"',
                    f'className="{new_classes}" style={{ borderTopWidth: 1, borderTopColor: colors.border }}'
                )
            else:
                modified_line = modified_line.replace(
                    f'className="{old_classes}"',
                    'style={{ borderTopWidth: 1, borderTopColor: colors.border }}'
                )
    
    # Replace bg-gray-100 inputs with backgroundColor: colors.input
    if 'bg-gray-100' in line and ('TextInput' in lines[max(0, i-2):i+3] or 'className="flex-1 bg-gray-100' in line):
        if 'className="bg-gray-100 rounded-lg px-4 py-3 text-base"' in line:
            modified_line = modified_line.replace(
                'className="bg-gray-100 rounded-lg px-4 py-3 text-base"',
                'className="rounded-lg px-4 py-3 text-base" style={{ backgroundColor: colors.inputBackground }}'
            )
        elif 'className="flex-1 bg-gray-100 rounded-full px-4 py-3 mr-2 max-h-24"' in line:
            modified_line = modified_line.replace(
                'className="flex-1 bg-gray-100 rounded-full px-4 py-3 mr-2 max-h-24"',
                'className="flex-1 rounded-full px-4 py-3 mr-2 max-h-24" style={{ backgroundColor: colors.inputBackground }}'
            )
    
    modified_lines.append(modified_line)

# Write back
with open('src/screens/FeedScreen.tsx', 'w') as f:
    f.writelines(modified_lines)

print("✅ Applied additional theme colors to className-based styles")
