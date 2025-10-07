# 🚀 Backend Deployment Instructions
## VPS: 145.223.96.213 (Hostinger)

---

## ✅ Pre-Deployment Checklist

Backend files готови:
- ✅ 12 JavaScript files
- ✅ package.json
- ✅ README.md
- ✅ .env.example
- ✅ server-setup.sh

---

## 📦 STEP 1: Upload Files to VPS

**From your local computer (where workspace is located):**

```bash
# Option 1: Using SCP (recommended)
cd /path/to/your/workspace
scp -r backend root@145.223.96.213:/var/www/supplement-api
scp server-setup.sh root@145.223.96.213:/root/

# Option 2: Using rsync (alternative, faster for updates)
rsync -avz backend/ root@145.223.96.213:/var/www/supplement-api/
rsync -avz server-setup.sh root@145.223.96.213:/root/
```

**Expected output:**
```
backend/package.json          100%  778   120KB/s   00:00
backend/src/server.js         100% 1829   280KB/s   00:00
backend/models/User.js        100%  ...
...
server-setup.sh               100% 2.2KB  450KB/s   00:00
```

✅ **After upload, tell me "Files uploaded" and proceed to Step 2**

---

## 🔧 STEP 2: SSH into VPS

```bash
ssh root@145.223.96.213
```

You should see:
```
Welcome to Ubuntu 24.04 LTS
root@srv1046323:~#
```

✅ **After login, tell me "Logged in" and proceed to Step 3**

---

## ⚙️ STEP 3: Run Setup Script

```bash
cd /root
chmod +x server-setup.sh
./server-setup.sh
```

**This will install:**
- Node.js 20.x
- PostgreSQL 16
- Redis
- Nginx
- PM2
- Git

**Expected time:** 5-10 minutes

**Wait for this message:**
```
🎉 VPS setup complete!
Node.js: v20.x.x
PostgreSQL: 16.x
Redis: 7.x.x
Nginx: 1.24.x
```

✅ **After setup completes, tell me "Setup done" and proceed to Step 4**

---

## 📝 STEP 4: Configure Environment Variables

```bash
cd /var/www/supplement-api
cp .env.example .env
nano .env
```

**Edit these values:**
```bash
NODE_ENV=production
PORT=3000

# Database (IMPORTANT: Change password!)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=supplement_db
DB_USER=supplement_user
DB_PASSWORD=CHANGE_THIS_TO_SECURE_PASSWORD

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT (IMPORTANT: Generate random secret!)
JWT_SECRET=CHANGE_THIS_TO_RANDOM_STRING_min_32_chars
JWT_EXPIRES_IN=7d

# Server
API_URL=http://145.223.96.213
```

**To generate secure secrets:**
```bash
# For JWT_SECRET:
openssl rand -base64 32

# For DB_PASSWORD:
openssl rand -base64 16
```

**Save and exit:** `Ctrl+X` → `Y` → `Enter`

✅ **After saving .env, tell me "Config done" and proceed to Step 5**

---

## 📦 STEP 5: Install Dependencies

```bash
cd /var/www/supplement-api
npm install
```

**Expected output:**
```
added 150 packages in 30s
```

✅ **After install, tell me "Dependencies installed" and proceed to Step 6**

---

## 🗄️ STEP 6: Initialize Database

**The database tables will be created automatically when the server starts.**

But first, verify PostgreSQL is running:

```bash
systemctl status postgresql
```

Should show: `active (running)`

✅ **Tell me "PostgreSQL running" and proceed to Step 7**

---

## 🚀 STEP 7: Start API Server with PM2

```bash
cd /var/www/supplement-api
pm2 start src/server.js --name supplement-api
pm2 save
pm2 startup
```

**Check status:**
```bash
pm2 status
```

Should show:
```
┌─────┬──────────────────┬─────────┬─────────┐
│ id  │ name             │ status  │ restart │
├─────┼──────────────────┼─────────┼─────────┤
│ 0   │ supplement-api   │ online  │ 0       │
└─────┴──────────────────┴─────────┴─────────┘
```

**View logs:**
```bash
pm2 logs supplement-api
```

Should show:
```
✅ Database connected successfully
✅ Database models synchronized
🚀 Server running on port 3000
```

✅ **After server starts, tell me "Server running" and proceed to Step 8**

---

## 🌐 STEP 8: Configure Nginx

```bash
nano /etc/nginx/sites-available/supplement-api
```

**Paste this configuration:**
```nginx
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
```

**Save and enable:**
```bash
ln -s /etc/nginx/sites-available/supplement-api /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

Should show:
```
nginx: configuration file /etc/nginx/nginx.conf test is successful
```

✅ **After Nginx restart, tell me "Nginx configured" and proceed to Step 9**

---

## 🧪 STEP 9: Test API

**From your local computer (or from the VPS):**

```bash
# Health check
curl http://145.223.96.213/health

# Expected response:
{"status":"ok","timestamp":"2025-10-07T..."}
```

**Test registration:**
```bash
curl -X POST http://145.223.96.213/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "test123456"
  }'
```

**Expected response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "...",
      "name": "Test User",
      "email": "test@example.com",
      "tier": "free"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

✅ **If tests pass, tell me "API working!" and deployment is COMPLETE!** 🎉

---

## 🔒 STEP 10: (Optional) Add SSL Certificate

**For production with domain name:**

```bash
apt install certbot python3-certbot-nginx
certbot --nginx -d yourdomain.com
```

**For now (IP only), SSL is optional.**

---

## 📊 Monitoring Commands

```bash
# Check API status
pm2 status

# View logs
pm2 logs supplement-api

# Restart server
pm2 restart supplement-api

# Check database
sudo -u postgres psql -d supplement_db -c "SELECT COUNT(*) FROM users;"

# Check Nginx
systemctl status nginx
```

---

## 🆘 Troubleshooting

**If server doesn't start:**
```bash
pm2 logs supplement-api --lines 50
```

**If database connection fails:**
```bash
sudo -u postgres psql -c "\l"  # List databases
sudo systemctl restart postgresql
```

**If Nginx error:**
```bash
nginx -t  # Test config
tail -f /var/log/nginx/error.log
```

---

## ✅ Success Criteria

- [ ] Files uploaded to VPS
- [ ] Setup script completed
- [ ] .env configured with secure passwords
- [ ] npm dependencies installed
- [ ] PostgreSQL running
- [ ] API server started with PM2
- [ ] Nginx configured as reverse proxy
- [ ] Health check returns 200 OK
- [ ] User registration works
- [ ] Database tables created

---

**When all steps are complete, the API will be live at:**
- **HTTP:** http://145.223.96.213/api
- **Health:** http://145.223.96.213/health

🎉 **Ready to connect React Native app!**
