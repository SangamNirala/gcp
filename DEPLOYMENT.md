# AdaptiLearn - Deployment Guide

## Local Development

### Prerequisites
- Node.js 20+
- MongoDB (local or Atlas)
- Google Gemini API key

### Setup
```bash
# Install dependencies
npm install

# Configure environment
# Edit .env file with your settings

# Seed database
npm run seed

# Start development server
npm run dev
```

Server runs on http://localhost:3000

## Production Deployment

### Option 1: Traditional VPS (DigitalOcean, AWS EC2, etc.)

#### 1. Server Setup
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install MongoDB (or use Atlas)
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod

# Install PM2 for process management
sudo npm install -g pm2
```

#### 2. Deploy Application
```bash
# Clone repository
git clone <your-repo-url>
cd adaptlearn-backend

# Install dependencies
npm install

# Build TypeScript
npm run build

# Configure environment
nano .env
# Set production values:
# NODE_ENV=production
# MONGODB_URI=mongodb://localhost:27017/adaptlearn
# GEMINI_API_KEY=your_key
# PORT=3000

# Seed database
npm run seed

# Start with PM2
pm2 start dist/index.js --name adaptlearn
pm2 save
pm2 startup
```

#### 3. Setup Nginx Reverse Proxy
```bash
sudo apt install -y nginx

# Create Nginx config
sudo nano /etc/nginx/sites-available/adaptlearn
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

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

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/adaptlearn /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Setup SSL with Let's Encrypt
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

#### 4. Firewall Configuration
```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### Option 2: Heroku

#### 1. Prepare Application
```bash
# Create Procfile
echo "web: node dist/index.js" > Procfile

# Ensure build script in package.json
# "heroku-postbuild": "npm run build"
```

#### 2. Deploy
```bash
# Login to Heroku
heroku login

# Create app
heroku create adaptlearn-backend

# Add MongoDB addon
heroku addons:create mongolab:sandbox

# Set environment variables
heroku config:set GEMINI_API_KEY=your_key
heroku config:set NODE_ENV=production

# Deploy
git push heroku main

# Seed database
heroku run npm run seed

# Open app
heroku open
```

### Option 3: Google Cloud Run

#### 1. Create Dockerfile
```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["node", "dist/index.js"]
```

#### 2. Create .dockerignore
```
node_modules
dist
.env
.git
*.md
```

#### 3. Deploy to Cloud Run
```bash
# Install gcloud CLI
# https://cloud.google.com/sdk/docs/install

# Login
gcloud auth login

# Set project
gcloud config set project YOUR_PROJECT_ID

# Build and deploy
gcloud run deploy adaptlearn-backend \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=your_key,MONGODB_URI=your_mongodb_uri

# Seed database (one-time)
gcloud run jobs create seed-db \
  --image gcr.io/YOUR_PROJECT_ID/adaptlearn-backend \
  --command npm,run,seed \
  --set-env-vars MONGODB_URI=your_mongodb_uri

gcloud run jobs execute seed-db
```

### Option 4: Docker Compose (Local/VPS)

#### docker-compose.yml
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/adaptlearn
      - GEMINI_API_KEY=${GEMINI_API_KEY}
    depends_on:
      - mongo
    restart: unless-stopped

  mongo:
    image: mongo:7
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db
    restart: unless-stopped

volumes:
  mongo-data:
```

#### Deploy
```bash
# Create .env file with GEMINI_API_KEY

# Start services
docker-compose up -d

# Seed database
docker-compose exec app npm run seed

# View logs
docker-compose logs -f app
```

## Database Options

### MongoDB Atlas (Recommended for Production)

1. Create account at https://www.mongodb.com/cloud/atlas
2. Create cluster (M0 free tier available)
3. Configure network access (allow your server IP)
4. Create database user
5. Get connection string
6. Update MONGODB_URI in .env

**Connection String Format:**
```
mongodb+srv://username:password@cluster.mongodb.net/adaptlearn?retryWrites=true&w=majority
```

### Local MongoDB

```bash
# Ubuntu/Debian
sudo apt install mongodb

# macOS
brew install mongodb-community

# Windows
# Download from https://www.mongodb.com/try/download/community
```

## Environment Variables

### Required
```env
GEMINI_API_KEY=your_gemini_api_key
MONGODB_URI=your_mongodb_connection_string
```

### Optional
```env
PORT=3000
NODE_ENV=production
ALLOWED_ORIGINS=https://your-frontend.com
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
LOG_LEVEL=info
```

## Monitoring & Logging

### PM2 Monitoring
```bash
# View logs
pm2 logs adaptlearn

# Monitor resources
pm2 monit

# View status
pm2 status

# Restart
pm2 restart adaptlearn

# Stop
pm2 stop adaptlearn
```

