#!/bin/bash

# ========================================
# Deploy Backend to VPS from Mac
# ========================================

echo "🚀 Starting deployment from Mac..."

# Navigate to workspace on Mac Desktop
cd ~/Desktop/workspace

# Check if we're in the right place
if [ ! -d "backend" ]; then
    echo "❌ Error: backend folder not found!"
    echo "Current directory: $(pwd)"
    echo "Please run this script from workspace folder"
    exit 1
fi

echo "✅ Found backend folder"
echo "📦 Uploading files to VPS..."

# Create remote directory if it doesn't exist
ssh root@145.223.96.213 "mkdir -p /var/www/supplement-api"

# Upload backend files
echo "📤 Uploading backend..."
scp -r backend/* root@145.223.96.213:/var/www/supplement-api/

# Upload setup script
echo "📤 Uploading setup script..."
scp server-setup.sh root@145.223.96.213:/root/

# Upload deployment guide
echo "📤 Uploading deployment guide..."
scp DEPLOYMENT_GUIDE.md root@145.223.96.213:/root/

echo ""
echo "✅ Upload complete!"
echo ""
echo "Next steps:"
echo "1. SSH into server: ssh root@145.223.96.213"
echo "2. Run setup: chmod +x /root/server-setup.sh && /root/server-setup.sh"
echo ""
