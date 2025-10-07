#!/bin/bash

# ========================================
# Deploy Backend from Git Repository
# Direct clone on VPS - FASTEST METHOD
# ========================================

echo "🚀 Deploying Backend from Git..."
echo ""
echo "This script will:"
echo "1. Clone repository to VPS"
echo "2. Setup backend dependencies"
echo "3. Configure environment"
echo ""

# VPS Details
VPS_IP="145.223.96.213"
VPS_USER="root"
REPO_URL="https://0199baba-85be-7494-a71a-16250d20c096:notrequired@git.vibecodeapp.com/0199baba-85be-7494-a71a-16250d20c096.git"
BACKEND_PATH="/var/www/supplement-api"

echo "📡 Connecting to VPS: $VPS_IP"
echo ""

ssh $VPS_USER@$VPS_IP << 'ENDSSH'

echo "✅ Connected to VPS"
echo ""

# Create directory
echo "📁 Creating backend directory..."
mkdir -p /var/www/supplement-api
cd /var/www

# Clone repository
echo "📥 Cloning repository..."
if [ -d "supplement-repo" ]; then
    echo "Repository exists, pulling latest..."
    cd supplement-repo
    git pull origin main
else
    echo "Cloning fresh repository..."
    git clone https://0199baba-85be-7494-a71a-16250d20c096:notrequired@git.vibecodeapp.com/0199baba-85be-7494-a71a-16250d20c096.git supplement-repo
    cd supplement-repo
fi

# Copy backend files
echo "📦 Copying backend files..."
cp -r backend/* /var/www/supplement-api/
cp server-setup.sh /root/

echo ""
echo "✅ Backend files deployed from Git!"
echo ""
echo "Next steps:"
echo "1. Run setup script: chmod +x /root/server-setup.sh && /root/server-setup.sh"
echo "2. Configure .env file"
echo "3. Start server with PM2"
echo ""

ENDSSH

echo "✅ Deployment complete!"
