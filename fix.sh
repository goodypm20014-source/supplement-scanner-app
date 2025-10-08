
#!/bin/bash

echo "🔧 Applying v1.2.0 fixes..."

1. Fix ThemedText - add import
sed -i '' '3a\

import { useTheme } from "../utils/ThemeContext";

' src/components/ThemedText.tsx

2. Fix ThemedText - add useTheme hook
sed -i '' '18a\

const { colors } = useTheme();

' src/components/ThemedText.tsx

3. Fix ThemedText - add color to style
sed -i '' 's/style,/{ color: colors.text }, \/\/ Auto apply theme color\

style,/' src/components/ThemedText.tsx

4. Fix SafeAreaView in all screens
for file in src/screens/FeedScreen.tsx src/screens/DatabaseScreen.tsx src/screens/ProfileScreen.tsx src/screens/ScanScreen.tsx src/screens/RemindersScreen.tsx; do

sed -i '' 's/edges={\["bottom"\]}/edges={["top", "bottom"]}/g' "$file"

echo "✅ Fixed $file"

done

5. Update version
sed -i '' 's/"version": "1.0.0"/"version": "1.2.0"/' package.json

sed -i '' 's/"version": "1.0.0"/"version": "1.2.0"/' app.json

echo ""

echo "✅ All fixes applied!"

echo ""

echo "📝 Next: Run these commands:"

echo " git add -A"

echo " git commit -m 'v1.2.0 - iPhone SafeArea + Dark Theme fixes'"

echo " git tag v1.2.0"

echo " git push origin main --tags"

