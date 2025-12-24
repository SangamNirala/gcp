# AdaptiLearn Backend - MVP

AI-powered adaptive tutoring system that analyzes conversation to determine knowledge level and dynamically adjusts explanations.

## Features

- **Invisible Assessment**: Analyzes vocabulary, question complexity, and conceptual depth to determine user level
- **Adaptive Explanations**: Automatically adjusts explanations from beginner to advanced based on detected level
- **Socratic Dialogue Mode**: Guides users to discover concepts through strategic questioning
- **Real-time Comprehension Monitoring**: Detects confusion and adapts proactively
- **Session Management**: Pause, resume, and track learning progress across sessions
- **No Authentication Required**: Simple userId-based identification for rapid MVP testing

## Tech Stack

- **Runtime**: Node.js 20+ with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **AI**: Google Gemini API (gemini-1.5-flash & gemini-1.5-pro)
- **Real-time**: Socket.io for WebSocket connections
- **Validation**: Zod for runtime type checking

## Prerequisites

- Node.js 20 or higher
- MongoDB (local or MongoDB Atlas)
- Google Gemini API key

## Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
The `.env` file is already created with your Gemini API key. Update MongoDB URI if needed:
```
MONGODB_URI=mongodb://localhost:27017/adaptlearn
```

3. Seed the database with initial topics:
```bash
npm run seed
```

## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

The server will start on `http://localhost:3000`

## API Endpoints

### Health Check
- `GET /api/health` - Check server status (no userId required)

### Topics
- `GET /api/topics` - List all topics (optional: ?domain=quantum-mechanics&includeProgress=true)
- `GET /api/topics/:topicId` - Get topic details with user progress
- `GET /api/topics/:topicId/prerequisites` - Get prerequisites with completion status

### Profile
- `GET /api/profile` - Get user profile and preferences
- `PATCH /api/profile/preferences` - Update learning preferences
- `GET /api/profile/progress` - Get learning progress across all topics

### Sessions
- `POST /api/sessions/start` - Start a new learning session
- `POST /api/sessions/:sessionId/pause` - Pause active session
- `POST /api/sessions/:sessionId/resume` - Resume paused session
- `POST /api/sessions/:sessionId/end` - End session and get summary
- `GET /api/sessions/:sessionId` - Get session message history
- `GET /api/sessions` - Get user's session history

### Conversation
- `POST /api/conversation/message` - Send message and get AI response
- `POST /api/conversation/stream` - Stream AI response in real-time (SSE)
- `POST /api/conversation/feedback` - Submit feedback on AI message

## Authentication (MVP Approach)

All API requests require a `x-user-id` header:

```bash
curl -H "x-user-id: user123" http://localhost:3000/api/topics
```

If the userId doesn't exist, a new user profile is automatically created.

## Example Usage Flow

1. **Start a session**:
```bash
POST /api/sessions/start
Headers: x-user-id: user123
Body: { "topicId": "...", "mode": "learning" }
```

2. **Send messages**:
```bash
POST /api/conversation/message
Headers: x-user-id: user123
Body: { "sessionId": "...", "content": "What is quantum superposition?" }
```

3. **System automatically**:
   - Assesses knowledge level after 3 messages
   - Adjusts explanation complexity
   - Monitors comprehension
   - Tracks progress

4. **End session**:
```bash
POST /api/sessions/:sessionId/end
Headers: x-user-id: user123
```

## Available Topics

The seed script creates 6 topics across 3 domains:

### General
- Introduction to AdaptiLearn (Difficulty: 1)

### Quantum Mechanics
- Quantum Basics (Difficulty: 3)
- Quantum Entanglement (Difficulty: 5, requires Quantum Basics)

### Financial Derivatives
- Options Fundamentals (Difficulty: 3)
- Options Pricing (Difficulty: 6, requires Options Fundamentals)

### Machine Learning
- Machine Learning Basics (Difficulty: 4)

## Project Structure

```
src/
├── config/           # Environment configuration
├── controllers/      # Request handlers
├── middleware/       # Validation, user resolution, error handling
├── models/          # Mongoose schemas
├── prompts/         # Gemini prompt templates
├── routes/          # API route definitions
├── scripts/         # Database seed scripts
├── services/        # Business logic
│   ├── gemini.service.ts       # Gemini API integration
│   ├── assessment.service.ts   # Knowledge assessment
│   ├── explanation.service.ts  # Adaptive explanations
│   ├── conversation.service.ts # Message processing
│   ├── session.service.ts      # Session management
│   └── socratic.service.ts     # Socratic dialogue
├── types/           # TypeScript type definitions
├── app.ts           # Express app setup
├── database.ts      # MongoDB connection
└── index.ts         # Entry point
```

## Key Innovations

### 1. Invisible Assessment
The system analyzes user messages across 4 dimensions:
- Vocabulary sophistication (25% weight)
- Question complexity (25% weight)
- Conceptual depth (30% weight)
- Connections made (20% weight)

Users are classified as beginner (0-33), intermediate (34-66), or advanced (67-100).

### 2. Adaptive Explanations
Same concept, different explanations:
- **Beginner**: "Think of quantum superposition like a spinning coin..."
- **Intermediate**: "Superposition means the wave function contains multiple eigenstates..."
- **Advanced**: "The system exists in a linear combination of basis states in Hilbert space..."

### 3. Socratic Discovery
Instead of direct answers, the system:
- Asks guiding questions
- Tracks discovery proximity (0-100)
- Provides hints when stuck
- Celebrates when user discovers the concept

## Development Notes

- All AI calls include retry logic with exponential backoff
- Gemini 1.5 Flash used for fast responses
- Gemini 1.5 Pro used for complex assessment tasks
- Context window supports up to 1M tokens
- Comprehension monitoring runs in real-time
- Assessment triggers after 3 messages, then every 7 messages

## Future Enhancements (Post-MVP)

- User authentication with JWT
- Image generation with Imagen 3
- Advanced analytics dashboard
- Topic recommendations using AI
- Email notifications
- Social learning features
- Admin dashboard

## License

ISC
