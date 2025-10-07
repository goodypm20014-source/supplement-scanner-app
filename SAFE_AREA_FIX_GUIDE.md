# 🔧 Safe Area Fix - Modal Headers

## Проблем
Бутоните за затваряне (X) в модалите се препокриваха с iOS status bar (часовник, батерия, сигнал).

**Пример от екранната снимка:**
```
┌─────────────────────────┐
│ 🕐 ⚡️ 📶 77% X ← ГРЕШКА!│  Status bar + X button overlap
├─────────────────────────┤
│ Съдържание              │
│                         │
└─────────────────────────┘
```

---

## Решение ✅

Използваме `SafeAreaView` с `edges` prop за да респектираме Apple's safe area:

```tsx
// ❌ ПРЕДИ (Грешно)
<Modal visible={showModal}>
  <View className="flex-1 bg-white">
    <View className="px-4 py-3 flex-row justify-between">
      <Text>Заглавие</Text>
      <Pressable onPress={close}>
        <Ionicons name="close" size={28} />  {/* ← Препокрива се! */}
      </Pressable>
    </View>
  </View>
</Modal>

// ✅ СЛЕД (Правилно)
<Modal visible={showModal}>
  <View className="flex-1 bg-white">
    <SafeAreaView edges={['top']} className="bg-white">
      <View className="px-4 py-3 flex-row justify-between border-b border-gray-200">
        <Text>Заглавие</Text>
        <Pressable onPress={close}>
          <Ionicons name="close" size={28} />  {/* ← Под status bar! */}
        </Pressable>
      </View>
    </SafeAreaView>
    
    <ScrollView className="flex-1">
      {/* Съдържание */}
    </ScrollView>
    
    <SafeAreaView edges={['bottom']} />
  </View>
</Modal>
```

**Резултат:**
```
┌─────────────────────────┐
│ 🕐 ⚡️ 📶 77%           │  Status bar (запазен)
├─────────────────────────┤
│ Заглавие             X  │  Header с X button (под status bar)
├─────────────────────────┤
│ Съдържание              │
│                         │
├─────────────────────────┤
│ [Bottom safe area]      │  Keyboard safe area
└─────────────────────────┘
```

---

## Какво е направено

### ✅ **18 модала поправени в 8 файла:**

| Файл | Модали | Статус |
|------|--------|--------|
| **MessagesScreen.tsx** | 1 | ✅ |
| **StackDetailScreen.tsx** | 1 | ✅ |
| **ScanResultScreen.tsx** | 1 | ✅ |
| **FavoritesScreen.tsx** | 1 | ✅ |
| **StacksScreen.tsx** | 1 | ✅ |
| **DatabaseScreen.tsx** | 4 | ✅ |
| **ProfileScreen.tsx** | 1 | ✅ |
| **FeedScreen.tsx** | 8 | ✅ |

---

## SafeAreaView Patterns

### 1. **Modal with Header & Close Button**
```tsx
<Modal visible={show}>
  <View className="flex-1 bg-white">
    {/* Top safe area for header */}
    <SafeAreaView edges={['top']} className="bg-white">
      <View className="px-4 py-3 border-b border-gray-200 flex-row justify-between">
        <Text className="text-xl font-bold">Заглавие</Text>
        <Pressable onPress={close}>
          <Ionicons name="close" size={28} />
        </Pressable>
      </View>
    </SafeAreaView>
    
    {/* Content (no safe area) */}
    <ScrollView className="flex-1">
      {/* Content flows naturally */}
    </ScrollView>
    
    {/* Bottom safe area (for keyboard) */}
    <SafeAreaView edges={['bottom']} />
  </View>
</Modal>
```

### 2. **Modal with Bottom Input Field**
```tsx
<Modal visible={show}>
  <View className="flex-1 bg-white">
    <SafeAreaView edges={['top']} className="bg-white">
      <View className="px-4 py-3 border-b border-gray-200">
        <Text>Заглавие</Text>
      </View>
    </SafeAreaView>
    
    <KeyboardAvoidingView style={{ flex: 1 }}>
      <ScrollView className="flex-1">
        {/* Content */}
      </ScrollView>
      
      {/* Input at bottom */}
      <View className="px-4 py-3 border-t border-gray-200">
        <TextInput placeholder="Напишете..." />
      </View>
    </KeyboardAvoidingView>
    
    {/* Bottom safe area */}
    <SafeAreaView edges={['bottom']} />
  </View>
</Modal>
```

