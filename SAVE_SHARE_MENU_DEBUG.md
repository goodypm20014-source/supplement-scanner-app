# Save, Share & Post Menu - Debug Guide

## Какво е имплементирано ✅

### 1. **Три точки бутон (⋮)**
- **Локация**: До всяка публикация в feed-a (до рейтинга)
- **Икона**: `ellipsis-vertical` (три точки вертикално)
- **Видим само за**: NON-GUEST потребители (free и premium)
- **Действие**: Отваря Post Menu Modal

### 2. **Post Menu Modal**
Когато кликнеш на три точки бутона, се отваря модал с опции:

#### Опции в менюто:
1. **📌 Запази / Премахни запазването**
   - Сива икона: `bookmark-outline` (не е запазено)
   - Синя икона: `bookmark` (запазено)
   - Показва Toast notification след действие
   
2. **📤 Сподели**
   - Отваря native iOS/Android share sheet
   - Споделя текста на публикацията
   
3. **🔗 Копирай линк**
   - Placeholder (TODO)
   - Показва alert
   
4. **🚫 Докладвай**
   - Placeholder (TODO)
   - Показва alert

5. **Отказ**
   - Затваря модала

### 3. **Zustand State Management**
- `savedPosts: string[]` - масив от postId-та на запазените публикации
- `saveFeedPost(postId)` - добавя публикация в savedPosts
- `unsaveFeedPost(postId)` - премахва публикация от savedPosts
- `isPostSaved(postId)` - проверява дали публикацията е запазена

### 4. **Toast Notifications**
- Появява се за 2 секунди след save/unsave
- Черен фон с бял текст
- Позициониран в долната част на екрана

---

## Защо не работи? 🔍

### Проблем 1: Си GUEST потребител
**Симптом**: Изобщо не виждаш три точки бутона

**Причина**: Бутонът е скрит за guest потребители (защото не могат да запазват публикации)

**Решение**: 
```typescript
// App.tsx вече автоматично upgrade-ва user до "premium" при стартиране
if (user.tier === "guest") {
  setUserTier("premium");
  addMockData();
}
```

### Проблем 2: Няма публикации
**Симптом**: Празен feed

**Причина**: Няма mock данни

**Решение**: `addMockData()` се извиква автоматично в App.tsx

### Проблем 3: Бутонът не реагира
**Симптом**: Кликаш на три точки, но нищо не се случва

**Възможни причини**:
1. Event bubbling конфликт с родителския Pressable (пост card)
2. Z-index проблем
3. JavaScript грешка

**Debug стъпки**:
1. Отвори Dev Tools Console (CMD+D → Debug)
2. Виж за грешки в console
3. Провери дали се показват тези log-ове:
   ```
   [Feed] Component mounted. User tier: premium
   [Feed] Feed posts count: 5
   ```

---

## Как да тестваш ✅

### 1. Рестартирай приложението
```bash
# Refresh the app
Press 'r' in terminal or shake device
```

### 2. Провери tier-a
- Отвори Profile screen
- Трябва да пише "Premium" (не "Guest")

### 3. Провери feed-a
- Трябва да има 5 публикации (mock данни)
- До всяка публикация трябва да има три точки вертикално (⋮)

### 4. Кликни на три точки
- Трябва да се отвори модал със 5 опции
- Цветни бутони (син, зелен, лилав, червен, сив)

### 5. Запази публикация
- Кликни "Запази"
- Трябва да се покаже toast: "✅ Публикацията е запазена!"
- Бутонът трябва да се промени на "Премахни запазването"

### 6. Сподели публикация
- Кликни "Сподели"
- Трябва да се отвори iOS/Android share sheet

---

## Къде е кодът? 📂

### Files Modified:
1. **`src/screens/FeedScreen.tsx`** (lines 794-820, 1883-2025)
   - Три точки бутон
   - Post Menu Modal
   - Toast notification
   
2. **`src/state/appStore.ts`** (lines 203, 264-266, 725-745)
   - `savedPosts: string[]` в UserProfile
   - `saveFeedPost()`, `unsaveFeedPost()`, `isPostSaved()`
   
3. **`App.tsx`** (lines 31-48)
   - Auto-upgrade на tier до "premium"
   - Auto-load на mock данни

---

## Следващи стъпки 🚀

### Завършени функции:
- ✅ Save/Unsave posts
- ✅ Share button (native share)
- ✅ Post Menu modal
- ✅ Toast notifications

### TODO (Placeholder):
- ⏳ Copy Link - трябва Clipboard API
- ⏳ Report Post - трябва backend endpoint
- ⏳ Saved Posts Screen - dedicated view за запазените публикации

---

## Troubleshooting 🛠️

### "Не виждам нищо различно"
1. **Clear cache**:
   ```bash
   # Kill the dev server
   bun run reset-cache
   ```

2. **Check tier**:
   ```typescript
   console.log(useAppStore.getState().user.tier)
   // Should be "premium", not "guest"
   ```

3. **Check posts**:
   ```typescript
   console.log(useAppStore.getState().feedPosts.length)
   // Should be 5 (mock data)
   ```

### "Бутонът не се кликва"
1. **hitSlop** е добавен (10px clickable area around button)
2. **Pressable** е извън post card Pressable за да няма конфликт
3. **Z-index** е автоматичен (Pressable над View)

### "Модалът не се отваря"
1. Провери `showPostMenuModal` state
2. Провери `selectedPostForMenu` state
3. Виж Console за грешки

---

**Последна промяна**: Кодът е завършен и компилира без грешки.
**Status**: ✅ Ready for testing
