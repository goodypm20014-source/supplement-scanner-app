#!/bin/bash

# ========================================
# AUTOMATED BACKEND SETUP - NO MANUAL INPUT
# ========================================

echo "🚀 Starting automated backend setup..."
echo ""

# Navigate to backend
cd /var/www/supplement-api

# Generate secure secrets
JWT_SECRET=$(openssl rand -base64 32)
DB_PASSWORD=$(openssl rand -base64 16)

echo "🔐 Generated secure credentials:"
echo "JWT_SECRET: $JWT_SECRET"
echo "DB_PASSWORD: $DB_PASSWORD"
echo ""

# Create .env file
echo "📝 Creating .env file..."
cat > .env << EOF
NODE_ENV=production
PORT=3000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=supplement_db
DB_USER=supplement_user
DB_PASSWORD=$DB_PASSWORD

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=$JWT_SECRET
JWT_EXPIRES_IN=7d

# Server
API_URL=http://145.223.96.213
EOF

echo "✅ .env file created"
echo ""

# Update PostgreSQL password
echo "🗄️ Configuring PostgreSQL..."
sudo -u postgres psql << PSQL
ALTER USER supplement_user WITH PASSWORD '$DB_PASSWORD';
PSQL

echo "✅ PostgreSQL configured"
echo ""

# Install npm dependencies
echo "📦 Installing npm dependencies..."
npm install

echo "✅ Dependencies installed"
echo ""

# Start server with PM2
echo "🚀 Starting API server..."
pm2 delete supplement-api 2>/dev/null || true
pm2 start src/server.js --name supplement-api
pm2 save
pm2 startup | tail -n 1 | bash

echo "✅ Server started"
echo ""

# Configure Nginx
echo "🌐 Configuring Nginx..."
cat > /etc/nginx/sites-available/supplement-api << 'NGINX'
server {
    listen 80;
    server_name 145.223.96.213;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
NGINX

# Enable Nginx site
ln -sf /etc/nginx/sites-available/supplement-api /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx

echo "✅ Nginx configured"
echo ""

# Check status
echo "📊 System Status:"
echo "----------------"
pm2 status
echo ""

# Test API
echo "🧪 Testing API..."
sleep 2
curl -s http://localhost:3000/health | python3 -m json.tool || echo "API not responding yet, check logs with: pm2 logs supplement-api"

echo ""
echo "🎉 DEPLOYMENT COMPLETE!"
echo ""
echo "📋 Summary:"
echo "- API running on: http://145.223.96.213"
echo "- Health check: http://145.223.96.213/health"
echo "- PM2 status: pm2 status"
echo "- View logs: pm2 logs supplement-api"
echo ""
echo "🔐 Credentials saved in: /var/www/supplement-api/.env"
echo ""
