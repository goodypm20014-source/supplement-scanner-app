# 💬 Comment Reply System - Complete Guide

## Overview

Instagram-style comment reply functionality where users can:
1. **Long-press/tap on comment** → Modal with options
2. **"Коментирай"** button → Reply to that comment
3. **Reply shows reference** to original comment (like Instagram/Facebook)

---

## Features

### ✅ What Was Added:

1. **Comment Options Modal**
   - Tap on any comment → Bottom sheet modal
   - Options: "Коментирай" and "Харесай"

2. **Reply System**
   - Reply references original comment
   - Shows: user name + content preview
   - Nested display (reply → original)

3. **Reply Indicator**
   - When replying, shows banner with original comment
   - Can cancel reply before posting

4. **Visual Hierarchy**
   - Original comment in gray box
   - Clear visual separation

---

## User Flow

### Scenario 1: Reply to Comment

```
1. User taps on comment
    ↓
2. Modal appears from bottom:
   ┌────────────────────────────┐
   │   Опции на коментар        │
   │                            │
   │   [Preview of comment]     │
   │                            │
   │   [💬 Коментирай]          │
   │   [❤️ Харесай]             │
   │   [Отказ]                  │
   └────────────────────────────┘
    ↓
3. User taps "Коментирай"
    ↓
4. Modal closes, input shows:
   ┌────────────────────────────┐
   │ Отговаряте на @Username    │
   │ "Original comment text..." │
   │                        [X] │
   └────────────────────────────┘
   [Type reply here...]
    ↓
5. User types reply & sends
    ↓
6. New comment appears with reference:
   ┌────────────────────────────┐
   │ Отговор на @Username       │
   │ "Original comment..."      │
   │                            │
   │ @CurrentUser               │
   │ "This is my reply"         │
   └────────────────────────────┘
```

---

## Code Changes

### 1. Updated `FeedComment` Interface

```typescript
// src/state/appStore.ts
export interface FeedComment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  imageUri?: string;
  timestamp: number;
  // NEW: Reply support
  replyTo?: {
    commentId: string;
    userName: string;
    content: string;
  };
}
```

---

### 2. New State Variables

```typescript
// src/screens/FeedScreen.tsx
const [replyingToComment, setReplyingToComment] = useState<FeedComment | null>(null);
const [showCommentOptionsModal, setShowCommentOptionsModal] = useState(false);
const [selectedComment, setSelectedComment] = useState<FeedComment | null>(null);
```

---

### 3. Comment List UI Update

**Before:**
```tsx
<View key={comment.id}>
  <Text>{comment.userName}</Text>
  <Text>{comment.content}</Text>
</View>
```

**After:**
```tsx
<Pressable onPress={() => openCommentOptions(comment)}>
  {/* Reply reference */}
  {comment.replyTo && (
    <View className="bg-gray-100 p-2 mb-2">
      <Text>Отговор на {comment.replyTo.userName}</Text>
      <Text numberOfLines={2}>"{comment.replyTo.content}"</Text>
    </View>
  )}
  
  {/* Comment content */}
  <Text>{comment.userName}</Text>
  <Text>{comment.content}</Text>
</Pressable>
```

---

### 4. Reply Indicator UI

```tsx
{/* Shows when replying */}
{replyingToComment && (
  <View className="bg-blue-50 rounded-lg p-3">
    <View className="flex-row justify-between">
      <Text>Отговаряте на {replyingToComment.userName}</Text>
      <Pressable onPress={() => setReplyingToComment(null)}>
        <Ionicons name="close-circle" />
      </Pressable>
    </View>
    <Text numberOfLines={2}>"{replyingToComment.content}"</Text>
  </View>
)}
```

---

### 5. Comment Creation with Reply

```typescript
const newComment: FeedComment = {
  id: Date.now().toString(),
  userId: user.id,
  userName: user.name,
  content: commentText.trim(),
  imageUri: commentImage || undefined,
  timestamp: Date.now(),
  // Add reply reference if replying
  ...(replyingToComment && {
    replyTo: {
      commentId: replyingToComment.id,
      userName: replyingToComment.userName,
      content: replyingToComment.content,
    },
  }),
};
```

---

## Visual Examples

### Comment with Reply Reference:

```
┌──────────────────────────────────────┐
│  ┌────────────────────────────────┐  │
│  │ Отговор на @JohnDoe            │  │ ← Gray box
│  │ "This product is amazing!"     │  │
│  └────────────────────────────────┘  │
│                                      │
│  @MariaIvanova                       │ ← Commenter
│  "I agree! Best supplement ever 💪"  │ ← Reply text
│  2 часа                              │ ← Timestamp
└──────────────────────────────────────┘
```

---

### Comment Options Modal:

```
           ┌─────────────────────┐
           │  ════════            │ ← Drag handle
           │                     │
           │ Опции на коментар   │ ← Title
           │                     │
           │ ┌─────────────────┐ │
           │ │ @Username       │ │ ← Comment preview
           │ │ "Great post!" │ │
           │ └─────────────────┘ │
           │                     │
           │ ┌─────────────────┐ │
           │ │ 💬 Коментирай   │ │ ← Primary action
           │ └─────────────────┘ │
           │                     │
           │ ┌─────────────────┐ │
           │ │ ❤️ Харесай      │ │ ← Secondary action
           │ └─────────────────┘ │
           │                     │
           │ ┌─────────────────┐ │
           │ │   Отказ         │ │ ← Cancel
           │ └─────────────────┘ │
           └─────────────────────┘
```

