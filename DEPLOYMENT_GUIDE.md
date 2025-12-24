# AdaptiLearn - Google Cloud Deployment Guide

This guide will help you deploy AdaptiLearn to Google Cloud Platform using Cloud Run and MongoDB Atlas.

## Prerequisites

1. **Google Cloud Account** with billing enabled
2. **Google Cloud SDK (gcloud)** installed locally
3. **Docker** installed locally (for testing)
4. **MongoDB Atlas** account (free tier available)
5. **Gemini API Key** from Google AI Studio

## Architecture

- **Frontend**: Built and served as static files from the backend
- **Backend**: Node.js/Express API running on Cloud Run
- **Database**: MongoDB Atlas (managed cloud database)
- **Container Registry**: Google Container Registry (GCR)

---

## Step 1: Setup MongoDB Atlas

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user with password
4. Whitelist all IPs (0.0.0.0/0) for Cloud Run access
5. Get your connection string:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/adaptlearn
   ```

---

## Step 2: Setup Google Cloud Project

### 2.1 Create and Configure Project

```bash
# Login to Google Cloud
gcloud auth login

# Create a new project (or use existing)
gcloud projects create adaptlearn-prod --name="AdaptiLearn Production"

# Set the project
gcloud config set project adaptlearn-prod

# Enable required APIs
gcloud services enable \
  cloudbuild.googleapis.com \
  run.googleapis.com \
  containerregistry.googleapis.com \
  secretmanager.googleapis.com
```

### 2.2 Create Secrets

```bash
# Create Gemini API Key secret
echo -n "YOUR_GEMINI_API_KEY" | gcloud secrets create GEMINI_API_KEY \
  --data-file=- \
  --replication-policy="automatic"

# Create MongoDB URI secret
echo -n "mongodb+srv://username:password@cluster.mongodb.net/adaptlearn" | \
  gcloud secrets create MONGODB_URI \
  --data-file=- \
  --replication-policy="automatic"

# Grant Cloud Run access to secrets
PROJECT_NUMBER=$(gcloud projects describe adaptlearn-prod --format="value(projectNumber)")

gcloud secrets add-iam-policy-binding GEMINI_API_KEY \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"

gcloud secrets add-iam-policy-binding MONGODB_URI \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

---

## Step 3: Local Testing with Docker

### 3.1 Test Docker Build

```bash
# Build the Docker image
docker build -t adaptlearn:test .

# Run locally
docker run -p 3000:3000 \
  -e GEMINI_API_KEY="your_key" \
  -e MONGODB_URI="your_mongodb_uri" \
  -e NODE_ENV=production \
  adaptlearn:test
```

### 3.2 Test with Docker Compose

```bash
# Create .env file with your Gemini API key
echo "GEMINI_API_KEY=your_key_here" > .env

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

---

## Step 4: Deploy to Cloud Run

### Option A: Using Cloud Build (Recommended)

```bash
# Submit build to Cloud Build
gcloud builds submit --config cloudbuild.yaml

# The cloudbuild.yaml will:
# 1. Build the Docker image
# 2. Push to Container Registry
# 3. Deploy to Cloud Run
```

### Option B: Manual Deployment

```bash
# Build and push image
docker build -t gcr.io/adaptlearn-prod/adaptlearn:latest .
docker push gcr.io/adaptlearn-prod/adaptlearn:latest

# Deploy to Cloud Run
gcloud run deploy adaptlearn \
  --image gcr.io/adaptlearn-prod/adaptlearn:latest \
  --region us-central1 \
  --platform managed \
  --allow-unauthenticated \
  --port 3000 \
  --memory 1Gi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 10 \
  --set-env-vars NODE_ENV=production,PORT=3000 \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest,MONGODB_URI=MONGODB_URI:latest
```

---

## Step 5: Seed the Database

After deployment, seed your database with topics:

```bash
# Get the Cloud Run service URL
SERVICE_URL=$(gcloud run services describe adaptlearn --region us-central1 --format 'value(status.url)')

# SSH into a Cloud Run instance or use Cloud Shell
gcloud run services proxy adaptlearn --region us-central1

# In another terminal, run the seed script
curl -X POST $SERVICE_URL/api/seed
```

Or manually trigger seeding by accessing:
```
https://your-service-url.run.app/api/seed
```

---

## Step 6: Configure Custom Domain (Optional)

```bash
# Map custom domain
gcloud run domain-mappings create \
  --service adaptlearn \
  --domain your-domain.com \
  --region us-central1

