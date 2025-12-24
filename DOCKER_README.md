# Docker & Deployment Setup

This document explains the Docker configuration and deployment options for AdaptiLearn.

## 📦 Files Overview

- **Dockerfile** - Multi-stage build for production deployment
- **docker-compose.yml** - Local development with MongoDB
- **.dockerignore** - Files excluded from Docker build
- **cloudbuild.yaml** - Google Cloud Build configuration
- **.gcloudignore** - Files excluded from Cloud deployment
- **deploy.sh / deploy.ps1** - Automated deployment scripts

## 🚀 Quick Start Options

### Option 1: Local Docker Testing

```bash
# Build the image
docker build -t adaptlearn:local .

# Run with environment variables
docker run -p 3000:3000 \
  -e GEMINI_API_KEY="your_key" \
  -e MONGODB_URI="mongodb://host.docker.internal:27017/adaptlearn" \
  -e NODE_ENV=production \
  adaptlearn:local
```

### Option 2: Docker Compose (Recommended for Local)

```bash
# Create .env file
echo "GEMINI_API_KEY=your_key_here" > .env

# Start all services (app + MongoDB)
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

### Option 3: Deploy to Google Cloud Run

```bash
# For Linux/Mac
chmod +x deploy.sh
./deploy.sh

# For Windows PowerShell
.\deploy.ps1
```

## 🏗️ Docker Architecture

### Multi-Stage Build

The Dockerfile uses a 3-stage build process:

1. **Frontend Builder** - Builds React app
2. **Backend Builder** - Compiles TypeScript
3. **Production** - Minimal runtime image

### Image Size Optimization

- Uses `node:20-alpine` (small base image)
- Multi-stage build (only production artifacts)
- Production dependencies only
- Cleaned npm cache

Expected image size: ~200-300 MB

## 🔧 Environment Variables

### Required
- `GEMINI_API_KEY` - Google Gemini API key
- `MONGODB_URI` - MongoDB connection string
- `NODE_ENV` - Set to "production"
- `PORT` - Server port (default: 3000)

### Optional
- `ALLOWED_ORIGINS` - CORS origins (default: *)
- `RATE_LIMIT_WINDOW_MS` - Rate limit window
- `RATE_LIMIT_MAX_REQUESTS` - Max requests per window
- `LOG_LEVEL` - Logging level (info, debug, error)

## 🔐 Security Features

- Non-root user (nodejs:1001)
- Minimal base image (Alpine Linux)
- Production dependencies only
- Health checks enabled
- Secrets management (Google Secret Manager)

## 📊 Health Checks

The container includes health checks:

```bash
# Docker health check
docker ps  # Shows health status

# Manual health check
curl http://localhost:3000/api/health
```

## 🐛 Troubleshooting

### Build Fails

```bash
# Check Docker version
docker --version  # Should be 20.10+

# Clean build cache
docker builder prune

# Rebuild without cache
docker build --no-cache -t adaptlearn:local .
```

### Container Won't Start

```bash
# View logs
docker logs <container_id>

# Common issues:
# 1. Missing GEMINI_API_KEY
# 2. Invalid MONGODB_URI
# 3. Port 3000 already in use
```

### MongoDB Connection Issues

```bash
# For local MongoDB on host machine
# Use: host.docker.internal instead of localhost
MONGODB_URI=mongodb://host.docker.internal:27017/adaptlearn

# For MongoDB Atlas
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/adaptlearn
```

## 📈 Performance Tuning

### Memory Limits

```bash
# Run with memory limit
docker run -m 512m adaptlearn:local

# Cloud Run (in cloudbuild.yaml)
--memory 1Gi
```

### CPU Limits

```bash
# Run with CPU limit
docker run --cpus="1.0" adaptlearn:local

# Cloud Run (in cloudbuild.yaml)
--cpu 1
```

## 🔄 CI/CD Integration

### GitHub Actions Example

```yaml
name: Deploy to Cloud Run

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - uses: google-github-actions/setup-gcloud@v1
        with:
          service_account_key: ${{ secrets.GCP_SA_KEY }}
          project_id: ${{ secrets.GCP_PROJECT_ID }}
      
      - name: Deploy
        run: gcloud builds submit --config cloudbuild.yaml
```

## 📝 Best Practices

1. **Use Secret Manager** for sensitive data
2. **Enable HTTPS** (automatic with Cloud Run)
3. **Set resource limits** to control costs
4. **Monitor logs** regularly
5. **Update dependencies** periodically
6. **Use health checks** for reliability
7. **Implement rate limiting** for API protection

## 🌐 Production Checklist

- [ ] MongoDB Atlas cluster created
- [ ] Gemini API key obtained
- [ ] Google Cloud project created
- [ ] Secrets created in Secret Manager
- [ ] Docker image builds successfully
- [ ] Health check passes
- [ ] Database seeded with topics
- [ ] CORS configured for your domain
- [ ] Rate limiting configured
- [ ] Monitoring and alerts set up

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Cloud Run Documentation](https://cloud.google.com/run/docs)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- [Google Secret Manager](https://cloud.google.com/secret-manager)

## 🆘 Support

For deployment issues:
1. Check container logs
2. Verify environment variables
3. Test MongoDB connection
4. Validate Gemini API key
5. Review Cloud Run logs

---

**Ready to deploy?** Follow the [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for step-by-step instructions!
