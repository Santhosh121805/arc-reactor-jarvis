# ⚡ Quick Start - Arc Reactor Companion

Get up and running in **10 minutes**.

---

## 🎯 What You'll Have

- ✅ Voice-first AI assistant ready to use
- ✅ Text chat interface
- ✅ Web voice calls (browser mic/speaker)
- ✅ Phone voice calls (Vapi integration)
- ✅ Code search across your project

---

## 🚀 5-Step Setup

### **Step 1: Get API Keys** (3 minutes)

#### **Vapi** (Voice calls)
1. Go to https://dashboard.vapi.ai
2. Login / Create account
3. Get **Public Key** (starts with `pk-`)
4. (Optional) Use code `vapixhackblr` for $30 credits

#### **Claude** (AI responses)
1. Go to https://console.anthropic.com
2. Create account & API key
3. Copy **API Key** (starts with `sk-ant-`)

#### **Qdrant** (Code search)
1. Option A: Use **Qdrant Cloud** (free tier at https://cloud.qdrant.io)
2. Option B: Use **Docker** (local, in-memory)

### **Step 2: Configure Backend** (1 minute)

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
VAPI_API_KEY=sk-your-vapi-key
VAPI_PUBLIC_KEY=pk-your-vapi-key
QDRANT_URL=http://localhost:6333
ANTHROPIC_API_KEY=sk-ant-your-claude-key
DEVELOPER_PROJECT_PATH=/path/to/your/project
```

### **Step 3: Configure Frontend** (1 minute)

```bash
cd ../
cp .env.example .env.local
```

Edit `.env.local`:
```env
VITE_BACKEND_URL=http://localhost:3001
VITE_VAPI_PUBLIC_KEY=pk-your-vapi-key
```

### **Step 4: Install & Index** (3 minutes)

**Terminal 1 - Backend:**
```bash
cd backend
npm install
npm run index
npm run dev
```

Wait for: `Server running on http://localhost:3001`

**Terminal 2 - Qdrant** (if using Docker):
```bash
docker run -p 6333:6333 qdrant/qdrant:latest
```

**Terminal 3 - Frontend:**
```bash
cd arc-reactor-companion
npm install
npm run dev
```

Wait for: `Local: http://localhost:5173/`

### **Step 5: Open & Test** (2 minutes)

1. Open browser: `http://localhost:5173`
2. Look for status: `BACKEND: CONNECTED`
3. Try text chat:
   - Type: "Explain the App component"
   - Click Send
   - See response in right panel
4. Try voice call:
   - Scroll down to "VOICE CALL" panel
   - Click "Start Web Call"
   - Say: "Tell me about React hooks"
   - Listen to Jarvis respond!

---

## ✅ Verification Checklist

- [ ] Backend running on `http://localhost:3001`
- [ ] Frontend running on `http://localhost:5173`
- [ ] Qdrant accessible on `http://localhost:6333`
- [ ] Status shows `BACKEND: CONNECTED`
- [ ] Can type text messages
- [ ] Can hear Jarvis respond
- [ ] Can start voice call
- [ ] Microphone permission granted

---

## 🧪 Quick Tests

### **Test Chat**
```
Type: "What files are in the src directory?"
Expected: List of files + code snippets
```

### **Test Voice**
```
Click: "Start Web Call"
Say: "Show me the React components"
Expected: Jarvis speaks response with code details
```

### **Test Phone** (Optional)
```
Enter: Your phone number
Click: "Start Phone Call"
Answer: Phone rings, talk to Jarvis
```

---

## 🎓 Common Questions

**Q: Do I need all API keys?**
- Vapi: Only if you want voice calls
- Claude: Yes (required for AI responses)
- Qdrant: Yes (vector search for code)

**Q: How much will this cost?**
- Free tier! Just pay for API usage (~$0.01-0.10 per chat)
- Vapi: $30 credits included (use code: vapixhackblr)

**Q: Can I use a different LLM?**
- Claude recommended (configured)
- Can swap for OpenAI with config change

**Q: Does this work offline?**
- Backend: Yes (if code indexed)
- Voice: No (needs Vapi)

**Q: How do I add my own code?**
- Update `DEVELOPER_PROJECT_PATH` in .env
- Run `npm run index`
- Restart backend

---

## 📂 What's where?

```
Your Project/
├── backend/                    ← Backend services
│   ├── server.js              ← Main app
│   ├── indexer.js             ← Code indexer
│   ├── qdrant.js              ← Vector DB
│   ├── llm.js                 ← Claude integration
│   └── .env                   ← Configuration
├── src/
│   ├── components/
│   │   ├── UserInputPanel.tsx ← Chat input
│   │   ├── VoiceCallPanel.tsx ← Voice UI
│   │   └── JarvisAnalysisPanel.tsx ← Responses
│   ├── hooks/
│   │   ├── useChat.ts         ← Chat logic
│   │   ├── useVapi.ts         ← Voice logic
│   │   └── useSession.ts      ← Session logic
│   └── pages/
│       └── Index.tsx          ← Main layout
└── .env.local                 ← Frontend config
```

---

## 🛠️ Troubleshooting

| Problem | Solution |
|---------|----------|
| "Backend offline" | Run `cd backend && npm run dev` |
| "Vapi not configured" | Add `VITE_VAPI_PUBLIC_KEY` to `.env.local` |
| Mic not working | Check browser permissions, reload |
| Qdrant connection failed | Run `docker run -p 6333:6333 qdrant/qdrant:latest` |
| No code search results | Run `npm run index` in backend |

---

## 📖 Full Documentation

For detailed guides, see:
- **[COMPLETE_IMPLEMENTATION.md](./COMPLETE_IMPLEMENTATION.md)** - Full reference
- **[FRONTEND_INTEGRATION.md](./FRONTEND_INTEGRATION.md)** - Frontend setup
- **[VAPI_SETUP.md](./VAPI_SETUP.md)** - Voice calling details
- **[backend/README.md](./backend/README.md)** - Backend architecture

---

## 🚀 Next Steps

**After getting started:**

1. ✅ Explore chat features (ask about your code)
2. ✅ Try web voice calls
3. ✅ Test phone calls (if needed)
4. ✅ Customize Vapi assistant (optional)
5. ✅ Deploy to production (Vercel + Railway)

---

## 💬 Need Help?

- [Vapi Discord](https://discord.gg/vapi) - Voice call support
- [Qdrant Discord](https://discord.gg/qdrant) - Vector DB support
- [GitHub Issues](https://github.com) - Report bugs

---

**You're all set! Open http://localhost:5173 and start chatting.** 🎉

Let Jarvis help with your code! 🚀
