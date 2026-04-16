# 🤖 Arc Reactor Companion - JARVIS

A voice-first AI developer assistant that understands your code through natural conversation.

**Talk to your codebase. Get instant insights. Build faster.**

---

## ✨ Features

- 🎤 **Voice Calls** - Speak naturally, get code-aware responses
- 💬 **Text Chat** - Real-time chat with Claude AI
- 🔍 **Code Search** - Find relevant code snippets instantly
- 🧠 **Context Aware** - Understands your project structure
- ⚡ **Real-time** - WebSocket + HTTP support
- 🌐 **Web & Phone** - Browser microphone or dial-in calls
- 📝 **Instant Indexing** - Automatically finds & indexes your code
- 💾 **Session Memory** - Maintains conversation context

---

## 🎯 Use Cases

```
"Explain the UserInputPanel component"
↓
Jarvis searches your codebase
↓
"UserInputPanel is a React component that... [with code example]"

"How do I implement authentication?"
↓
Searches similar implementations
↓
Returns pattern + relevant code

"Debug this error: [error message]"
↓
Analyzes error in context of your code
↓
Suggests fix with explanation
```

---

## 🚀 Quick Start (10 minutes)

### **Prerequisites**
- Node.js 18+
- Docker (optional, for local Qdrant)
- API Keys: Claude + Vapi (free tier available)

### **1. Get API Keys**

| Service | Link | What | Cost |
|---------|------|------|------|
| Claude | https://console.anthropic.com | API Key | ~$0-2/mo |
| Vapi | https://dashboard.vapi.ai | Public Key | $30 free credits |
| Qdrant | https://cloud.qdrant.io | URL + Key | Free tier |

### **2. Setup Backend**
```bash
cd backend
cp .env.example .env
# Edit .env with your API keys

npm install
npm run index    # Index your codebase
npm run dev      # Start server
```

### **3. Setup Frontend**
```bash
cp .env.example .env.local
# Edit .env.local with VITE_VAPI_PUBLIC_KEY and VITE_BACKEND_URL

npm install
npm run dev
```

### **4. Start Qdrant** (if local)
```bash
docker run -p 6333:6333 qdrant/qdrant:latest
```

### **5. Open & Try**
```
http://localhost:5173
```

**Send a message or start a voice call!** 🎤

---

## 📊 Architecture

```
React Frontend (Tailwind CSS)
    ↓ HTTP/WebSocket
Express Backend (Node.js)
    ├── Claude API (AI responses)
    ├── Qdrant (Vector DB - code search)
    └── Vapi (Voice calls)
```

### **Key Components**

**Backend Modules:**
- `server.js` - Express API server
- `indexer.js` - Code indexing pipeline
- `qdrant.js` - Vector database wrapper
- `llm.js` - Claude AI integration
- `memory.js` - Session management
- `fileWatcher.js` - Live code indexing
- `vapiHandler.js` - Voice webhook handler
- `embedder.js` - Text embeddings

**Frontend Hooks:**
- `useChat` - Chat messaging logic
- `useVapi` - Voice call management
- `useSession` - Session lifecycle
- `useBackendApi` - API wrapper

**Frontend Components:**
- `UserInputPanel` - Text input interface
- `JarvisAnalysisPanel` - AI responses
- `VoiceCallPanel` - Voice call UI
- `StatusBar` - Connection status

---

## 💻 Usage Examples

### **Text Chat**
```typescript
// Send message
await sendMessage("Explain the App component");

// Response with code snippets
// "App is a React component that..."
```

### **Web Voice Call**
```
Click "Start Web Call" → Grant microphone → Speak
Say: "Show me all React hooks"
→ Hear response with code explanation
```

### **Phone Voice Call**
```
Enter phone number → Click "Start Phone Call"
Phone rings → Answer and speak naturally
→ Get code-aware responses from Jarvis
```

### **Code Search**
```
GET /api/search?q=authentication
Response:
{
  results: [
    { file: "auth.ts", similarity: 0.95, code: "..." },
    { file: "Login.tsx", similarity: 0.87, code: "..." }
  ]
}
```

---

## 🔧 Configuration

### **Frontend** (.env.local)
```env
VITE_BACKEND_URL=http://localhost:3001
VITE_VAPI_PUBLIC_KEY=pk-your-public-key
```

