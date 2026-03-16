# Deployment Guide

## Prerequisites

Before deploying, ensure you have:
- Node.js 20+ installed
- Git repository set up
- Backend API deployed and accessible
- Domain name configured (optional but recommended)

## Frontend Deployment Options

### Option 1: Vercel (Recommended)

**Pros:**
- Free hosting
- Automatic HTTPS
- Easy deployment
- Built-in CI/CD
- Fast CDN

**Steps:**

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel:**
   ```bash
   vercel login
   ```

3. **Build for production:**
   ```bash
   cd frontend
   npm run build
   ```

4. **Deploy:**
   ```bash
   vercel --prod
   ```

5. **Configure environment variables in Vercel Dashboard:**
   - Go to project settings
   - Add `VITE_API_URL` with your backend API URL
   - Example: `https://your-backend-api.com/api`

6. **Custom domain (optional):**
   - Add your domain in Vercel dashboard
   - Update DNS records

### Option 2: Netlify

**Steps:**

1. **Install Netlify CLI:**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login:**
   ```bash
   netlify login
   ```

3. **Initialize:**
   ```bash
   netlify init
   ```

4. **Deploy:**
   ```bash
   npm run build
   netlify deploy --prod --dir=dist
   ```

5. **Configure environment variables:**
   ```bash
   netlify env:set VITE_API_URL https://your-api.com/api
   ```

### Option 3: Docker

**Create `Dockerfile` in `frontend/` directory:**

```dockerfile
# Build stage
FROM node:20-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

**Create `nginx.conf`:**

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Enable gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;

    # SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Security headers
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
```

**Build and run:**

```bash
# Build image
docker build -t renwuguihua-frontend .

# Run container
docker run -p 80:80 -e VITE_API_URL=https://your-api.com/api renwuguihua-frontend
```

### Option 4: Static Hosting (AWS S3 + CloudFront)

**Steps:**

1. **Build the application:**
   ```bash
   npm run build
   ```

2. **Upload to S3:**
   ```bash
   aws s3 sync dist/ s3://your-bucket-name --delete
   ```

3. **Configure CloudFront:**
   - Create distribution pointing to S3
   - Add custom domain
   - Configure SSL certificate

4. **Set up caching rules:**
   - Cache `/assets/*` for 1 year
   - Cache `/index.html` for 1 hour

## Backend Deployment

### Option 1: Railway (Recommended)

**Steps:**

1. **Install Railway CLI:**
   ```bash
   npm install -g @railway/cli
   ```

2. **Login and deploy:**
   ```bash
   railway login
   railway init
   railway up
   ```

3. **Configure environment variables in Railway dashboard:**
   ```
   DATABASE_URL=your_postgres_connection_string
   REDIS_URL=your_redis_connection_string
   JWT_ACCESS_SECRET=your_secret_key
   JWT_REFRESH_SECRET=your_refresh_secret
   FRONTEND_URL=https://your-frontend-domain.com
   NODE_ENV=production
   ```

### Option 2: Render

**Steps:**

1. **Connect GitHub repository to Render**

2. **Configure build settings:**
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`

3. **Add environment variables**

### Option 3: Self-hosted (VPS)

**Steps:**

1. **Set up server:**
   ```bash
   # Install dependencies
   sudo apt update
   sudo apt install -y nodejs npm postgresql redis-server nginx

   # Clone repository
   git clone your-repo-url
   cd renwuguihua/backend

   # Install dependencies
   npm install --production

   # Set up environment
   cp .env.example .env
   nano .env  # Edit with your values

   # Run database migrations
   npx prisma migrate deploy

   # Start with PM2
   npm install -g pm2
   pm2 start npm --name "renwuguihua-backend" -- start
   pm2 save
   pm2 startup
   ```

2. **Configure Nginx reverse proxy:**
   ```nginx
   server {
       listen 80;
       server_name api.yourdomain.com;

       location / {
           proxy_pass http://localhost:3001;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

3. **Enable HTTPS with Let's Encrypt:**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d api.yourdomain.com
   ```

## Database Setup

### PostgreSQL

**Local Development:**
```bash
# Using Docker
docker run --name postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15

# Or install locally
sudo apt install postgresql
```

**Production (Railway/Render/Supabase):**
- Use managed PostgreSQL service
- Get connection string
- Add to environment variables

**Run Migrations:**
```bash
cd backend
npx prisma migrate deploy
```

### Redis

**Local Development:**
```bash
# Using Docker
docker run --name redis -p 6379:6379 -d redis:alpine

# Or install locally
sudo apt install redis-server
sudo systemctl start redis
```

**Production:**
- Use managed Redis (Upstash, Railway, Render)
- Add REDIS_URL to environment variables

## CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Install and Build Frontend
        run: |
          cd frontend
          npm ci
          npm run build

      - name: Deploy to Vercel
        run: |
          npm install -g vercel
          vercel --prod --token=${{ secrets.VERCEL_TOKEN }}

  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Install and Build Backend
        run: |
          cd backend
          npm ci
          npm run build

      - name: Deploy to Railway
        run: |
          npm install -g @railway/cli
          railway login --token=${{ secrets.RAILWAY_TOKEN }}
          railway up
```

## Environment Variables Checklist

### Frontend:
- [ ] `VITE_API_URL` - Backend API URL
- [ ] `VITE_APP_NAME` - Application name
- [ ] `VITE_APP_URL` - Frontend URL (for CORS)

### Backend:
- [ ] `DATABASE_URL` - PostgreSQL connection string
- [ ] `REDIS_URL` - Redis connection string
- [ ] `JWT_ACCESS_SECRET` - Secret for access tokens
- [ ] `JWT_REFRESH_SECRET` - Secret for refresh tokens
- [ ] `FRONTEND_URL` - Frontend URL (for CORS)
- [ ] `NODE_ENV` - Set to "production"
- [ ] `PORT` - Server port (default: 3001)

## Post-Deployment Checklist

### Security:
- [ ] HTTPS enabled
- [ ] Security headers configured
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Environment variables set
- [ ] Secrets not in code

### Functionality:
- [ ] Test user registration
- [ ] Test user login
- [ ] Test token refresh
- [ ] Test all CRUD operations
- [ ] Test file uploads
- [ ] Test error handling

### Performance:
- [ ] CDN configured (if using)
- [ ] Caching enabled
- [ ] Gzip compression on
- [ ] Images optimized
- [ ] Code splitting working

### Monitoring:
- [ ] Error tracking set up
- [ ] Analytics configured
- [ ] Uptime monitoring
- [ ] Log aggregation

## Troubleshooting

### Common Issues:

**1. CORS errors:**
- Check FRONTEND_URL in backend
- Verify CORS configuration
- Ensure both use HTTPS (or both HTTP)

**2. Token not working:**
- Clear browser cookies
- Check JWT_SECRET matches
- Verify token expiration times

**3. Build failures:**
- Check Node.js version
- Clear node_modules and reinstall
- Verify all dependencies installed

**4. Deployment errors:**
- Check environment variables
- Review build logs
- Verify database connectivity

## Maintenance

**Regular Tasks:**
- Update dependencies monthly
- Review and rotate secrets
- Monitor disk usage
- Check database performance
- Review error logs
- Update SSL certificates

**Backup Strategy:**
- Daily database backups
- Keep backups for 30 days
- Test restore process
- Store backups off-site
