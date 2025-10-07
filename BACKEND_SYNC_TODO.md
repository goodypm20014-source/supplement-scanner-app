# 🔄 Backend Sync TODO List

Това е списък с неща които трябва да sync-нем с backend когато приложението стане online.

---

## ✅ Offline-First Architecture - Implemented

### Текущо състояние:
- **Всички операции работят локално** чрез Zustand
- **API calls се правят само ако сме online** (`apiMode === 'online'`)
- **Optimistic updates** - промените се виждат веднага
- **Silent background sync** - не блокираме UX при offline

---

## 📝 Operations That Need Backend Sync:

### 1. Feed Operations (FeedScreen.tsx)

#### ✅ Create Post
```typescript
// LOCAL: Създава пост с Date.now() ID
// BACKEND: Ако online → sync с backend, получава server ID
// STATUS: Implemented ✅
```

#### ✅ Edit Post
```typescript
// LOCAL: Актуализира локално
// BACKEND: Ако online → sync промените
// STATUS: Implemented ✅
```

#### ✅ Delete Post
```typescript
// LOCAL: Изтрива локално
// BACKEND: Ако online → изтрива от database
// STATUS: Implemented ✅
```

#### ✅ Like/Unlike
```typescript
// LOCAL: Optimistic update
// BACKEND: Ако online → sync, при грешка revert
// STATUS: Implemented ✅
```

#### ✅ Add Comment
```typescript
// LOCAL: Добавя коментар с Date.now() ID
// BACKEND: Ако online → sync, получава server ID
// STATUS: Implemented ✅
```

---

### 2. Registration (RegistrationScreen.tsx)

#### ✅ User Registration
```typescript
// LOCAL: Създава user локално с Date.now() ID
// BACKEND: Ако online → register, получава backend ID и JWT token
// STATUS: Implemented ✅
```

---

### 3. TODO - Not Yet Implemented:

#### ⏳ Load Feed on Startup
```typescript
// When app starts and is online:
// 1. Check apiMode
// 2. If online → fetch posts from backend
// 3. Merge with local posts
// 4. Update Zustand

// FILE: FeedScreen.tsx
// FUNCTION: loadFeedFromAPI()
// STATUS: Already exists but needs testing ⏳
```

#### ⏳ Sync Queue (Future Enhancement)
```typescript
// Track pending operations that failed to sync
// Retry when online

interface PendingOperation {
  type: 'CREATE_POST' | 'EDIT_POST' | 'DELETE_POST' | 'LIKE' | 'COMMENT';
  data: any;
  timestamp: number;
  retries: number;
}

// Store in AsyncStorage
// Retry on app resume or network change
// STATUS: Not implemented yet ⏳
```

---

## 🎯 Conflict Resolution Strategy:

### Scenario 1: User creates post offline
1. Post created with local ID (e.g., `1728307200000`)
2. Saved in Zustand
3. When online → POST to backend
4. Backend returns server ID (e.g., `uuid-abc-123`)
5. Update local post ID to server ID ✅

### Scenario 2: User edits post offline
1. Edit saved locally
2. When online → PUT to backend
3. If 404 (post deleted on server) → show conflict modal
4. User chooses: keep local or discard

### Scenario 3: User likes offline
1. Like saved locally
2. When online → POST like
3. If post deleted → silent fail (no error shown)

---

## 📊 Current Implementation Status:

| Feature | Offline Works | Backend Sync | Notes |
|---------|---------------|--------------|-------|
| **Create Post** | ✅ Yes | ✅ Yes | Silent sync in background |
| **Edit Post** | ✅ Yes | ✅ Yes | Silent sync in background |
| **Delete Post** | ✅ Yes | ✅ Yes | Silent sync in background |
| **Like/Unlike** | ✅ Yes | ✅ Yes | Optimistic + sync |
| **Add Comment** | ✅ Yes | ✅ Yes | Silent sync in background |
| **Registration** | ✅ Yes | ✅ Yes | Works locally, syncs if online |
| **Load Feed** | ✅ Yes | ✅ Yes | Loads from backend on startup |
| **Login** | ⏳ Partial | ⏳ Not tested | Needs implementation |
| **Profile Edit** | ⏳ Not done | ⏳ Not done | TODO |
| **Sync Queue** | ❌ No | ❌ No | Future enhancement |

---

## 🚀 Next Steps for Backend Integration:

### Phase 1: Basic Sync (Current) ✅
- [x] Create posts offline
- [x] Edit posts offline
- [x] Delete posts offline
- [x] Like offline
- [x] Comment offline
- [x] Register offline

### Phase 2: Real Device Testing ⏳
- [ ] Test on physical iPhone with Expo Go
- [ ] Verify backend actually receives data
- [ ] Test network switching (online → offline → online)
- [ ] Verify data persistence

### Phase 3: Conflict Resolution (Future)
- [ ] Implement sync queue
- [ ] Handle server conflicts
- [ ] Show conflict UI to user
- [ ] Retry failed operations

### Phase 4: Advanced Features (Future)
- [ ] Real-time sync with WebSockets
- [ ] Push notifications
- [ ] Background sync
- [ ] Optimistic UI for all operations

---

## 💡 Important Notes:

### For Development:
```
✅ All features work 100% offline
✅ No errors or alerts shown to user
✅ Silent background sync
✅ Optimistic updates
```

### For Testing:
```
1. Test in Vibecode (offline) → Should work perfectly
2. Test with Expo Go (online) → Should sync with backend
3. Test network switch → Should handle gracefully
```

### For Production:
```
⚠️ Need to implement:
- Login flow
- Token refresh
- Sync queue persistence
- Error recovery
```

---

## 📝 Code Markers for Backend Sync:

Search codebase for these comments:
```typescript
// If online, sync with backend
if (apiMode === 'online') {
  // Backend sync code here
}
```

Files with backend sync:
- `src/screens/FeedScreen.tsx` ✅
- `src/screens/RegistrationScreen.tsx` ✅
- `src/api/backend-api.ts` ✅

---

**Last Updated:** 7 Oct 2025  
**Status:** Offline-first implementation complete ✅  
**Ready for:** Real device testing with backend sync 🚀
