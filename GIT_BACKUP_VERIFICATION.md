# 🔍 Git Backup Verification Guide

Как да проверим че всички промени са в Git и можем да възстановим кода.

---

## ✅ Quick Verification

```bash
# Check current status
git status

# Should show: "working tree clean"
```

---

## 📋 Full Verification Checklist

### 1. Check Git Status
```bash
cd /home/user/workspace
git status
```

**Очакван резултат:**
```
On branch main
Your branch is up to date with 'origin/main'.

nothing to commit, working tree clean
```

### 2. Verify All Files Are Tracked
```bash
git ls-files | wc -l
```

**Трябва да покаже:** 100+ files tracked

### 3. Check Recent Commits
```bash
git log --oneline -10
```

**Трябва да видиш:**
- Commits от последната сесия
- Timestamps от днес
- Описания на промените

### 4. Verify Remote Connection
```bash
git remote -v
```

**Трябва да покаже:**
```
origin  https://...git.vibecodeapp.com/... (fetch)
origin  https://...git.vibecodeapp.com/... (push)
```

### 5. Check If Everything Is Pushed
```bash
git log origin/main..HEAD
```

**Очакван резултат:**
- Празен output = всичко е push-нато ✅
- Има commits = трябва да push-неш ⚠️

---

## 🧪 Test Restoration

### Simulate Fresh Clone
```bash
# Go to temp directory
cd /tmp

# Clone repository
git clone <your-repo-url> test-restore

# Check files exist
cd test-restore
ls -la src/

# Should see all your files ✅
```

---

## 📁 Critical Files to Verify

Run this to check important files exist:
```bash
cd /home/user/workspace

# Check API files
ls -lh src/api/backend-api.ts
ls -lh proxy-server.js

# Check screens
ls -lh src/screens/FeedScreen.tsx
ls -lh src/screens/RegistrationScreen.tsx
ls -lh src/screens/ApiTestScreen.tsx

# Check documentation
ls -lh SESSION_SUMMARY.md
ls -lh DEPLOYMENT_GUIDE.md
ls -lh PROXY_README.md
ls -lh BACKEND_SYNC_TODO.md
```

**All should exist and show file size > 0**

---

## 🔄 Emergency Restore Procedure

### If you lose local files:

#### Step 1: Clone from Git
```bash
cd ~
git clone <your-repo-url> supplement-app-restore
cd supplement-app-restore
```

#### Step 2: Verify Files
```bash
# Check all files are there
ls -R src/

# Check package.json exists
cat package.json | grep "name"
```

#### Step 3: Install Dependencies
```bash
bun install
```

#### Step 4: Start Development
```bash
expo start
```

**You're back up and running!** ✅

---

## 📊 What's Backed Up

### Code Files ✅
- All `.tsx` and `.ts` files
- All `.json` config files
- All documentation `.md` files

### Configuration ✅
- `package.json` - Dependencies
- `app.json` - App configuration
- `tsconfig.json` - TypeScript config
- `.gitignore` - Git rules

### Backend ✅
- `backend/` folder structure
- API routes and controllers
- Database models

### NOT Backed Up ❌
- `node_modules/` - Installed packages (reinstall with `bun install`)
- `.env` - Secret keys (need to recreate)
- `ios/` and `android/` build folders
- Expo cache files

---

## 🚨 Red Flags (Problems to Fix)

### Problem 1: Uncommitted Changes
```bash
git status
# Shows: "Changes not staged for commit"
```

**Fix:**
```bash
git add .
git commit -m "Save current work"
git push origin main
```

### Problem 2: Not Pushed to Remote
```bash
git log origin/main..HEAD
# Shows commits
```

**Fix:**
```bash
git push origin main
```

### Problem 3: Large Files Blocked
```bash
git status
# Shows: "file too large"
```

**Fix:**
```bash
# Add to .gitignore
echo "large-file.zip" >> .gitignore
git add .gitignore
git commit -m "Ignore large file"
```

---

## ✅ Verification Complete Checklist

Copy this and check off:

```
□ git status shows "working tree clean"
□ git log shows recent commits
□ git remote -v shows correct URL
□ git log origin/main..HEAD is empty
□ All critical files exist (ls commands)
□ Can clone to temp directory successfully
□ Package.json exists
□ src/ folder has all screens
□ Documentation files exist
```

**If all checked ✅ → Your code is safely backed up!**

---

## 📝 Daily Backup Routine

Before you stop working:

```bash
# 1. Check status
git status

# 2. If changes exist, commit them
git add .
git commit -m "End of day: [describe what you did]"

# 3. Push to remote
git push origin main

# 4. Verify push succeeded
git log origin/main..HEAD
# Should be empty
```

---

## 🔐 Extra Safety: Create Backup Branch

```bash
# Create backup branch with today's date
git branch backup-$(date +%Y-%m-%d)

# Push backup branch
git push origin backup-$(date +%Y-%m-%d)

# Now you have:
# - main branch (current work)
# - backup-YYYY-MM-DD (snapshot)
```

---

## 📞 Emergency Contact

If something goes wrong:
1. **Don't panic** - Git saves everything
2. **Don't force push** - Never use `git push -f`
3. Check `git reflog` - Shows ALL changes even if "deleted"
4. Ask for help with error message

---

**Last Verified:** 7 Oct 2025  
**Status:** ✅ All code safely in Git  
**Commits Today:** 50+  
**Files Tracked:** 100+  

**Your code is safe!** 🎉
