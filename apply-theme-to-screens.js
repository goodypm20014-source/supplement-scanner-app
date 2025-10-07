#!/usr/bin/env node

/**
 * Automated Theme Application Script
 * Applies complete theme colors and font scaling to all screen files
 */

const fs = require('fs');
const path = require('path');

const screensDir = path.join(__dirname, 'src', 'screens');

// Files to process
const screenFiles = [
  'FeedScreen.tsx',
  'ProfileScreen.tsx',
  'DatabaseScreen.tsx',
  'RemindersScreen.tsx',
  'StacksScreen.tsx',
  'FavoritesScreen.tsx',
  'MessagesScreen.tsx',
  'EditProfileScreen.tsx',
  'SettingsScreen.tsx',
  'ScanResultScreen.tsx',
  'StackDetailScreen.tsx',
  'PublicStacksFeedScreen.tsx'
];

// Files that need useTheme hook added
const needsUseTheme = [
  'ScanResultScreen.tsx',
  'StackDetailScreen.tsx',
  'PublicStacksFeedScreen.tsx'
];

// Transformation rules
const transformations = [
  // Background colors
  { from: /className="([^"]*\s)?bg-white(\s[^"]*)?"/, to: 'style={{ backgroundColor: colors.background }}', type: 'background' },
  { from: /className="([^"]*\s)?bg-gray-50(\s[^"]*)?"/, to: 'style={{ backgroundColor: colors.surface }}', type: 'background' },
  { from: /className="([^"]*\s)?bg-gray-100(\s[^"]*)?"/, to: 'style={{ backgroundColor: colors.surface }}', type: 'background' },
  { from: /className="([^"]*\s)?bg-gray-200(\s[^"]*)?"/, to: 'style={{ backgroundColor: colors.surface }}', type: 'background' },
  
  // Text colors
  { from: /className="([^"]*\s)?text-black(\s[^"]*)?"/, to: 'style={{ color: colors.text }}', type: 'text' },
  { from: /className="([^"]*\s)?text-gray-700(\s[^"]*)?"/, to: 'style={{ color: colors.textSecondary }}', type: 'text' },
  { from: /className="([^"]*\s)?text-gray-600(\s[^"]*)?"/, to: 'style={{ color: colors.textSecondary }}', type: 'text' },
  { from: /className="([^"]*\s)?text-gray-500(\s[^"]*)?"/, to: 'style={{ color: colors.textTertiary }}', type: 'text' },
  { from: /className="([^"]*\s)?text-gray-400(\s[^"]*)?"/, to: 'style={{ color: colors.textTertiary }}', type: 'text' },
  
  // Border colors
  { from: /className="([^"]*\s)?border-gray-200(\s[^"]*)?"/, to: 'style={{ borderColor: colors.border }}', type: 'border' },
  { from: /className="([^"]*\s)?border-gray-100(\s[^"]*)?"/, to: 'style={{ borderColor: colors.divider }}', type: 'border' },
];

