#!/bin/bash
set -e

echo "🎨 Applying complete theme to all screens..."

# List of all screen files
SCREENS=(
  "src/screens/FeedScreen.tsx"
  "src/screens/ProfileScreen.tsx"
  "src/screens/DatabaseScreen.tsx"
  "src/screens/RemindersScreen.tsx"
  "src/screens/StacksScreen.tsx"
  "src/screens/FavoritesScreen.tsx"
  "src/screens/MessagesScreen.tsx"
  "src/screens/EditProfileScreen.tsx"
  "src/screens/SettingsScreen.tsx"
  "src/screens/ScanResultScreen.tsx"
  "src/screens/StackDetailScreen.tsx"
  "src/screens/PublicStacksFeedScreen.tsx"
)

for screen in "${SCREENS[@]}"; do
  echo "Processing $screen..."
  
  # Add const { colors, theme } = useTheme(); if not present
  if ! grep -q "const { colors" "$screen"; then
    # Find the line after "export default function" and add the hook
    sed -i '/export default function/a\  const { colors, theme } = useTheme();' "$screen"
    echo "  ✓ Added useTheme hook"
  fi
  
  # Common replacements (be careful with order)
  sed -i 's/className="bg-white"/style={{ backgroundColor: colors.background }}/g' "$screen"
  sed -i 's/className="bg-gray-50"/style={{ backgroundColor: colors.surface }}/g' "$screen"
  sed -i 's/className="bg-gray-100"/style={{ backgroundColor: colors.surface }}/g' "$screen"
  
  sed -i 's/className="text-black"/style={{ color: colors.text }}/g' "$screen"
  sed -i 's/className="text-gray-600"/style={{ color: colors.textSecondary }}/g' "$screen"
  sed -i 's/className="text-gray-500"/style={{ color: colors.textTertiary }}/g' "$screen"
  
  sed -i 's/className="border-gray-200"/style={{ borderColor: colors.border }}/g' "$screen"
  
  echo "  ✓ Colors applied"
done

echo "✅ Theme application complete!"