### Application Logs
Logs are written to stdout/stderr. Configure log aggregation:

**Option 1: PM2 Logs**
```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

**Option 2: Winston (Add to project)**
```bash
npm install winston
```

### Health Monitoring
Setup monitoring service to ping:
```
GET https://your-domain.com/api/health
```

Expected response:
```json
{
  "success": true,
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Backup Strategy

### MongoDB Backup
```bash
# Manual backup
mongodump --uri="mongodb://localhost:27017/adaptlearn" --out=/backup/$(date +%Y%m%d)

# Automated daily backup (crontab)
0 2 * * * mongodump --uri="mongodb://localhost:27017/adaptlearn" --out=/backup/$(date +\%Y\%m\%d)
```

### MongoDB Atlas Backup
- Automatic backups enabled by default
- Configure backup schedule in Atlas dashboard
- Point-in-time recovery available

## Scaling Considerations

### Horizontal Scaling
- Deploy multiple instances behind load balancer
- Use MongoDB Atlas for shared database
- Implement Redis for session storage (future)

### Vertical Scaling
- Increase server resources (CPU, RAM)
- Optimize MongoDB indexes
- Enable MongoDB connection pooling

### Load Balancing
```nginx
upstream adaptlearn {
    server 127.0.0.1:3000;
    server 127.0.0.1:3001;
    server 127.0.0.1:3002;
}

server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://adaptlearn;
    }
}
```

## Security Checklist

- [ ] Use HTTPS (SSL certificate)
- [ ] Set secure environment variables
- [ ] Configure CORS properly
- [ ] Enable rate limiting
- [ ] Keep dependencies updated
- [ ] Use strong MongoDB credentials
- [ ] Restrict MongoDB network access
- [ ] Enable MongoDB authentication
- [ ] Regular security audits
- [ ] Monitor for suspicious activity

## Performance Optimization

### Database Indexes
Already created in models, verify:
```javascript
// User
userId: indexed

// Topic
slug: indexed
domain: indexed

// TopicProgress
userId + topicId: compound unique index

// Session
userId: indexed
topicId: indexed

// Message
sessionId: indexed

// Assessment
userId: indexed
topicId: indexed
```

### Caching (Future Enhancement)
```bash
# Install Redis
sudo apt install redis-server

# Node.js Redis client
npm install redis
```

## Troubleshooting

### Server Won't Start
```bash
# Check logs
pm2 logs adaptlearn

# Check port availability
sudo lsof -i :3000

# Check MongoDB connection
mongo --eval "db.adminCommand('ping')"
```

### High Memory Usage
```bash
# Check Node.js memory
pm2 monit

# Increase Node.js memory limit
pm2 start dist/index.js --name adaptlearn --node-args="--max-old-space-size=2048"
```

### Gemini API Errors
- Verify API key is correct
- Check API quota/limits
- Review error logs for specific error codes
- Implement exponential backoff (already included)

### Database Connection Issues
- Verify MongoDB is running
- Check connection string format
- Verify network access (Atlas)
- Check firewall rules

## Maintenance

### Regular Tasks
- Update dependencies monthly
- Review and rotate logs weekly
- Monitor disk space
- Check error rates
- Review API usage/costs
- Backup database regularly

### Updates
```bash
# Update dependencies
npm update

# Rebuild
npm run build

# Restart
pm2 restart adaptlearn
```

## Support & Resources

- MongoDB Atlas: https://www.mongodb.com/cloud/atlas
- Google Gemini API: https://ai.google.dev/
- PM2 Documentation: https://pm2.keymetrics.io/
- Node.js Best Practices: https://github.com/goldbergyoni/nodebestpractices

## Cost Estimation

### Free Tier (Development)
- MongoDB Atlas: M0 (512MB) - Free
- Gemini API: Free tier available
- Hosting: Local development - Free
**Total: $0/month**

### Small Production
- MongoDB Atlas: M10 (2GB) - $57/month
- Gemini API: Pay-as-you-go (~$10-50/month)
- VPS: DigitalOcean Droplet - $12/month
**Total: ~$80-120/month**

### Medium Production
- MongoDB Atlas: M30 (8GB) - $250/month
- Gemini API: ~$100-200/month
- VPS: Multiple instances - $50/month
- Load Balancer - $10/month
**Total: ~$410-510/month**

## Conclusion

Choose deployment option based on:
- **Development**: Local or Docker Compose
- **MVP/Demo**: Heroku or Google Cloud Run
- **Production**: VPS with PM2 or Google Cloud Run
- **Enterprise**: Kubernetes on GKE

Always use MongoDB Atlas for production databases and implement proper monitoring and backup strategies.