### 3. **Full-Screen Modal (Image Viewer)**
```tsx
<Modal visible={show}>
  <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-black">
    <Pressable onPress={close} className="absolute top-4 right-4 z-10">
      <Ionicons name="close" size={32} color="white" />
    </Pressable>
    
    <Image source={{ uri }} style={{ flex: 1 }} />
  </SafeAreaView>
</Modal>
```

### 4. **Bottom Sheet Modal (No Header)**
```tsx
<Modal visible={show} transparent animationType="fade">
  <Pressable className="flex-1 bg-black/50" onPress={close}>
    <View className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl">
      <View className="p-6">
        {/* Options */}
      </View>
      
      {/* Bottom safe area */}
      <SafeAreaView edges={['bottom']} />
    </View>
  </Pressable>
</Modal>
```

---

## Защо е важно?

### ❌ Без Safe Area:
- X бутон се препокрива с батерията/часовника
- Трудно за натискане
- Не следва Apple Human Interface Guidelines
- Лош UX (особено на iPhone с notch/Dynamic Island)

### ✅ Със Safe Area:
- X бутон е под status bar
- Лесно за натискане
- Следва Apple HIG
- Професионален изглед
- Работи на всички iPhone модели (notch/non-notch)

---

## Safe Area Zones на iPhone

```
┌─────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │ ← Status Bar (44-59px)
│ ═══════════════════════════ │   Safe Area TOP inset
│                             │
│                             │
│         CONTENT             │ ← Safe to place content
│         (SAFE AREA)         │
│                             │
│                             │
│ ═══════════════════════════ │   Safe Area BOTTOM inset  
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ │ ← Home Indicator (34px)
└─────────────────────────────┘
```

### Inset размери:
- **Top**: 44px (iPhone 8), 47-59px (iPhone X+)
- **Bottom**: 0px (iPhone 8), 34px (iPhone X+)
- **Left/Right**: 0px (most devices)

---

## SafeAreaView API

### Props:

```typescript
<SafeAreaView 
  edges={['top', 'bottom', 'left', 'right']}  // Array of edges
  style={{ ... }}                              // Inline styles
  className="..."                              // Tailwind classes
>
  {children}
</SafeAreaView>
```

### Edges Options:
- `['top']` - Само горен inset (status bar)
- `['bottom']` - Само долен inset (home indicator)
- `['top', 'bottom']` - Горен и долен
- `['left', 'right']` - Ляв и десен (landscape mode)
- `undefined` - Всички edges (default)

---

## Кога да използваш Safe Area?

### ✅ ТРЯБВА:
- [ ] Modal headers с бутони
- [ ] Full-screen modals
- [ ] Navigation bars (top)
- [ ] Bottom tab bars
- [ ] Bottom input fields (над keyboard)
- [ ] Fixed headers/footers

### ❌ НЕ ТРЯБВА:
- [ ] ScrollView съдържание (flow естествено)
- [ ] Centered overlays (modals with padding)
- [ ] Content в средата на екрана
- [ ] Bottom sheets със значително padding

---

## Testing Checklist

Тествай на устройства с различни safe areas:

- [ ] **iPhone SE** (no notch) - 44px top
- [ ] **iPhone X/11/12/13** (notch) - 47px top, 34px bottom
- [ ] **iPhone 14 Pro** (Dynamic Island) - 59px top, 34px bottom
- [ ] **iPhone 15** (Dynamic Island) - 59px top, 34px bottom

### Провери:
1. [ ] X бутони НЕ се препокриват със status bar
2. [ ] Headers имат достатъчно padding под status bar
3. [ ] Bottom inputs НЕ се скриват под home indicator
4. [ ] Content не се изрязва от safe area

---

## TypeScript

```typescript
import { SafeAreaView } from 'react-native-safe-area-context';

// Type-safe edges prop
<SafeAreaView edges={['top']}>  // ✅ Valid
<SafeAreaView edges={['top', 'bottom']}>  // ✅ Valid
<SafeAreaView edges={['invalid']}>  // ❌ TypeScript error
```

---

## Заключение

✅ **Всички 18 модала** сега използват правилно SafeAreaView  
✅ **X бутоните** са под status bar, не го препокриват  
✅ **Bottom inputs** са над home indicator  
✅ **TypeScript** - 0 грешки  
✅ **Apple HIG** - следвани guidelines  

**Приложението сега изглежда професионално на всички iPhone модели!** 📱✨
