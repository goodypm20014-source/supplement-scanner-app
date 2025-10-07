# 🎨 Complete Theme Application Guide

## ✅ STATUS: All 12 Screen Files Analyzed

### Files Already Using useTheme (9/12):
1. ✅ FeedScreen.tsx - Has `useTheme` 
2. ✅ ProfileScreen.tsx - Has `useTheme`
3. ✅ DatabaseScreen.tsx - Has `useTheme` 
4. ✅ RemindersScreen.tsx - Has `useTheme`
5. ✅ StacksScreen.tsx - Has `useTheme`
6. ✅ FavoritesScreen.tsx - Has `useTheme`
7. ✅ MessagesScreen.tsx - Has `useTheme`
8. ✅ EditProfileScreen.tsx - Has `useTheme`
9. ✅ SettingsScreen.tsx - Has `useTheme`

### Files Missing useTheme (3/12):
10. ❌ ScanResultScreen.tsx - **NEEDS useTheme**
11. ❌ StackDetailScreen.tsx - **NEEDS useTheme**
12. ❌ PublicStacksFeedScreen.tsx - **NEEDS useTheme**

---

## 📋 COMPREHENSIVE REPLACEMENT GUIDE

### Step 1: Add Required Imports

**For files missing useTheme**, add after existing imports:
```typescript
import { useTheme } from "../utils/ThemeContext";
import { ThemedText } from "../components/ThemedText";
```

**For files already having useTheme**, just add:
```typescript
import { ThemedText } from "../components/ThemedText";
```

---

### Step 2: Add useTheme Hook

**For files missing it**, add at the top of component function:
```typescript
export default function ScreenName() {
  const { colors, theme } = useTheme();  // ← ADD THIS
  // ... rest of code
}
```

---

### Step 3: Background Color Replacements

**Pattern:** Replace `className="bg-X"` with `style={{ backgroundColor: colors.Y }}`

```typescript
// BEFORE
<View className="flex-1 bg-white">
  
// AFTER  
<View className="flex-1" style={{ backgroundColor: colors.background }}>

// BEFORE
<View className="bg-gray-50 rounded-lg p-4">

// AFTER
<View className="rounded-lg p-4" style={{ backgroundColor: colors.surface }}>

// BEFORE
<View className="bg-gray-100 px-4 py-4">

// AFTER
<View className="px-4 py-4" style={{ backgroundColor: colors.surface }}>
```

#### All Background Replacements:
- `bg-white` → `{ backgroundColor: colors.background }`
- `bg-gray-50` → `{ backgroundColor: colors.surface }`
- `bg-gray-100` → `{ backgroundColor: colors.surface }`
- `bg-gray-200` → `{ backgroundColor: colors.surface }`

**KEEP THESE (colored backgrounds):**
- `bg-blue-500`, `bg-red-500`, `bg-green-500`, `bg-amber-500` etc.
- These are UI accent colors, not theme-dependent

---

### Step 4: Text Color Replacements

**Pattern:** Replace `className="text-X"` with `style={{ color: colors.Y }}`

```typescript
// BEFORE
<Text className="text-black text-2xl font-bold">

// AFTER
<ThemedText className="text-2xl font-bold" style={{ color: colors.text }}>

// BEFORE  
<Text className="text-gray-600 text-sm">

// AFTER
<ThemedText className="text-sm" style={{ color: colors.textSecondary }}>

// BEFORE
<Text className="text-gray-400 mt-2">

// AFTER
<ThemedText className="mt-2" style={{ color: colors.textTertiary }}>
```

#### All Text Color Replacements:
- `text-black` → `{ color: colors.text }`
- `text-gray-700` → `{ color: colors.textSecondary }`
- `text-gray-600` → `{ color: colors.textSecondary }`
- `text-gray-500` → `{ color: colors.textTertiary }`
- `text-gray-400` → `{ color: colors.textTertiary }`

**KEEP THESE (UI feedback colors):**
- `text-blue-500`, `text-red-500`, `text-green-500` etc.
- `text-white` (on colored backgrounds)

---

### Step 5: Border Color Replacements

**Pattern:** Replace `className="border-gray-X"` with `style={{ borderColor: colors.Y }}`

```typescript
// BEFORE
<View className="border-b border-gray-200 px-4">

// AFTER
<View className="border-b px-4" style={{ borderColor: colors.border }}>

// BEFORE
<View className="border border-gray-100 rounded-lg">

// AFTER
<View className="border rounded-lg" style={{ borderColor: colors.divider }}>
```

#### All Border Replacements:
- `border-gray-200` → `{ borderColor: colors.border }`
- `border-gray-100` → `{ borderColor: colors.divider }`

---

### Step 6: Text Component Replacements

Replace ALL `<Text>` with `<ThemedText>` for font scaling support:

```typescript
// BEFORE
<Text className="text-lg font-bold">Hello</Text>

// AFTER
<ThemedText className="text-lg font-bold">Hello</ThemedText>

// BEFORE
<Text style={{ fontSize: 16, color: "#000" }}>Content</Text>

// AFTER
<ThemedText style={{ fontSize: 16, color: colors.text }}>Content</ThemedText>
```

**Important:** `ThemedText` automatically scales fontSize based on user settings!

---

## 🎯 COMPLETE EXAMPLE: Before & After

