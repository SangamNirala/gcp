# AdaptiLearn - Quick Start Guide

## Step 1: Install MongoDB

### Option A: MongoDB Atlas (Cloud - Recommended for quick start)
1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free account
3. Create a free cluster
4. Get your connection string
5. Update `.env` file:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/adaptlearn
```

### Option B: Local MongoDB
1. Download from https://www.mongodb.com/try/download/community
2. Install and start MongoDB service
3. Default connection string in `.env` should work:
```
MONGODB_URI=mongodb://localhost:27017/adaptlearn
```

## Step 2: Seed the Database

```bash
npm run seed
```

You should see:
```
✅ Connected to MongoDB
🗑️  Cleared existing topics
✅ Created 6 topics
✅ Set prerequisites for Quantum Entanglement
✅ Set prerequisites for Options Pricing
🎉 Database seeded successfully!
```

## Step 3: Start the Server

```bash
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
🚀 AdaptiLearn Backend running on port 3000
📚 Environment: development
🔗 Health check: http://localhost:3000/api/health
```

## Step 4: Test the API

### Using cURL

1. **Check health**:
```bash
curl http://localhost:3000/api/health
```

2. **List topics**:
```bash
curl -H "x-user-id: demo-user" http://localhost:3000/api/topics
```

3. **Get a topic** (copy a topicId from step 2):
```bash
curl -H "x-user-id: demo-user" http://localhost:3000/api/topics/TOPIC_ID_HERE
```

4. **Start a session**:
```bash
curl -X POST http://localhost:3000/api/sessions/start \
  -H "x-user-id: demo-user" \
  -H "Content-Type: application/json" \
  -d "{\"topicId\": \"TOPIC_ID_HERE\", \"mode\": \"learning\"}"
```

5. **Send a message** (copy sessionId from step 4):
```bash
curl -X POST http://localhost:3000/api/conversation/message \
  -H "x-user-id: demo-user" \
  -H "Content-Type: application/json" \
  -d "{\"sessionId\": \"SESSION_ID_HERE\", \"content\": \"What is quantum superposition?\"}"
```

### Using the HTTP file

If you're using VS Code:
1. Install "REST Client" extension
2. Open `test-api.http`
3. Click "Send Request" above each request

## Step 5: Test Adaptive Learning

Send 3+ messages with increasing complexity to see the system adapt:

**Message 1 (Beginner)**:
```
"What is quantum superposition?"
```

**Message 2 (Still Basic)**:
```
"Can you give me an example?"
```

**Message 3 (More Advanced)**:
```
"How does the wave function collapse during measurement?"
```

**Message 4 (Advanced)**:
```
"Can you explain using Hilbert space notation and eigenstate formalism?"
```

After the 3rd message, the system will assess your level and adjust explanations accordingly!

## Step 6: Try Socratic Mode

Start a new session with Socratic mode:
```bash
curl -X POST http://localhost:3000/api/sessions/start \
  -H "x-user-id: demo-user" \
  -H "Content-Type: application/json" \
  -d "{\"topicId\": \"TOPIC_ID_HERE\", \"mode\": \"socratic\"}"
```

The system will ask guiding questions instead of giving direct answers!

## Common Issues

### MongoDB Connection Error
- Make sure MongoDB is running (local) or connection string is correct (Atlas)
- Check firewall settings
- Verify network access in MongoDB Atlas

### Gemini API Error
- Verify API key in `.env` file
- Check if you have API quota remaining
- Ensure internet connection is working

### Port Already in Use
- Change PORT in `.env` file
- Or stop the process using port 3000

## Next Steps

1. Explore different topics (quantum mechanics, financial derivatives, ML)
2. Test with different user IDs to see separate profiles
3. Try pausing and resuming sessions
4. Update user preferences and see how explanations change
5. Check the comprehension monitoring in action

## API Documentation

See `README.md` for complete API documentation and endpoint details.

## Project Structure

See `README.md` for detailed project structure and architecture information.

Enjoy learning with AdaptiLearn! 🚀
