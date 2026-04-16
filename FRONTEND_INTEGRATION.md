# 🚀 Frontend-Backend Integration Guide

Complete setup guide for connecting the Arc Reactor Companion frontend to the Jarvis backend.

## ✅ What's Connected

| Component | Feature | Status |
|-----------|---------|--------|
| **UserInputPanel** | Send chat messages to backend | ✅ Connected |
| **JarvisAnalysisPanel** | Display AI responses | ✅ Connected |
| **StatusBar** | Show backend connection status | ✅ Connected |
| **useSession Hook** | Manage user sessions | ✅ Ready |
| **useChat Hook** | Handle WebSocket & HTTP chat | ✅ Ready |
| **useBackendApi Hook** | API client wrapper | ✅ Ready |

---

## 🔧 Setup Instructions

### **Step 1: Backend Setup** (Terminal A)

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your API keys (Vapi, Qdrant, Claude)
```

**Start Qdrant** (if local):
```bash
docker run -p 6333:6333 qdrant/qdrant:latest
```

**Index your codebase**:
```bash
npm run index
```

**Start backend server**:
```bash
npm run dev
# Backend runs on http://localhost:3001
```

---

### **Step 2: Frontend Setup** (Terminal B)

```bash
# In root directory (arc-reactor-companion)
npm install
cp .env.example .env.local
# VITE_BACKEND_URL should be http://localhost:3001 (default)
```

**Start frontend dev server**:
```bash
npm run dev
# Frontend runs on http://localhost:5173
```

---

## 📡 How It Works

### **1. User Types Message in UI**
```
UserInputPanel (input field) → sends message
```

### **2. Frontend Sends to Backend**
```
useChat hook → REST API or WebSocket
POST /api/chat { sessionId, userMessage }
```

### **3. Backend Processes**
```
server.js → memory.js → qdrant.js + llm.js
Search code context + Generate AI response
```

### **4. Response Displays in UI**
```
JarvisAnalysisPanel ← receives response
Shows: AI text + relevant code + emotion detection
```

---

## 🪝 Frontend Hooks

### **useSession** - Session Management
```typescript
const { sessionId, isConnected, initSession } = useSession();

// Auto-initializes on mount when backend is ready
// Stores sessionId in localStorage for persistence
```

### **useChat** - Chat Communication
```typescript
const { 
  messages,           // Array of messages
  isLoading,          // Is waiting for response
  sendMessage,        // (text) => Promise
  isConnected,        // WebSocket connected
} = useChat(sessionId);

// Use:
await sendMessage("Explain React hooks");
```

### **useBackendApi** - Low-level API
```typescript
const { 
  sendChat,           // (request) => ChatResponse
  searchCode,         // (query) => SearchResult[]
  createSession,      // (userId) => SessionResponse
  getHealth,          // () => health status
} = useBackendApi();
```

---

## 📐 Component Integration

### **App.tsx** - Session Initialization
```typescript
const { sessionId, initSession, isConnected } = useSession();

useEffect(() => {
  if (!sessionId && isConnected) {
    initSession(); // Creates new session when backend ready
  }
}, [sessionId, isConnected, initSession]);
```

### **UserInputPanel.tsx** - User Input
```typescript
const { sendMessage, isLoading } = useChat(sessionId);

const handleSendMessage = async (e) => {
  e.preventDefault();
  await sendMessage(userMessage);
  setInputValue("");
};
```

### **JarvisAnalysisPanel.tsx** - Responses
```typescript
const { messages } = useChat(sessionId);

// Get latest response
const latestResponse = messages
  .filter(msg => msg.role === 'assistant')
  .slice(-1)[0];

// Display in typewriter effect
```

### **StatusBar.tsx** - Connection Status
```typescript
const { isConnected, sessionId } = useSession();

// Shows: BACKEND CONNECTED, SESSION ACTIVE
```

---

## 🧪 Testing

### **1. Check Backend Health**
```bash
curl http://localhost:3001/health
# Should return: { "status": "ok" }
```

### **2. Create Session**
```bash
curl -X POST http://localhost:3001/api/session \
  -H "Content-Type: application/json" \
  -d '{"userId":"test"}'
```

### **3. Send Chat Message**
```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "...",
    "userMessage": "Explain the App component"
  }'
```

### **4. Test UI**
1. Go to `http://localhost:5173`
2. Look for status: `BACKEND: CONNECTED`
3. Type in the input field and click "Send"
4. See response in JarvisAnalysisPanel

---

## 🔌 WebSocket Fallback

If WebSocket doesn't connect:
- System automatically falls back to HTTP
- Respects presence of connections gracefully
- No user experience interruption

**Check connection:**
```typescript
const { isConnected } = useChat(sessionId);
// true = WebSocket active, false = HTTP fallback
```

---

## 🚨 Troubleshooting

| Issue | Cause | Solution |
|-------|-------|----------|
| "BACKEND: OFFLINE" | Backend not running | `cd backend && npm run dev` |
| "SESSION: IDLE" | Session init failed | Check console for errors |
| Messages not sending | CORS issue | Check backend accepts origin |
| WebSocket fails | Port conflict | Change PORT in backend/.env |
| 404 errors | Wrong backend URL | Set `VITE_BACKEND_URL` correctly |

---

## 📝 Environment Variables

### **Frontend** (.env.local)
```env
VITE_BACKEND_URL=http://localhost:3001
```

### **Backend** (.env)
```env
VAPI_API_KEY=sk-...
VAPI_PUBLIC_KEY=pk-...
QDRANT_URL=http://localhost:6333
ANTHROPIC_API_KEY=sk-ant-...
```

---

## 🎯 Next Steps

**Now Connected! You Can:**

1. ✅ Chat with AI about your code
2. ✅ View relevant code snippets
3. ✅ See connection status in real-time
4. 🔄 Add voice integration (Vapi)
5. 🚀 Deploy to production

---

## 📚 Resources

- [Backend README](./backend/README.md) - Backend architecture
- [Hook Usage](./src/hooks/) - Hook implementation details
- [Vapi Docs](https://docs.vapi.ai) - For voice integration
- [Claude API](https://docs.anthropic.com) - LLM capabilities

---

## ⚡ Quick Restart

```bash
# Terminal A - Backend
cd backend && npm run dev

# Terminal B - Frontend  
npm run dev

# Visit: http://localhost:5173
```

**All set!** 🎉