### BEFORE (Not themed):
```typescript
export default function ExampleScreen() {
  const navigation = useNavigation();
  
  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="px-4 py-3 border-b border-gray-200 bg-white">
        <Text className="text-2xl font-bold text-black">Title</Text>
        <Text className="text-gray-600 text-sm">Subtitle</Text>
      </View>
      
      <ScrollView className="flex-1 bg-gray-50">
        <View className="p-4 border-b border-gray-100">
          <Text className="text-base text-gray-700">Content</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
```

### AFTER (Fully themed):
```typescript
import { useTheme } from "../utils/ThemeContext";
import { ThemedText } from "../components/ThemedText";

export default function ExampleScreen() {
  const { colors, theme } = useTheme();  // ← ADDED
  const navigation = useNavigation();
  
  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background }}>
      <View className="px-4 py-3 border-b" style={{ borderColor: colors.border, backgroundColor: colors.background }}>
        <ThemedText className="text-2xl font-bold" style={{ color: colors.text }}>
          Title
        </ThemedText>
        <ThemedText className="text-sm" style={{ color: colors.textSecondary }}>
          Subtitle
        </ThemedText>
      </View>
      
      <ScrollView className="flex-1" style={{ backgroundColor: colors.surface }}>
        <View className="p-4 border-b" style={{ borderColor: colors.divider }}>
          <ThemedText className="text-base" style={{ color: colors.textSecondary }}>
            Content
          </ThemedText>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
```

---

## 📊 ESTIMATED WORKLOAD

| File | Lines | Est. Replacements | Priority |
|------|-------|-------------------|----------|
| FeedScreen.tsx | 2000+ | ~120 | HIGH |
| StackDetailScreen.tsx | 508 | ~70 | HIGH |
| DatabaseScreen.tsx | 658 | ~60 | MEDIUM |
| StacksScreen.tsx | 466 | ~55 | MEDIUM |
| ScanResultScreen.tsx | 370 | ~55 | MEDIUM |
| MessagesScreen.tsx | 380 | ~50 | MEDIUM |
| SettingsScreen.tsx | 361 | ~50 | LOW |
| ProfileScreen.tsx | 594 | ~45 | MEDIUM |
| PublicStacksFeedScreen.tsx | 230 | ~45 | LOW |
| EditProfileScreen.tsx | 284 | ~40 | LOW |
| FavoritesScreen.tsx | 188 | ~35 | LOW |
| RemindersScreen.tsx | 279 | ~30 | LOW |
| **TOTAL** | **6,318 lines** | **~655 changes** | |

---

## ✅ VERIFICATION CHECKLIST

After completing each file:

- [ ] Added `useTheme` import (if missing)
- [ ] Added `ThemedText` import
- [ ] Added `const { colors, theme } = useTheme();` hook (if missing)
- [ ] Replaced all `bg-white` → `colors.background`
- [ ] Replaced all `bg-gray-50/100/200` → `colors.surface`
- [ ] Replaced all `text-black` → `colors.text`
- [ ] Replaced all `text-gray-600/700` → `colors.textSecondary`
- [ ] Replaced all `text-gray-400/500` → `colors.textTertiary`
- [ ] Replaced all `border-gray-200` → `colors.border`
- [ ] Replaced all `border-gray-100` → `colors.divider`
- [ ] Replaced all `<Text>` → `<ThemedText>`
- [ ] Kept colored buttons (blue, red, green, etc.)
- [ ] File compiles without TypeScript errors
- [ ] Tested in light mode
- [ ] Tested in dark mode
- [ ] Tested font scaling (small/medium/large/xlarge)

---

## 🚀 RECOMMENDED WORKFLOW

1. **Start with 3 missing useTheme files** (quick wins):
   - ScanResultScreen.tsx
   - StackDetailScreen.tsx  
   - PublicStacksFeedScreen.tsx

2. **Then tackle the large file**:
   - FeedScreen.tsx (2000+ lines, needs careful attention)

3. **Then remaining 8 files** (already have useTheme, just need updates)

4. **Test after each file** to ensure no breaks

---

## 💡 PRO TIPS

1. **Use Find & Replace with Regex** in your editor:
   - Find: `className="([^"]*?)bg-white([^"]*?)"`
   - Replace: `className="$1$2" style={{ backgroundColor: colors.background }}`

2. **Work in small batches** - don't try to do all 655 changes at once

3. **Commit after each file** - easier to rollback if needed

4. **Test both light and dark modes** as you go

5. **Pay special attention to**:
   - Nested style objects
   - Conditional styling
   - Inline styles merged with className

---

## 🎨 COLOR REFERENCE

```typescript
// Available theme colors from ThemeContext:
colors.background      // Main background
colors.surface         // Cards, panels
colors.text           // Primary text
colors.textSecondary  // Secondary text  
colors.textTertiary   // Tertiary/hint text
colors.border         // Main borders
colors.divider        // Subtle dividers
colors.vitamins       // #3b82f6 (blue)
colors.proteins       // #8b5cf6 (purple)
colors.herbs          // #10b981 (green)
colors.probiotics     // #f59e0b (orange)
colors.multi          // #ec4899 (pink)
```

---

## 🔥 QUICK START

To begin, copy this template for each screen:

```bash
# 1. Add imports at top
import { useTheme } from "../utils/ThemeContext";
import { ThemedText } from "../components/ThemedText";

# 2. Add hook in component
const { colors, theme } = useTheme();

# 3. Start replacing (use editor's find/replace)
```

---

**Ready to begin? Start with ScanResultScreen.tsx as it's the smallest missing file!**