# Follow the instructions to update your DNS records
```

---

## Step 7: Setup CI/CD (Optional)

### Connect GitHub Repository

```bash
# Install Cloud Build GitHub App
# Go to: https://github.com/apps/google-cloud-build

# Create trigger
gcloud builds triggers create github \
  --repo-name=your-repo \
  --repo-owner=your-username \
  --branch-pattern="^main$" \
  --build-config=cloudbuild.yaml
```

---

## Monitoring and Logs

### View Logs
```bash
# View Cloud Run logs
gcloud run services logs read adaptlearn --region us-central1 --limit 50

# Stream logs
gcloud run services logs tail adaptlearn --region us-central1
```

### View Metrics
```bash
# Open Cloud Console
gcloud run services describe adaptlearn --region us-central1
```

Or visit: https://console.cloud.google.com/run

---

## Environment Variables Reference

| Variable | Description | Required |
|----------|-------------|----------|
| `NODE_ENV` | Environment (production) | Yes |
| `PORT` | Server port (3000) | Yes |
| `MONGODB_URI` | MongoDB connection string | Yes |
| `GEMINI_API_KEY` | Google Gemini API key | Yes |
| `ALLOWED_ORIGINS` | CORS origins (* or specific domain) | No |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window (60000) | No |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window (100) | No |
| `LOG_LEVEL` | Logging level (info) | No |

---

## Cost Estimation

### Cloud Run (Free Tier Included)
- **Free tier**: 2 million requests/month
- **Pricing**: $0.00002400 per request after free tier
- **Memory**: $0.00000250 per GB-second
- **CPU**: $0.00002400 per vCPU-second

### MongoDB Atlas
- **Free tier**: 512 MB storage, shared cluster
- **Paid**: Starts at $9/month for dedicated cluster

### Estimated Monthly Cost
- **Low traffic** (< 100k requests): **FREE**
- **Medium traffic** (1M requests): **~$5-10/month**
- **High traffic** (10M requests): **~$50-100/month**

---

## Troubleshooting

### Container fails to start
```bash
# Check logs
gcloud run services logs read adaptlearn --region us-central1 --limit 100

# Common issues:
# 1. Missing secrets - verify secrets are created
# 2. MongoDB connection - check MongoDB Atlas IP whitelist
# 3. Port mismatch - ensure PORT=3000
```

### Database connection issues
```bash
# Test MongoDB connection
gcloud run services proxy adaptlearn --region us-central1

# In another terminal
curl http://localhost:3000/api/health
```

### API key issues
```bash
# Verify secret exists
gcloud secrets versions access latest --secret="GEMINI_API_KEY"

# Update secret
echo -n "NEW_API_KEY" | gcloud secrets versions add GEMINI_API_KEY --data-file=-
```

---

## Scaling Configuration

### Auto-scaling
Cloud Run automatically scales based on traffic:
- **Min instances**: 0 (scales to zero when idle)
- **Max instances**: 10 (adjust based on expected traffic)
- **Concurrency**: 80 requests per instance

### Adjust scaling
```bash
gcloud run services update adaptlearn \
  --region us-central1 \
  --min-instances 1 \
  --max-instances 20 \
  --concurrency 100
```

---

## Security Best Practices

1. **Use Secret Manager** for sensitive data (already configured)
2. **Enable HTTPS** (automatic with Cloud Run)
3. **Restrict CORS** in production (update ALLOWED_ORIGINS)
4. **Use MongoDB Atlas** with authentication
5. **Enable Cloud Armor** for DDoS protection (optional)
6. **Regular updates** of dependencies

---

## Useful Commands

```bash
# Get service URL
gcloud run services describe adaptlearn --region us-central1 --format 'value(status.url)'

# Update service
gcloud run services update adaptlearn --region us-central1 --memory 2Gi

# Delete service
gcloud run services delete adaptlearn --region us-central1

# View all services
gcloud run services list

# Rollback to previous revision
gcloud run services update-traffic adaptlearn --region us-central1 --to-revisions REVISION_NAME=100
```

---

## Support

For issues or questions:
1. Check Cloud Run logs
2. Verify MongoDB Atlas connection
3. Test Gemini API key validity
4. Review environment variables

---

## Next Steps

After deployment:
1. ✅ Test the application at your Cloud Run URL
2. ✅ Seed the database with topics
3. ✅ Configure custom domain (optional)
4. ✅ Setup monitoring and alerts
5. ✅ Enable CI/CD with GitHub (optional)

Your AdaptiLearn application is now running on Google Cloud! 🚀
