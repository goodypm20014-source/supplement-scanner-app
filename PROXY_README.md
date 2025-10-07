# Proxy Server за Backend API

## Защо се нуждаем от proxy?

React Native приложенията в Vibecode среда (или iOS simulator) често не могат директно да достигнат външни HTTP endpoints поради:
- iOS App Transport Security (ATS) ограничения
- Network isolation в development среда
- CORS политики

## Решение: Локален Proxy Сървър

Proxy сървърът работи на `localhost:3001` и препраща всички заявки към backend API на `145.223.96.213`.

```
React Native App → localhost:3001 → 145.223.96.213 (Backend)
     (iPhone)       (Proxy Server)   (VPS Server)
```

## Как да използваш

### 1. Стартиране на proxy

```bash
./start-proxy.sh
```

Или ръчно:

```bash
node proxy-server.js
```

### 2. Проверка че работи

```bash
curl http://localhost:3001/health
# Трябва да върне: {"status":"ok","timestamp":"..."}
```

### 3. Рестартиране на React Native app

Vibecode автоматично ще презареди апликацията, която сега ще използва proxy-то.

## Архитектура

```javascript
// React Native Code
fetch('http://localhost:3001/api/posts')
  ↓
// Proxy Server (proxy-server.js)
http.request('http://145.223.96.213/api/posts')
  ↓
// Backend API
Express server отговаря с данни
  ↓
// Proxy препраща отговора
  ↓
// React Native получава данните
```

## Logs

Виж логовете на proxy-то:

```bash
tail -f /tmp/proxy.log
```

## Спиране на proxy

```bash
pkill -f "proxy-server.js"
```

## Troubleshooting

### Proxy не стартира

```bash
# Провери дали портът е свободен
netstat -tuln | grep 3001

# Ако е зает, убий процеса
lsof -ti:3001 | xargs kill -9
```

### React Native не може да достигне proxy

```bash
# Провери че proxy-то работи
curl http://localhost:3001/health

# Провери че backend-ът е достъпен
curl http://145.223.96.213/health
```

### Proxy логове показват грешки

```bash
# Виж пълните логове
cat /tmp/proxy.log

# Рестартирай proxy-то
./start-proxy.sh
```

## Production

В production режим, апликацията директно ще използва backend API без proxy:

```javascript
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3001/api'     // Development: proxy
  : 'http://145.223.96.213/api';    // Production: direct
```

---

**Статус:** ✅ Proxy работи и е готов за използване!
