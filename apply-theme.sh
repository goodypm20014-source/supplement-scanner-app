#!/bin/bash
# This script helps apply theme colors systematically

SCREENS=(
  "src/screens/ProfileScreen.tsx"
  "src/screens/DatabaseScreen.tsx"
  "src/screens/RemindersScreen.tsx"
  "src/screens/StacksScreen.tsx"
  "src/screens/FavoritesScreen.tsx"
  "src/screens/MessagesScreen.tsx"
  "src/screens/EditProfileScreen.tsx"
  "src/screens/SettingsScreen.tsx"
)

for screen in "${SCREENS[@]}"; do
  echo "Processing $screen..."
  
  # Add import if not exists
  if ! grep -q "useTheme" "$screen"; then
    sed -i '1 a import { useTheme } from "../utils/ThemeContext";' "$screen"
  fi
  
  echo "  ✓ Import added"
done

echo "Done!"
