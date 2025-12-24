# AdaptiLearn - Quick Reference Card

## 🚀 Quick Start (3 Steps)

```bash
# 1. Install & Seed
npm install && npm run seed

# 2. Start Server
npm run dev

# 3. Test
node test-flow.js
```

## 📡 Essential API Calls

### Start Learning
```bash
# 1. List topics
curl -H "x-user-id: user123" http://localhost:3000/api/topics

# 2. Start session (use topicId from step 1)
curl -X POST http://localhost:3000/api/sessions/start \
  -H "x-user-id: user123" \
  -H "Content-Type: application/json" \
  -d '{"topicId": "TOPIC_ID", "mode": "learning"}'

# 3. Send message (use sessionId from step 2)
curl -X POST http://localhost:3000/api/conversation/message \
  -H "x-user-id: user123" \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "SESSION_ID", "content": "What is quantum superposition?"}'
```

## 🎯 Key Features

| Feature | Trigger | Result |
|---------|---------|--------|
| **Assessment** | After 3 messages, then every 7 | Level detected (beginner/intermediate/advanced) |
| **Adaptation** | Automatic | Explanations match detected level |
| **Socratic Mode** | Set mode: "socratic" | Questions instead of answers |
| **Comprehension** | Every message | Score tracked (0-100) |

## 📊 Knowledge Levels

| Level | Score | Characteristics |
|-------|-------|----------------|
| **Beginner** | 0-33 | Everyday language, simple analogies |
| **Intermediate** | 34-66 | Technical terms, real-world applications |
| **Advanced** | 67-100 | Mathematical formalism, research context |

## 🗂️ Project Structure

```
src/
├── services/          # Core logic
│   ├── gemini.service.ts       # AI integration
│   ├── assessment.service.ts   # Level detection
│   ├── explanation.service.ts  # Adaptive content
│   ├── conversation.service.ts # Message handling
│   └── socratic.service.ts     # Discovery mode
├── models/           # Database schemas
├── controllers/      # API handlers
├── routes/          # Endpoints
└── prompts/         # AI templates
```

## 🔧 Environment Variables

```env
# Required
GEMINI_API_KEY=AIzaSyBIJVDHCE5m0KIteBOz7vXtpSjCQI7dv9E
MONGODB_URI=mongodb://localhost:27017/adaptlearn

# Optional
PORT=3000
NODE_ENV=development
```

## 📚 Available Topics

1. **Introduction to AdaptiLearn** (Difficulty: 1)
2. **Quantum Basics** (Difficulty: 3)
3. **Quantum Entanglement** (Difficulty: 5) *requires Quantum Basics*
4. **Options Fundamentals** (Difficulty: 3)
5. **Options Pricing** (Difficulty: 6) *requires Options Fundamentals*
6. **Machine Learning Basics** (Difficulty: 4)

## 🎮 Testing Scenarios

### Scenario 1: Level Detection
```javascript
// Message 1 (Beginner)
"What is quantum superposition?"

// Message 2 (Still Basic)
"Can you give me an example?"

// Message 3 (More Advanced) - Triggers Assessment
"How does the wave function collapse during measurement?"

// Message 4 (Advanced)
"Explain using Hilbert space notation"
```

### Scenario 2: Socratic Discovery
```javascript
// Start with mode: "socratic"
// System asks guiding questions
// User responds
// System tracks proximity to discovery
// Celebrates when user discovers concept
```

## 🔍 Monitoring

### Check Server Health
```bash
curl http://localhost:3000/api/health
```

### View Logs (PM2)
```bash
pm2 logs adaptlearn
```

### Check Database
```bash
mongo adaptlearn --eval "db.users.count()"
```

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Server won't start | Check MongoDB connection |
| Gemini API error | Verify API key in .env |
| Assessment not working | Need 3+ messages |
| Port in use | Change PORT in .env |

## 📖 Documentation Files

- **README.md** - Complete documentation
- **QUICKSTART.md** - Step-by-step setup
- **PROJECT_SUMMARY.md** - Technical details
- **DEPLOYMENT.md** - Production deployment
- **test-api.http** - API testing (VS Code)

## 🔑 Key Algorithms

### Assessment Score
```
level = vocabulary(25%) + complexity(25%) + 
        depth(30%) + connections(20%)
```

### Comprehension Score
```
score = 70 (baseline)
  - confusion phrases: -15
  + understanding phrases: +10
  + questions: +5
```

## 🎨 Response Structure

### Explanation Response
```json
{
  "explanation": "Main content",
  "analogies": ["analogy1", "analogy2"],
  "keyTakeaways": ["point1", "point2"],
  "visualDescriptions": ["visual1"],
  "followUpQuestions": ["q1", "q2"],
  "conceptsCovered": ["concept1"]
}
```

### Assessment Result
```json
{
  "overallLevel": 45,
  "levelCategory": "intermediate",
  "dimensions": {
    "vocabulary": 50,
    "questionComplexity": 40,
    "conceptualDepth": 45,
    "connectionsMade": 40
  },
  "confidence": 60,
  "sampleSize": 6
}
```

## 🚦 Rate Limits

- General endpoints: 100 req/min
- AI endpoints: 30 req/min
- Per userId tracking

## 💡 Pro Tips

1. **Assessment**: Send 3+ messages for accurate level detection
2. **Adaptation**: Level changes automatically, no manual intervention
3. **Socratic**: Great for discovery learning, not direct answers
4. **Preferences**: Update user preferences to customize experience
5. **Sessions**: Pause/resume maintains full context

## 🔗 Quick Links

- Health: `GET /api/health`
- Topics: `GET /api/topics`
- Profile: `GET /api/profile`
- Start: `POST /api/sessions/start`
- Message: `POST /api/conversation/message`

## 📞 Support

- Check logs: `pm2 logs` or console output
- Review error messages in API responses
- Verify environment variables
- Ensure MongoDB is running
- Test Gemini API key

---

**Remember**: All requests need `x-user-id` header (except /health)

**Quick Test**: `node test-flow.js` runs complete flow automatically
