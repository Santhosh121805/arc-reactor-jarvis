# Quick Start Guide - Arc Reactor Companion

## 🎯 5-Minute Setup

### Prerequisites
- Node.js 18+
- npm or yarn

### Step 1: Set Up Backend

```bash
cd backend
npm install
cp .env.example .env
```

### Step 2: Configure Environment

Edit `backend/.env` and add:

```env
# Vapi (get from https://go.vapi.ai - use code: vapixhackblr)
VAPI_API_KEY=sk_xxxxxxxxxxxx
VAPI_PUBLIC_KEY=pk_xxxxxxxxxxxx

# OpenAI (get from https://platform.openai.com/api-keys)
OPENAI_API_KEY=sk-xxxxxxxxxxxx

# Qdrant (use cloud or local)
QDRANT_URL=http://localhost:6333
```

### Step 3: Start Qdrant (if using local)

```bash
# Using Docker
docker run -p 6333:6333 qdrant/qdrant:latest
```

### Step 4: Start Backend

```bash
# From backend directory
npm run dev
```

You should see:
```
🚀 Server running on http://localhost:3001
📡 WebSocket available at ws://localhost:3001/ws
```

### Step 5: Start Frontend

```bash
# From root directory
npm run dev
```

The app runs on `http://localhost:5173`

## 🧪 Test the Integration

```bash
# In another terminal, test the backend
curl http://localhost:3001/
curl http://localhost:3001/health
```

## 📱 Use the Voice Agent

1. Open frontend: http://localhost:5173
2. Click "Start Chat" 
3. Type a question or click the 🎤 microphone for voice
4. JARVIS responds with real-time assistance

## 🔑 Getting API Keys

### Vapi (Free $30 credits)
1. Go to https://go.vapi.ai/signin
2. Sign up
3. Use code: **vapixhackblr**
4. Get API keys from Dashboard

### OpenAI
1. Go to https://platform.openai.com/api-keys
2. Create a new secret key
3. Add to `.env`

### Qdrant (3 options)
**Option A: Docker (Recommended)**
```bash
docker run -p 6333:6333 qdrant/qdrant:latest
```

**Option B: Cloud**
1. Sign up at https://cloud.qdrant.io
2. Create a cluster
3. Copy URL and API key to `.env`

**Option C: Local Binary**
- Download from https://qdrant.tech/documentation/quick-start/

## 📋 What's Included

### Backend Features
✅ Real-time voice conversations (Vapi)
✅ Semantic context storage (Qdrant)
✅ Multi-LLM support (OpenAI/Anthropic)
✅ WebSocket real-time communication
✅ Developer context tracking
✅ Error intelligence
✅ Code snippet management
✅ REST + WebSocket APIs

### Services
- **Chat Engine**: Conversation management with history
- **Vector Store**: Qdrant for semantic search
- **LLM Integration**: OpenAI/Anthropic for responses
- **Voice Handler**: Vapi for phone/voice interactions
- **WebSocket Server**: Real-time bidirectional communication

## 🚀 API Endpoints (Cheat Sheet)

### Chat
```
POST   /api/chat/start                    # Start conversation
POST   /api/chat/message                  # Send message
GET    /api/chat/:id/history              # Get history
POST   /api/chat/:id/context              # Update context
POST   /api/chat/:id/end                  # End conversation
```

### Developer
```
GET    /api/developer/context             # Get context
POST   /api/developer/context             # Update context
POST   /api/developer/error               # Record error
POST   /api/developer/code-snippet        # Store snippet
GET    /api/developer/search              # Search context
```

### Voice
```
POST   /api/voice/assistant               # Create assistant
POST   /api/voice/call                    # Initiate call
POST   /api/voice/webhook                 # Webhook handler
GET    /api/voice/system-prompt           # Get system prompt
```

### Health
```
GET    /health                            # Health check
GET    /                                  # API info
GET    /api/stats                         # Statistics
```

## 🔌 WebSocket (Real-time)

```javascript
// Connect
const ws = new WebSocket('ws://localhost:3001/ws?userId=user-123');

// Send message
ws.send(JSON.stringify({
  type: 'chat',
  conversationId: 'conv-id',
  message: 'Help me debug this'
}));

// Listen for response
ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  console.log('Response:', msg);
};
```

## 🐛 Troubleshooting

### "Cannot connect to Qdrant"
- Check if Qdrant is running: `curl http://localhost:6333/health`
- Or use Qdrant Cloud

### "Invalid API Key"
- Verify keys in `.env`
- Check API key permissions in provider dashboards

### "WebSocket connection failed"
- Backend must be running on port 3001
- Check frontend URL is http://localhost:5173

### "CORS errors"
- Ensure backend running
- Frontend uses correct backend URL

## 📚 Architecture

```
Frontend (React/TypeScript)
    ↓ API Calls
Backend (Node.js/Express)
    ├─ Vapi Integration (Voice)
    ├─ Qdrant Integration (Vector DB)
    ├─ LLM Service (OpenAI/Anthropic)
    └─ WebSocket Server (Real-time)
```

## 🎯 Next Steps

1. ✅ Backend running on port 3001
2. ⏭️ Frontend connects via client library
3. ⏭️ Voice calls working with Vapi
4. ⏭️ Context stored in Qdrant
5. ⏭️ Deploy to production

## 📖 Full Documentation

- [Backend README](./backend/README.md)
- [Frontend Integration Guide](./backend/INTEGRATION_GUIDE.md)
- [Type Definitions](./backend/src/types/index.ts)
- [API Reference](./backend/README.md#-api-documentation)

## 🆘 Get Help

- **Vapi Support**: https://discord.gg/vapi
- **Qdrant Support**: https://discord.gg/qdrant
- **Issues** (this project): Create GitHub issue

## 💡 Tips & Tricks

- **Faster Development**: Use `npm run dev` with TypeScript watch
- **Production**: Use `npm run build && npm start`
- **Testing**: Use `curl` commands to test APIs before building frontend
- **Debugging**: Check `combined.log` for detailed logs

---

**Ready to build? Let's go!** 🚀
