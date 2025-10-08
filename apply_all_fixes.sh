
#!/bin/bash

set -e

echo "Applying ALL v1.2.0 fixes..."

echo ""

echo "Step 1: Fixing ThemedText.tsx..."

cp src/components/ThemedText.tsx src/components/ThemedText.tsx.backup

perl -i -pe 'BEGIN{undef $/;} s/(import { useAppStore, FontSize } from "\.\.\/state\/appStore";)/$1\nimport { useTheme } from "..\/utils\/ThemeContext";/smg' src/components/ThemedText.tsx

perl -i -pe 'BEGIN{undef $/;} s/(export function ThemedText\(\{ style, \.\.\.props \}: ThemedTextProps\) \{[\s\n]+const fontSize = useAppStore\(\(s\) => s\.settings\.fontSize\);)/$1\n const { colors } = useTheme\(\);/smg' src/components/ThemedText.tsx

perl -i -pe 'BEGIN{undef $/;} s/(return \([\s\n]+

echo "Done: ThemedText.tsx"

echo "Step 2: Fixing SafeAreaView in screens..."

for file in src/screens/FeedScreen.tsx src/screens/DatabaseScreen.tsx src/screens/ProfileScreen.tsx src/screens/ScanScreen.tsx src/screens/RemindersScreen.tsx; do

if [ -f "$file" ]; then

perl -i -pe 's/edges=\{\["bottom"\]\}/edges={["top", "bottom"]}/g' "$file"

echo "Done: $file"

fi

done

echo "Step 3: Updating version to 1.2.0..."

perl -i -pe 's/"version": "1\.0\.0"/"version": "1.2.0"/' package.json

perl -i -pe 's/"version": "1\.0\.0"/"version": "1.2.0"/' app.json

echo "Done: Version updated"

echo ""

echo "ALL FIXES APPLIED!"

echo ""

echo "Files changed:"

git status --short

echo ""

echo "Committing and pushing..."

echo ""

git add -A

git commit -m "v1.2.0 - iPhone SafeArea + Dark Theme fixes"

git tag v1.2.0

git push origin main --tags

echo ""

echo "SUCCESS! v1.2.0 is on GitHub!"

echo ""