### **Backend** (.env)
```env
# Vapi
VAPI_API_KEY=sk-your-api-key
VAPI_PUBLIC_KEY=pk-your-public-key

# Qdrant
QDRANT_URL=http://localhost:6333
QDRANT_API_KEY=optional

# Claude
ANTHROPIC_API_KEY=sk-ant-your-key

# Project
DEVELOPER_PROJECT_PATH=/path/to/project
DEVELOPER_LANGUAGE=typescript
DEVELOPER_FRAMEWORK=react
```

---

## 📡 API Reference

### **REST Endpoints**

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/session` | POST | Create session |
| `/api/chat` | POST | Send message |
| `/api/context` | POST | Update context |
| `/api/search` | GET | Search code |
| `/api/stats` | GET | Get statistics |
| `/api/vapi/webhook` | POST | Handle voice calls |
| `/health` | GET | Health check |

### **WebSocket** 
- `WS /ws` - Real-time chat (optional)

---

## 🎤 Voice Integration

### **Web Call Flow**
1. User clicks "Start Web Call"
2. Browser opens microphone
3. User speaks (transcribed by Vapi)
4. Backend processes & searches code
5. Claude generates response
6. Jarvis speaks response
7. User can continue conversation

### **Phone Call Flow**
1. User enters phone number
2. Vapi calls that number
3. User picks up
4. Conversation follows same flow
5. Transcript saved to session

**Cost:** ~$0.02-0.10 per call (with $30 free credits)

---

## 🧪 Testing

### **Test Backend**
```bash
curl http://localhost:3001/health
```

### **Test Chat**
```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"sessionId":"test","userMessage":"hello"}'
```

### **Test UI**
1. Go to `http://localhost:5173`
2. Type in chat → Send
3. Start a web call → Speak

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| [QUICKSTART.md](./QUICKSTART.md) | 10-minute setup |
| [COMPLETE_IMPLEMENTATION.md](./COMPLETE_IMPLEMENTATION.md) | Full reference |
| [FRONTEND_INTEGRATION.md](./FRONTEND_INTEGRATION.md) | Frontend guide |
| [VAPI_SETUP.md](./VAPI_SETUP.md) | Voice calling guide |
| [backend/README.md](./backend/README.md) | Backend architecture |

---

## 💰 Pricing

| Service | Free Tier | Cost |
|---------|-----------|------|
| **Vapi** | $30 credits | ~1000 calls |
| **Claude** | N/A | ~$0.001 per message |
| **Qdrant** | 1GB storage | ~$0-5/month |
| **Hosting** | Vercel/Railway | ~$0-10/month |
| **Total** | Free to start | ~$1-20/month |

**Very affordable for development!**

---

## 🚀 Deployment

### **Backend** (Railway / Cloud Run)
```bash
# Push to Git, connect to Railway
# Environment variables auto-loaded
```

### **Frontend** (Vercel / Netlify)
```bash
# Connect GitHub repo
# Automatic deploys on push
```

---

## 🛠️ Troubleshooting

| Issue | Solution |
|-------|----------|
| Backend offline | `cd backend && npm run dev` |
| Vapi unavailable | Check public key in `.env.local` |
| Mic not working | Browser settings → Allow microphone |
| No code results | Run `npm run index` in backend |
| CORS errors | Backend CORS config in `server.js` |

See [QUICKSTART.md](./QUICKSTART.md#troubleshooting) for more.

---

## 🤝 Contributing

Have ideas? Found bugs? 
- Open issues
- Submit PRs
- Join our Discord communities

---

## 📞 Support

| Channel | For |
|---------|-----|
| [Vapi Discord](https://discord.gg/vapi) | Voice issues |
| [Qdrant Discord](https://discord.gg/qdrant) | Vector DB |
| GitHub Issues | Bugs & features |

---

## 📜 License

MIT License - Feel free to use!

---

## 🎯 Next Steps

- ✅ Complete [QUICKSTART.md](./QUICKSTART.md)
- ✅ Send your first chat message
- ✅ Try a voice call
- ✅ Deploy to production
- ✅ Share with your team!

---

## 🙏 Credits

Built with:
- [Vapi](https://vapi.ai) - Voice calling
- [Qdrant](https://qdrant.tech) - Vector search
- [Claude](https://anthropic.com) - AI
- [React](https://react.dev) - Frontend
- [Tailwind](https://tailwindcss.com) - Styling

---

**Made for developers who code with voice.** 🚀

Ready to talk to your code? [Get Started →](./QUICKSTART.md)