---

## Example Scenarios

### Scenario 1: Simple Reply ✅

```
Original Comment:
├─ @PeterKolev
└─ "Този протеин е перфектен!"

User replies:
├─ Отговор на @PeterKolev
│  "Този протеин е перфектен!"
├─ @MariaIvanova  
└─ "Къде го намери?"
```

---

### Scenario 2: Reply with Image ✅

```
Original:
├─ @IvanGeorgiev
└─ "Резултати след 1 месец"
    └─ 📷 [Before/After photo]

Reply:
├─ Отговор на @IvanGeorgiev
│  "Резултати след 1 месец"
├─ @AnnaStoyanova
├─ "Невероятно! Какво дозиране използваш?"
└─ 📷 [Own progress photo]
```

---

### Scenario 3: Multiple Replies (Thread) ✅

```
Original:
└─ @User1: "Кой използва креатин?"

Reply 1:
├─ Отговор на @User1
└─ @User2: "Аз използвам!"

Reply 2:
├─ Отговор на @User1
└─ @User3: "И аз!"

Reply 3:
├─ Отговор на @User2
└─ @User1: "Какъв брaнд?"
```

---

## UI Components

### 1. Comment Options Modal

**Structure:**
```tsx
<Modal transparent={true}>
  <Pressable onPress={close}> {/* Backdrop */}
    <View> {/* Content */}
      <View> {/* Drag handle */}
      <Text>Опции на коментар</Text>
      
      {/* Comment preview */}
      <View className="bg-gray-50">
        <Text>{userName}</Text>
        <Text>{content}</Text>
      </View>
      
      {/* Actions */}
      <Pressable>💬 Коментирай</Pressable>
      <Pressable>❤️ Харесай</Pressable>
      <Pressable>Отказ</Pressable>
    </View>
  </Pressable>
</Modal>
```

---

### 2. Reply Indicator Banner

**Structure:**
```tsx
{replyingToComment && (
  <View className="bg-blue-50 rounded-lg p-3 mb-2">
    <View className="flex-row justify-between">
      <Text className="font-semibold text-blue-700">
        Отговаряте на {replyingToComment.userName}
      </Text>
      <Pressable onPress={() => setReplyingToComment(null)}>
        <Ionicons name="close-circle" color="#3b82f6" />
      </Pressable>
    </View>
    <Text className="text-xs text-gray-600" numberOfLines={2}>
      "{replyingToComment.content}"
    </Text>
  </View>
)}
```

---

### 3. Reply Reference in Comment

**Structure:**
```tsx
{comment.replyTo && (
  <View className="bg-gray-100 rounded-lg p-2 mb-2">
    <Text className="text-xs text-gray-600">
      Отговор на <Text className="font-semibold">
        {comment.replyTo.userName}
      </Text>
    </Text>
    <Text className="text-xs text-gray-500 mt-1" numberOfLines={2}>
      "{comment.replyTo.content}"
    </Text>
  </View>
)}
```

---

## Future Enhancements

### Phase 2:
- [ ] **Comment likes** - Heart button functionality
- [ ] **Nested threads** - Multi-level replies
- [ ] **Mentions** - @username tagging
- [ ] **Edit comments** - Allow editing own comments
- [ ] **Delete comments** - Remove own comments

### Phase 3:
- [ ] **Reply count** - Show "View 5 replies"
- [ ] **Collapse threads** - Hide/show replies
- [ ] **Sort comments** - Top/Recent/Oldest
- [ ] **Pin comments** - Sticky important comments
- [ ] **Report comments** - Flag inappropriate content

---

## Limitations

### Current:
- ⚠️ Only one-level deep replies (no nested threads)
- ⚠️ No comment likes (button shows placeholder)
- ⚠️ No edit/delete for comments
- ⚠️ No @mentions autocomplete

### By Design:
- ✅ Simple flat structure (easier to understand)
- ✅ Instagram-style (familiar UX)
- ✅ Clean visual hierarchy

---

## Testing Checklist

- [ ] Tap on comment → Modal appears
- [ ] Tap "Коментирай" → Reply banner shows
- [ ] Type reply → Send button enabled
- [ ] Send reply → Shows with reference to original
- [ ] Cancel reply (X button) → Banner disappears
- [ ] Reply shows correct username
- [ ] Reply shows truncated original text
- [ ] Multiple replies work
- [ ] Reply with image works
- [ ] Modal closes on backdrop tap
- [ ] Modal closes on "Отказ" button

---

## Styling

### Colors:
```
Reply banner:     #eff6ff (blue-50)
Reply text:       #2563eb (blue-700)
Original preview: #f3f4f6 (gray-100)
Original text:    #6b7280 (gray-500)
Modal backdrop:   rgba(0,0,0,0.5)
```

### Spacing:
```
Reply banner:     padding: 12px, margin-bottom: 8px
Original preview: padding: 8px, margin-bottom: 8px
Modal actions:    gap: 12px
Button height:    48px (py-4)
```

---

## Files Modified

1. **`src/state/appStore.ts`**
   - Updated `FeedComment` interface
   - Added `replyTo` field

2. **`src/screens/FeedScreen.tsx`**
   - Added comment options modal
   - Added reply indicator banner
   - Updated comment rendering
   - Updated comment creation logic

---

## Summary

✅ **Comment reply system implemented**
✅ **Instagram-style UX**
✅ **Visual reference to original comment**
✅ **Clean, intuitive interface**
✅ **Ready for production**

🎯 **Result:** Professional comment threading like major social networks!
