#!/bin/bash

# AdaptiLearn Deployment Script for Google Cloud
# This script helps deploy AdaptiLearn to Google Cloud Run

set -e

echo "🚀 AdaptiLearn Deployment Script"
echo "================================"
echo ""

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "❌ Error: gcloud CLI is not installed"
    echo "Please install it from: https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Get project ID
PROJECT_ID=$(gcloud config get-value project 2>/dev/null)

if [ -z "$PROJECT_ID" ]; then
    echo "❌ Error: No Google Cloud project is set"
    echo "Run: gcloud config set project YOUR_PROJECT_ID"
    exit 1
fi

echo "📦 Project: $PROJECT_ID"
echo ""

# Check if secrets exist
echo "🔐 Checking secrets..."
if ! gcloud secrets describe GEMINI_API_KEY &>/dev/null; then
    echo "⚠️  GEMINI_API_KEY secret not found"
    read -p "Enter your Gemini API Key: " GEMINI_KEY
    echo -n "$GEMINI_KEY" | gcloud secrets create GEMINI_API_KEY --data-file=-
    echo "✅ Created GEMINI_API_KEY secret"
fi

if ! gcloud secrets describe MONGODB_URI &>/dev/null; then
    echo "⚠️  MONGODB_URI secret not found"
    read -p "Enter your MongoDB URI: " MONGODB_URI
    echo -n "$MONGODB_URI" | gcloud secrets create MONGODB_URI --data-file=-
    echo "✅ Created MONGODB_URI secret"
fi

echo ""
echo "🏗️  Building and deploying..."
echo ""

# Submit build to Cloud Build
gcloud builds submit --config cloudbuild.yaml

echo ""
echo "✅ Deployment complete!"
echo ""

# Get service URL
SERVICE_URL=$(gcloud run services describe adaptlearn --region us-central1 --format 'value(status.url)' 2>/dev/null || echo "")

if [ -n "$SERVICE_URL" ]; then
    echo "🌐 Your application is live at:"
    echo "   $SERVICE_URL"
    echo ""
    echo "📝 Next steps:"
    echo "   1. Seed the database: curl -X POST $SERVICE_URL/api/seed"
    echo "   2. Test the app: open $SERVICE_URL"
    echo "   3. View logs: gcloud run services logs read adaptlearn --region us-central1"
else
    echo "⚠️  Could not retrieve service URL"
    echo "   Check Cloud Console: https://console.cloud.google.com/run"
fi

echo ""
echo "🎉 Done!"
