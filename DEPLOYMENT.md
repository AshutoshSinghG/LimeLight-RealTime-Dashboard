# Deployment Guide

## Local Development Setup

### Prerequisites
- Node.js 14+ installed
- Modern web browser

### Steps

1. **Start Backend Server:**
```bash
cd backend
node server.js
```

2. **Serve Frontend:**
```bash
cd frontend

# Python 3
python -m http.server 3000

# OR Node.js
npx http-server -p 3000

# OR just open index.html directly in browser
```

3. **Access:** `http://localhost:3000`

---

## Cloud Deployment

### Option 1: Vercel (Recommended) ⭐

**Easiest deployment with automatic HTTPS and CDN**

```bash
# Install Vercel CLI
npm install -g vercel

# Create vercel.json in project root
```

**vercel.json:**
```json
{
  "version": 2,
  "builds": [
    {
      "src": "backend/server.js",
      "use": "@vercel/node"
    },
    {
      "src": "frontend/*",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    { "src": "/stream", "dest": "backend/server.js" },
    { "src": "/replay", "dest": "backend/server.js" },
    { "src": "/health", "dest": "backend/server.js" },
    { "src": "/(.*)", "dest": "frontend/$1" }
  ]
}
```

```bash
# Deploy
vercel deploy --prod
```

**Update frontend/app.js:**
```javascript
const CONFIG = {
  SERVER_URL: '', // Empty string for same origin
  // ... rest of config
};
```

---

### Option 2: Netlify

**Create netlify.toml:**
```toml
[build]
  functions = "netlify/functions"
  publish = "frontend"

[[redirects]]
  from = "/stream"
  to = "/.netlify/functions/stream"
  status = 200

[[redirects]]
  from = "/replay"
  to = "/.netlify/functions/replay"
  status = 200
```

**Move server logic to functions:**
```bash
mkdir -p netlify/functions
# Create stream.js and replay.js serverless functions
```

```bash
# Deploy
netlify deploy --prod
```

---

### Option 3: Railway

**Create railway.json:**
```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "node backend/server.js",
    "healthcheckPath": "/health"
  }
}
```

**Add package.json in root:**
```json
{
  "name": "limelight-dashboard",
  "scripts": {
    "start": "node backend/server.js"
  }
}
```

```bash
# Deploy
railway up
```

---

### Option 4: Heroku

**Create Procfile:**
```
web: node backend/server.js
```

**Update server.js for port:**
```javascript
const PORT = process.env.PORT || 8080;
```

```bash
# Deploy
heroku create limelight-dashboard
git push heroku main
```

---

### Option 5: Self-Hosted

**Using PM2 (Process Manager):**

```bash
# Install PM2
npm install -g pm2

# Start server
pm2 start backend/server.js --name limelight-server

# Setup Nginx reverse proxy
```

**Nginx config:**
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        root /path/to/frontend;
        try_files $uri $uri/ /index.html;
    }

    location /stream {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header X-Accel-Buffering no;
        proxy_cache off;
    }

    location /replay {
        proxy_pass http://localhost:8080;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header X-Accel-Buffering no;
        proxy_cache off;
    }
}
```

---

## Environment Configuration

### Backend Environment Variables

```bash
# .env file
PORT=8080
NODE_ENV=production
DATA_PATH=./data/device_stream_20min.jsonl
```

### Frontend Environment Switching

**config.js (create new file):**
```javascript
const ENV = {
  development: {
    SERVER_URL: 'http://localhost:8080'
  },
  production: {
    SERVER_URL: 'https://api.yourdomain.com'
  }
};

const CONFIG = ENV[process.env.NODE_ENV || 'development'];
```

---

## CORS Configuration

### Production CORS (backend/server.js)

```javascript
const ALLOWED_ORIGINS = [
  'https://yourdomain.com',
  'https://www.yourdomain.com'
];

const corsHeaders = {
  'Access-Control-Allow-Origin': req.headers.origin && 
    ALLOWED_ORIGINS.includes(req.headers.origin) 
      ? req.headers.origin 
      : ALLOWED_ORIGINS[0],
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};
```

---

## SSL/HTTPS Setup

### Let's Encrypt (Free SSL)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d yourdomain.com

# Auto-renewal
sudo certbot renew --dry-run
```

---

## Performance Optimization

### Backend
- Enable gzip compression
- Add caching headers for static assets
- Use CDN for Chart.js
- Implement connection pooling

### Frontend
- Minify CSS/JS for production
- Enable browser caching
- Lazy load Chart.js
- Use service worker for offline support

---

## Monitoring

### Health Checks

```bash
# Check backend
curl http://localhost:8080/health

# Expected response
{"status":"healthy","timestamp":"...","records":1201}
```

### Logging

```javascript
// Add to server.js
const fs = require('fs');
const accessLog = fs.createWriteStream('./access.log', { flags: 'a' });

// Log all requests
server.on('request', (req) => {
  accessLog.write(`${new Date().toISOString()} ${req.method} ${req.url}\n`);
});
```

---

## Troubleshooting

### Issue: SSE Connection Fails

**Solution:**
- Check CORS headers
- Verify server is running
- Check firewall/security groups
- Ensure `Content-Type: text/event-stream`

### Issue: Charts Don't Load

**Solution:**
- Verify Chart.js CDN is accessible
- Check browser console for errors
- Ensure data is being received

### Issue: High Memory Usage

**Solution:**
- Reduce BUFFER_SIZE in app.js
- Clear browser cache
- Check for memory leaks in DevTools

---

## Security Checklist

- [ ] Enable HTTPS in production
- [ ] Configure proper CORS origins
- [ ] Add rate limiting
- [ ] Sanitize user inputs
- [ ] Keep dependencies updated
- [ ] Use environment variables for secrets
- [ ] Implement CSP headers
- [ ] Enable security headers (Helmet.js)

---

## Production Checklist

- [ ] Test on all target browsers
- [ ] Run Lighthouse audit (score ≥90)
- [ ] Verify responsive design
- [ ] Test with slow network (throttling)
- [ ] Check accessibility with screen reader
- [ ] Verify error handling
- [ ] Test SSE reconnection
- [ ] Validate CSV export
- [ ] Check all insights trigger correctly
- [ ] Monitor memory usage over time

---

**Deployment complete! 🎉**

Your dashboard should now be live and accessible to users.
