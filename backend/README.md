# Backend API за Supplement Social Network

## Deployment на Hostinger VPS

### 1. Първоначален Setup

Свържете се към сървъра:
```bash
ssh root@145.223.96.213
```

Копирайте и изпълнете setup скрипта:
```bash
# Upload server-setup.sh to server
scp server-setup.sh root@145.223.96.213:/root/

# Run it
chmod +x server-setup.sh
./server-setup.sh
```

### 2. Deploy Backend

```bash
# Clone или copy backend кода
cd /var/www/supplement-api

# Copy backend files
scp -r backend/* root@145.223.96.213:/var/www/supplement-api/

# Install dependencies
cd /var/www/supplement-api
npm install

# Create .env file
cp .env.example .env
nano .env  # Edit with your settings

# Start with PM2
pm2 start src/server.js --name supplement-api
pm2 save
pm2 startup
```

### 3. Configure Nginx

```bash
nano /etc/nginx/sites-available/supplement-api
```

Paste:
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
    }
}
```

Enable:
```bash
ln -s /etc/nginx/sites-available/supplement-api /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

### 4. Test API

```bash
# Health check
curl http://145.223.96.213/health

# Register user
curl -X POST http://145.223.96.213/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"test123"}'
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login

### Posts (Feed)
- `GET /api/posts` - Get all posts (public)
- `POST /api/posts` - Create post (auth required)
- `PUT /api/posts/:id` - Update post (auth required)
- `DELETE /api/posts/:id` - Delete post (auth required)
- `POST /api/posts/:id/like` - Like post (auth required)
- `DELETE /api/posts/:id/like` - Unlike post (auth required)
- `POST /api/posts/:id/comments` - Add comment (auth required)

## Database Schema

### Users
```sql
- id (UUID)
- name (STRING)
- email (STRING, unique)
- password (STRING, hashed)
- tier (ENUM: guest, free, premium)
- rating (FLOAT)
- timestamps
```

### Posts
```sql
- id (UUID)
- userId (FK to Users)
- content (TEXT)
- type (ENUM: supplement, text, stack)
- supplementName (STRING, nullable)
- brand (STRING, nullable)
- rating (FLOAT, nullable, 0-5)
- category (ENUM: vitamins, proteins, probiotics, herbs, other)
- likesCount (INTEGER)
- commentsCount (INTEGER)
- timestamps
```

### Comments
```sql
- id (UUID)
- postId (FK to Posts)
- userId (FK to Users)
- content (TEXT)
- imageUri (STRING, nullable)
- timestamps
```

### Likes
```sql
- id (UUID)
- postId (FK to Posts)
- userId (FK to Users)
- timestamps
- UNIQUE(postId, userId)
```

## PM2 Commands

```bash
pm2 status              # Check status
pm2 logs supplement-api # View logs
pm2 restart supplement-api
pm2 stop supplement-api
pm2 delete supplement-api
```

## Security Notes

1. Change JWT_SECRET in .env
2. Change PostgreSQL password
3. Setup SSL certificate (Let's Encrypt):
   ```bash
   apt install certbot python3-certbot-nginx
   certbot --nginx -d yourdomain.com
   ```
4. Enable firewall (UFW already configured)
5. Regular backups:
   ```bash
   pg_dump supplement_db > backup.sql
   ```
