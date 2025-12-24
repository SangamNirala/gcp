# ⚠️ IMPORTANT: Get Your Own API Key

## The Problem
Both API keys provided have been reported as leaked because they were shared in a public conversation. Google automatically disables leaked keys for security.

## ✅ Solution (Takes 2 Minutes)

### Step 1: Get Your Own API Key
1. Open: **https://aistudio.google.com/app/apikey**
2. Sign in with your Google account
3. Click **"Create API Key"** button
4. Click **"Create API key in new project"**
5. **Copy the key** (starts with `AIza...`)

### Step 2: Update .env File
1. Open the `.env` file in your project
2. Find this line:
   ```
   GEMINI_API_KEY=AIzaSyC4dZxc_uqWKGvSpU4_OC6uFEI3D3kj7xE
   ```
3. Replace with YOUR new key:
   ```
   GEMINI_API_KEY=YOUR_NEW_KEY_HERE
   ```
4. Save the file

### Step 3: Restart Server
The server will automatically reload, or restart it manually:
```bash
# Stop with Ctrl+C, then:
npm run dev
```

## ✅ Test It Works
After updating, run:
```bash
node test-gemini-direct.js
```

You should see: "✅ Success! Gemini responded"

## 🔒 Keep Your Key Private
- Never share your API key publicly
- Don't commit `.env` to Git (already in .gitignore)
- Regenerate if accidentally exposed

## 🆓 Free Tier
Google Gemini API free tier includes:
- 15 requests per minute
- 1 million tokens per minute  
- 1,500 requests per day

Perfect for development and testing!

---

**Once you have your own API key, the application will work perfectly!**
