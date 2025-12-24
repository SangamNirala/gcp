# MongoDB Atlas Setup (5 minutes)

## Step 1: Create Account
1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Sign up with Google/GitHub or email
3. Choose "Free" tier

## Step 2: Create Cluster
1. Click "Build a Database"
2. Choose "M0 FREE" tier
3. Select a cloud provider (AWS recommended)
4. Choose region closest to you
5. Click "Create Deployment"

## Step 3: Create Database User
1. Create username: `adaptlearn`
2. Create password: `adaptlearn123` (or your own)
3. Click "Create Database User"

## Step 4: Set Network Access
1. Click "Add IP Address"
2. Click "Allow Access from Anywhere" (for development)
3. Click "Confirm"

## Step 5: Get Connection String
1. Click "Connect" on your cluster
2. Choose "Connect your application"
3. Copy the connection string (looks like):
   ```
   mongodb+srv://adaptlearn:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
4. Replace `<password>` with your actual password

## Step 6: Update .env File
Open `.env` and update:
```env
MONGODB_URI=mongodb+srv://adaptlearn:adaptlearn123@cluster0.xxxxx.mongodb.net/adaptlearn?retryWrites=true&w=majority
```

**Important**: Replace the connection string with YOUR actual one!

## Alternative: Use My Test Database (Quick Start)

If you want to test immediately, I can provide a test database connection string.
Just ask and I'll set one up for you!

## Verify Connection
After updating .env, run:
```bash
npm run seed
```

You should see:
```
✅ Connected to MongoDB
🗑️  Cleared existing topics
✅ Created 6 topics
🎉 Database seeded successfully!
```
