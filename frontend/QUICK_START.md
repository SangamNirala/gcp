# 🚀 AdaptiLearn Frontend - Quick Start

## ✅ Your Frontend is Ready!

The development server is already running on **http://localhost:5173**

## 🎯 What You Have

### Core Features
- ✅ Beautiful topic selection interface
- ✅ Real-time chat with AI tutor
- ✅ Knowledge level display (Beginner/Intermediate/Advanced)
- ✅ Markdown support for rich AI responses
- ✅ Mobile responsive design
- ✅ Automatic user ID generation (no login required)

### Tech Stack
- React 18 + TypeScript
- Tailwind CSS for styling
- Zustand for state management
- Axios for API calls
- React Markdown for formatting

## 📖 How to Use

### 1. Open the App
Go to: **http://localhost:5173**

### 2. Select a Topic
- You'll see 6 topics to choose from
- Click any topic card to start learning
- Topics show difficulty level and domain

### 3. Start Chatting
- Type your question in the input box
- Press Enter to send (Shift+Enter for new line)
- AI responds with explanations adapted to your level

### 4. Watch the Magic
- After 3 messages, your knowledge level is assessed
- Level badge updates (Beginner → Intermediate → Advanced)
- Future explanations adapt automatically!

### 5. Switch Topics
- Click "← Back" in the header
- Select a different topic
- Each topic tracks your progress separately

## 🎨 What It Looks Like

### Topic Selection Screen
- Clean grid layout
- Color-coded difficulty levels
- Domain badges
- Hover effects

### Chat Interface
- User messages: Right side, indigo background
- AI messages: Left side, white background with markdown
- System messages: Yellow background
- Knowledge level badge: Top right corner

## 🔧 Development Commands

### Already Running
```bash
# Dev server is running on http://localhost:5173
# Backend is running on http://localhost:3000
```

### Restart Frontend
```bash
cd frontend
npm run dev
```

### Build for Production
```bash
cd frontend
npm run build
```

## 🧪 Test the Features

### Test 1: Knowledge Level Detection
1. Select "Quantum Basics"
2. Send: "What is quantum superposition?"
3. Send: "Can you explain more?"
4. Send: "How does the wave function work mathematically?"
5. Watch the level badge change from Beginner to Intermediate!

### Test 2: Different Topics
1. Try "Options Fundamentals"
2. Ask about call and put options
3. Notice how explanations are tailored to finance

### Test 3: Mobile Responsive
1. Open browser dev tools (F12)
2. Toggle device toolbar
3. Test on different screen sizes
4. Everything should work smoothly!

## 📱 Mobile Experience

The app is fully responsive:
- **Mobile**: Single column, full-width messages
- **Tablet**: Optimized spacing
- **Desktop**: Maximum reading width, better layout

## 🎯 Key Features Explained

### Automatic User ID
- Generated on first visit
- Stored in localStorage
- Persists across sessions
- No login required!

### Knowledge Level
- **Beginner** (Green): Simple explanations, everyday analogies
- **Intermediate** (Blue): Technical terms, real-world applications
- **Advanced** (Purple): Mathematical formalism, research context

### Markdown Support
AI responses support:
- **Bold** and *italic* text
- Lists (bullet and numbered)
- Code blocks with syntax highlighting
- Headings and paragraphs

## 🐛 Troubleshooting

### Frontend won't load
```bash
cd frontend
npm install
npm run dev
```

### Can't connect to backend
- Check backend is running: http://localhost:3000/api/health
- Check `.env` file has correct API URL
- Look for CORS errors in browser console

### Styling looks broken
- Make sure Tailwind CSS is installed
- Check `index.css` has Tailwind imports
- Clear browser cache (Ctrl+Shift+R)

### Messages not sending
- Check browser console for errors
- Verify backend Gemini API key is working
- Check network tab in dev tools

## 🎉 Success Indicators

You'll know it's working when:
- ✅ Topics load and display correctly
- ✅ Clicking a topic starts a chat session
- ✅ Messages send and receive responses
- ✅ AI responses are formatted nicely
- ✅ Knowledge level badge appears and updates
- ✅ Everything works on mobile

## 🚀 Next Steps

### Immediate
1. Test all 6 topics
2. Try different question styles
3. Watch knowledge level adapt
4. Test on mobile device

### Future Enhancements
- Add WebSocket for streaming responses
- Implement Socratic mode toggle
- Add session history view
- Create user profile page
- Add dark mode
- Implement progress charts

## 💡 Pro Tips

1. **Ask progressively complex questions** to see adaptation in action
2. **Use technical terms** to trigger level increases
3. **Try different topics** to see domain-specific responses
4. **Test on mobile** for the full experience
5. **Check browser console** for debugging info

---

**Enjoy your AdaptiLearn MVP!** 🎓✨

The system is learning about YOU while teaching you!