function addImports(content, filename) {
  // Check if imports already exist
  const hasThemedText = content.includes('ThemedText');
  const hasUseTheme = content.includes('useTheme');
  
  let modified = content;
  
  // Add ThemedText import if not present
  if (!hasThemedText) {
    const importMatch = modified.match(/import.*from.*["']react-native["'];?\n/);
    if (importMatch) {
      const insertPos = importMatch.index + importMatch[0].length;
      modified = modified.slice(0, insertPos) + 
        'import { ThemedText } from "../components/ThemedText";\n' +
        modified.slice(insertPos);
      console.log(`  ✅ Added ThemedText import to ${filename}`);
    }
  }
  
  // Add useTheme import if not present and file needs it
  if (!hasUseTheme && needsUseTheme.includes(filename)) {
    const importMatch = modified.match(/import.*from.*["']@expo\/vector-icons["'];?\n/);
    if (importMatch) {
      const insertPos = importMatch.index + importMatch[0].length;
      modified = modified.slice(0, insertPos) + 
        'import { useTheme } from "../utils/ThemeContext";\n' +
        modified.slice(insertPos);
      console.log(`  ✅ Added useTheme import to ${filename}`);
    }
  }
  
  return modified;
}

function addUseThemeHook(content, filename) {
  if (!needsUseTheme.includes(filename)) {
    return content;
  }
  
  // Check if hook already exists
  if (content.includes('const { colors, theme } = useTheme()')) {
    return content;
  }
  
  // Find function component declaration
  const funcMatch = content.match(/(export default function \w+\(\) \{)\n/);
  if (funcMatch) {
    const insertPos = funcMatch.index + funcMatch[0].length;
    const modified = content.slice(0, insertPos) + 
      '  const { colors, theme } = useTheme();\n' +
      content.slice(insertPos);
    console.log(`  ✅ Added useTheme hook to ${filename}`);
    return modified;
  }
  
  return content;
}

function applyTransformations(content, filename) {
  let modified = content;
  let changeCount = 0;
  
  for (const transform of transformations) {
    const matches = modified.match(new RegExp(transform.from, 'g'));
    if (matches) {
      modified = modified.replace(transform.from, transform.to);
      changeCount += matches.length;
    }
  }
  
  console.log(`  ℹ️  Applied ${changeCount} color replacements`);
  return { content: modified, changeCount };
}

function replaceTextWithThemedText(content) {
  let modified = content;
  let replaceCount = 0;
  
  // Replace <Text> with <ThemedText> (but not in imports or comments)
  // This is a simplified approach - manual review recommended
  const textPattern = /<Text(\s|>)/g;
  const matches = modified.match(textPattern);
  if (matches) {
    // Only replace in JSX, not in comments or imports
    const lines = modified.split('\n');
    const modifiedLines = lines.map(line => {
      if (line.trim().startsWith('//') || line.trim().startsWith('*') || line.includes('import')) {
        return line;
      }
      if (line.includes('<Text')) {
        replaceCount++;
        return line.replace(/<Text/g, '<ThemedText').replace(/<\/Text>/g, '</ThemedText>');
      }
      return line;
    });
    modified = modifiedLines.join('\n');
  }
  
  console.log(`  ℹ️  Replaced ${replaceCount} Text components with ThemedText`);
  return { content: modified, replaceCount };
}

function processFile(filename) {
  const filePath = path.join(screensDir, filename);
  
  console.log(`\n📄 Processing ${filename}...`);
  
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    const originalLength = content.length;
    
    // Step 1: Add imports
    content = addImports(content, filename);
    
    // Step 2: Add useTheme hook if needed
    content = addUseThemeHook(content, filename);
    
    // Step 3: Apply color transformations
    const { content: colorContent, changeCount } = applyTransformations(content, filename);
    content = colorContent;
    
    // Step 4: Replace Text with ThemedText
    const { content: textContent, replaceCount } = replaceTextWithThemedText(content);
    content = textContent;
    
    // Write back to file
    fs.writeFileSync(filePath, content, 'utf8');
    
    console.log(`  ✅ Successfully updated ${filename}`);
    console.log(`     - Color replacements: ${changeCount}`);
    console.log(`     - Text → ThemedText: ${replaceCount}`);
    console.log(`     - Size change: ${content.length - originalLength} bytes`);
    
    return { success: true, colorChanges: changeCount, textChanges: replaceCount };
  } catch (error) {
    console.error(`  ❌ Error processing ${filename}:`, error.message);
    return { success: false, error: error.message };
  }
}

// Main execution
console.log('🎨 Theme Application Script Started\n');
console.log(`Processing ${screenFiles.length} screen files...\n`);

const results = screenFiles.map(processFile);

// Summary
console.log('\n' + '='.repeat(60));
console.log('📊 SUMMARY');
console.log('='.repeat(60));

const successful = results.filter(r => r.success);
const failed = results.filter(r => !r.success);

console.log(`✅ Successfully processed: ${successful.length}/${screenFiles.length} files`);

const totalColorChanges = successful.reduce((sum, r) => sum + (r.colorChanges || 0), 0);
const totalTextChanges = successful.reduce((sum, r) => sum + (r.textChanges || 0), 0);

console.log(`🎨 Total color replacements: ${totalColorChanges}`);
console.log(`📝 Total Text → ThemedText: ${totalTextChanges}`);

if (failed.length > 0) {
  console.log(`\n❌ Failed files (${failed.length}):`);
  failed.forEach((r, i) => {
    console.log(`   ${i + 1}. ${screenFiles[results.indexOf(r)]}: ${r.error}`);
  });
}

console.log('\n✨ Theme application complete!');
console.log('\n⚠️  IMPORTANT: Manual review recommended for:');
console.log('   - Inline style merging (some may need manual adjustment)');
console.log('   - Component-specific color props');
console.log('   - Complex conditional styling');
console.log('\nRun: npm run tsc (or your TypeScript check) to verify\n');
