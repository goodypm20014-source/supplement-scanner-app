#!/usr/bin/env python3
import re

# Read the file
with open('src/screens/FeedScreen.tsx', 'r') as f:
    content = f.read()

# 1. Replace icon colors #666 with {colors.textSecondary}
content = content.replace('color="#666"', 'color={colors.textSecondary}')

# 2. Replace icon colors #6b7280 with {colors.textSecondary}
content = content.replace('color="#6b7280"', 'color={colors.textSecondary}')

# 3. Replace hardcoded black colors for text (but not for intentional semantic colors)
# Be careful with chatbubble-ellipses-outline which should stay as text color
content = re.sub(r'<Ionicons name="chatbubble-ellipses-outline" size={29} color="#000"', 
                 '<Ionicons name="chatbubble-ellipses-outline" size={29} color={colors.text}', content)
content = re.sub(r'<Ionicons name="arrow-back" size={28} color="#000"',
                 '<Ionicons name="arrow-back" size={28} color={colors.text}', content)

# 4. Replace gray text colors
content = content.replace('color="#4b5563"', 'color={colors.textSecondary}')
content = content.replace('color="#75859"', 'color={colors.textSecondary}')

# 5. Wrap Haptics calls with hapticsEnabled checks
# Find all standalone Haptics calls and wrap them
haptic_patterns = [
    (r'(\s+)(Haptics\.impactAsync\(Haptics\.ImpactFeedbackStyle\.Light\);)',
     r'\1if (hapticsEnabled) {\n\1  \2\n\1}'),
    (r'(\s+)(Haptics\.impactAsync\(Haptics\.ImpactFeedbackStyle\.Medium\);)',
     r'\1if (hapticsEnabled) {\n\1  \2\n\1}'),
    (r'(\s+)(Haptics\.impactAsync\(Haptics\.ImpactFeedbackStyle\.Heavy\);)',
     r'\1if (hapticsEnabled) {\n\1  \2\n\1}'),
    (r'(\s+)(Haptics\.notificationAsync\(Haptics\.NotificationFeedbackType\.Success\);)',
     r'\1if (hapticsEnabled) {\n\1  \2\n\1}'),
    (r'(\s+)(Haptics\.notificationAsync\(Haptics\.NotificationFeedbackType\.Warning\);)',
     r'\1if (hapticsEnabled) {\n\1  \2\n\1}'),
]

for pattern, replacement in haptic_patterns:
    content = re.sub(pattern, replacement, content)

# Write the file back
with open('src/screens/FeedScreen.tsx', 'w') as f:
    f.write(content)

print("✅ Theme colors applied to FeedScreen.tsx")
print("✅ Haptics wrapped with hapticsEnabled checks")
