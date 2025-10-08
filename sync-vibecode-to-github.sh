#!/bin/bash

# 🔄 Sync Vibecode -> GitHub Script
# This script pulls latest from Vibecode and pushes to GitHub

set -e  # Exit on error

echo "🚀 Starting Vibecode -> GitHub sync..."
echo ""

# Navigate to supplement-app directory
cd ~/Desktop/supplement-app

echo "📥 Step 1: Pulling latest from Vibecode..."
git pull origin main
echo "✅ Vibecode pull complete"
echo ""

# Check if github remote exists, if not add it
if ! git remote | grep -q "github"; then
    echo "➕ Step 2: Adding GitHub remote..."
    git remote add github https://github.com/goodypm20014-source/supplement-scanner-app.git
    echo "✅ GitHub remote added"
else
    echo "✅ GitHub remote already exists"
fi
echo ""

echo "🔀 Step 3: Fetching from GitHub..."
git fetch github
echo "✅ GitHub fetch complete"
echo ""

echo "📤 Step 4: Pushing to GitHub..."
git push github main --tags --force
echo "✅ Push to GitHub complete!"
echo ""

echo "🎉 SYNC COMPLETE!"
echo ""
echo "📊 Latest commits:"
git log --oneline -5
echo ""
echo "🌐 GitHub: https://github.com/goodypm20014-source/supplement-scanner-app"
