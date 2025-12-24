# AdaptiLearn Frontend - MVP

Beautiful, responsive React frontend for the AdaptiLearn adaptive tutoring system.

## Features

✅ **Topic Selection** - Browse and select from available learning topics
✅ **Real-time Chat** - Conversational interface with AI tutor
✅ **Knowledge Level Display** - See your current level (Beginner/Intermediate/Advanced)
✅ **Adaptive Responses** - AI automatically adjusts explanations to your level
✅ **Markdown Support** - Rich text formatting in AI responses
✅ **Mobile Responsive** - Works great on all devices
✅ **Session Management** - Automatic session creation and management

## Tech Stack

- **React 18** with TypeScript
- **Vite** for fast development
- **Tailwind CSS** for styling
- **Zustand** for state management
- **Axios** for API calls
- **React Markdown** for rich text rendering

## Getting Started

### Prerequisites

- Node.js 18+
- Backend server running on `http://localhost:3000`

### Installation

Already installed! The project is ready to run.

### Development

The dev server is already running on `http://localhost:5173`

To restart:
```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` folder.

## How It Works

### User Identification

- On first visit, a unique user ID is generated and stored in localStorage
- This ID is sent with every API request via the `x-user-id` header
- No authentication required - instant access to learning!

### State Management

The app uses Zustand for simple, efficient state management:

- **Session State**: Current session ID, topic, and messages
- **Knowledge Level**: User's current level and category
- **UI State**: Loading states and other UI flags

### API Integration

All API calls go through the `lib/api.ts` module:

- Automatic user ID injection
- Error handling
- Type-safe responses

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── TopicSelector.tsx  # Topic browsing and selection
│   │   └── Chat.tsx            # Main chat interface
│   ├── lib/
│   │   └── api.ts              # API client and services
│   ├── store/
│   │   └── useStore.ts         # Zustand state management
│   ├── App.tsx                 # Main app component
│   ├── main.tsx                # Entry point
│   └── index.css               # Global styles
├── .env                        # Environment variables
└── package.json
```

## Environment Variables

Create a `.env` file (already created):

```env
VITE_API_URL=http://localhost:3000/api
```

## Usage Flow

1. **Select Topic**: User browses topics and clicks one to start learning
2. **Start Session**: Backend creates a session and returns welcome message
3. **Chat**: User asks questions, AI responds with adaptive explanations
4. **Assessment**: After 3 messages, system assesses knowledge level
5. **Adaptation**: Subsequent explanations adapt to detected level
6. **Continue**: User can return to topic selection anytime

## Key Components

### TopicSelector

- Displays all available topics in a grid
- Shows difficulty level and domain
- Handles session creation on topic selection

### Chat

- Message display with user/AI/system messages
- Real-time message sending
- Knowledge level badge in header
- Markdown rendering for AI responses
- Typing indicator while AI is responding

## Customization

### Colors

The app uses Tailwind's color system. Main colors:

- **Primary**: Indigo (buttons, links)
- **Beginner**: Green
- **Intermediate**: Blue
- **Advanced**: Purple

### Styling

All styles use Tailwind CSS utility classes. To customize:

1. Edit `tailwind.config.js` for theme changes
2. Edit `index.css` for global styles
3. Component styles are inline with Tailwind classes

## Troubleshooting

### "Failed to load topics"

- Make sure backend is running on `http://localhost:3000`
- Check browser console for errors
- Verify `.env` file has correct API URL

### "Failed to send message"

- Check backend logs for errors
- Verify Gemini API key is working
- Check network tab in browser dev tools

### Styling issues

- Make sure Tailwind CSS is properly installed
- Check that `index.css` imports Tailwind directives
- Clear browser cache and restart dev server

## Future Enhancements

- WebSocket for real-time streaming responses
- Socratic mode toggle
- Session history view
- User profile and progress tracking
- Dark mode
- Accessibility improvements
- Offline support

## License

ISC
