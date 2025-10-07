#!/bin/bash

# ========================================
# VPS Setup Script за Social Network Backend
# Ubuntu 24.04 LTS - Hostinger VPS
# ========================================

echo "🚀 Starting VPS setup for Social Network Backend..."

# 1. System Update
echo "📦 Updating system packages..."
apt update && apt upgrade -y

# 2. Install Node.js 20.x (LTS)
echo "📦 Installing Node.js 20..."
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# 3. Install PostgreSQL 16
echo "📦 Installing PostgreSQL 16..."
apt install -y postgresql postgresql-contrib

# 4. Install Redis
echo "📦 Installing Redis..."
apt install -y redis-server

# 5. Install Nginx
echo "📦 Installing Nginx..."
apt install -y nginx

# 6. Install PM2 (process manager for Node.js)
echo "📦 Installing PM2..."
npm install -g pm2

# 7. Install Git
echo "📦 Installing Git..."
apt install -y git

# 8. Setup Firewall (UFW)
echo "🔒 Setting up firewall..."
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw --force enable

# 9. Create app directory
echo "📁 Creating app directory..."
mkdir -p /var/www/supplement-api
chown -R $USER:$USER /var/www/supplement-api

# 10. Configure PostgreSQL
echo "🗄️ Configuring PostgreSQL..."
sudo -u postgres psql -c "CREATE USER supplement_user WITH PASSWORD 'your_secure_password_here';"
sudo -u postgres psql -c "CREATE DATABASE supplement_db OWNER supplement_user;"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE supplement_db TO supplement_user;"

# 11. Start services
echo "▶️ Starting services..."
systemctl start postgresql
systemctl enable postgresql
systemctl start redis-server
systemctl enable redis-server
systemctl start nginx
systemctl enable nginx

# 12. Check versions
echo "✅ Installation complete! Versions:"
echo "Node.js: $(node --version)"
echo "npm: $(npm --version)"
echo "PostgreSQL: $(psql --version)"
echo "Redis: $(redis-server --version)"
echo "Nginx: $(nginx -v)"

echo ""
echo "🎉 VPS setup complete!"
echo "Next steps:"
echo "1. Change PostgreSQL password in the script"
echo "2. Clone your backend repository to /var/www/supplement-api"
echo "3. Configure Nginx reverse proxy"
echo "4. Start your Node.js API with PM2"
