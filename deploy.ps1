# AdaptiLearn Deployment Script for Google Cloud (PowerShell)
# This script helps deploy AdaptiLearn to Google Cloud Run

$ErrorActionPreference = "Stop"

Write-Host "🚀 AdaptiLearn Deployment Script" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Check if gcloud is installed
try {
    $null = Get-Command gcloud -ErrorAction Stop
} catch {
    Write-Host "❌ Error: gcloud CLI is not installed" -ForegroundColor Red
    Write-Host "Please install it from: https://cloud.google.com/sdk/docs/install"
    exit 1
}

# Get project ID
$PROJECT_ID = gcloud config get-value project 2>$null

if ([string]::IsNullOrEmpty($PROJECT_ID)) {
    Write-Host "❌ Error: No Google Cloud project is set" -ForegroundColor Red
    Write-Host "Run: gcloud config set project YOUR_PROJECT_ID"
    exit 1
}

Write-Host "📦 Project: $PROJECT_ID" -ForegroundColor Green
Write-Host ""

# Check if secrets exist
Write-Host "🔐 Checking secrets..." -ForegroundColor Yellow

$geminiExists = gcloud secrets describe GEMINI_API_KEY 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  GEMINI_API_KEY secret not found" -ForegroundColor Yellow
    $GEMINI_KEY = Read-Host "Enter your Gemini API Key"
    $GEMINI_KEY | gcloud secrets create GEMINI_API_KEY --data-file=-
    Write-Host "✅ Created GEMINI_API_KEY secret" -ForegroundColor Green
}

$mongoExists = gcloud secrets describe MONGODB_URI 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  MONGODB_URI secret not found" -ForegroundColor Yellow
    $MONGODB_URI = Read-Host "Enter your MongoDB URI"
    $MONGODB_URI | gcloud secrets create MONGODB_URI --data-file=-
    Write-Host "✅ Created MONGODB_URI secret" -ForegroundColor Green
}

Write-Host ""
Write-Host "🏗️  Building and deploying..." -ForegroundColor Cyan
Write-Host ""

# Submit build to Cloud Build
gcloud builds submit --config cloudbuild.yaml

Write-Host ""
Write-Host "✅ Deployment complete!" -ForegroundColor Green
Write-Host ""

# Get service URL
$SERVICE_URL = gcloud run services describe adaptlearn --region us-central1 --format 'value(status.url)' 2>$null

if (![string]::IsNullOrEmpty($SERVICE_URL)) {
    Write-Host "🌐 Your application is live at:" -ForegroundColor Cyan
    Write-Host "   $SERVICE_URL" -ForegroundColor White
    Write-Host ""
    Write-Host "📝 Next steps:" -ForegroundColor Yellow
    Write-Host "   1. Seed the database: curl -X POST $SERVICE_URL/api/seed"
    Write-Host "   2. Test the app: start $SERVICE_URL"
    Write-Host "   3. View logs: gcloud run services logs read adaptlearn --region us-central1"
} else {
    Write-Host "⚠️  Could not retrieve service URL" -ForegroundColor Yellow
    Write-Host "   Check Cloud Console: https://console.cloud.google.com/run"
}

Write-Host ""
Write-Host "🎉 Done!" -ForegroundColor Green
