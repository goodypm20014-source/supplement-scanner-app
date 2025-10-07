#!/usr/bin/env python3
import re

# Read the file
with open('src/screens/FeedScreen.tsx', 'r') as f:
    content = f.read()

# Fix nested hapticsEnabled checks - remove duplicates
content = re.sub(
    r'if \(hapticsEnabled\) \{\s+if \(hapticsEnabled\) \{\s+\n\s+(Haptics\.[^\)]+\);)\s+\n\s+\}\s+\n\s+\}',
    r'if (hapticsEnabled) {\n        \1\n      }',
    content
)

# Also fix the pattern with extra newlines
content = re.sub(
    r'if \(hapticsEnabled\) \{\s+if \(hapticsEnabled\) \{\s+(Haptics\.[^\)]+\);)\s+\}',
    r'if (hapticsEnabled) {\n        \1\n      }',
    content
)

# Write back
with open('src/screens/FeedScreen.tsx', 'w') as f:
    f.write(content)

print("✅ Fixed nested hapticsEnabled checks")
