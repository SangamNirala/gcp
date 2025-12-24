# 🔑 Get Your New Gemini API Key

## The Problem
The API key in the project was reported as leaked and has been disabled by Google for security reasons.

## Solution: Get a New API Key (2 minutes)

### Step 1: Go to Google AI Studio
Open this link in your browser:
👉 **https://aistudio.google.com/app/apikey**

### Step 2: Sign In
- Sign in with your Google account
- Accept the terms if prompted

### Step 3: Create API Key
1. Click **"Create API Key"** button
2. Select **"Create API key in new project"** (or use existing project)
3. Copy the new API key (starts with `AIza...`)

### Step 4: Update Your .env File
1. Open the `.env` file in your project
2. Replace the old API key with your new one:

```env
GEMINI_API_KEY=YOUR_NEW_API_KEY_HERE
```

### Step 5: Restart the Server
1. Stop the server (Ctrl+C in terminal)
2. Start it again: `npm run dev`

## ✅ That's It!

The application will now work with your new API key.

---

## 🔒 Security Tips

1. **Never share your API key publicly**
2. **Don't commit .env files to Git** (already in .gitignore)
3. **Regenerate keys if accidentally exposed**
4. **Use environment variables in production**

## 🆓 Free Tier Limits

Google Gemini API free tier includes:
- 15 requests per minute
- 1 million tokens per minute
- 1,500 requests per day

Perfect for testing and development!

---

**Need help?** The API key page has full documentation and examples.
