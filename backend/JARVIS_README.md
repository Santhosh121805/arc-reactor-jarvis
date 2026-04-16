# 🤖 Jarvis Backend - Arc Reactor Companion

Lightweight, modular backend for voice-first developer assistance with **Vapi** (voice), **Qdrant** (code vectors), and **Claude** (AI).

## 📂 Modules

| Module | Purpose |
|--------|---------|
| **server.js** | Express + WebSocket + Vapi webhook handler |
| **indexer.js** | Reads code → embeds → stores in Qdrant |
| **qdrant.js** | Vector DB wrapper for semantic search |
| **llm.js** | Claude API for AI responses |
| **memory.js** | Session & context management |
| **embedder.js** | Text → embeddings (simple hash-based) |
| **fileWatcher.js** | Live code indexing on file changes |
| **vapiHandler.js** | Parses Vapi webhook events |

## ⚡ Quick Start

### 1. Setup
```bash
npm install
cp .env.example .env
# Edit .env with your API keys
```

### 2. Start Qdrant
```bash
docker run -p 6333:6333 qdrant/qdrant:latest
```

### 3. Index Project
```bash
npm run index
```

### 4. Start Server
```bash
npm run dev
```

Server: `http://localhost:3001`

## 🔑 Environment Variables

```env
# Server
PORT=3001
NODE_ENV=development

# Vapi (get from https://go.vapi.ai - code: vapixhackblr for $30)
VAPI_API_KEY=sk-...
VAPI_PUBLIC_KEY=pk-...

# Qdrant (use Docker or https://cloud.qdrant.io)
QDRANT_URL=http://localhost:6333
QDRANT_API_KEY=

# Claude API
ANTHROPIC_API_KEY=sk-ant-...

# Project context
DEVELOPER_PROJECT_PATH=/path/to/project
DEVELOPER_LANGUAGE=typescript
DEVELOPER_FRAMEWORK=react

# File watching
WATCH_EXTENSIONS=.ts,.tsx,.js,.jsx,.py
IGNORE_PATTERNS=node_modules,dist,build,.git
```

## 📡 API Endpoints

### Chat
```
POST /api/session → get sessionId
POST /api/chat → {sessionId, userMessage} → response
POST /api/context → update project context
GET /api/search?q=query → search code
```

### Health
```
GET / → API info
GET /health → status
GET /api/stats → statistics
```

### Webhooks
```
POST /api/vapi/webhook ← Vapi sends call events here
```

## 🔌 WebSocket

```javascript
const ws = new WebSocket('ws://localhost:3001/ws');

// Chat
ws.send(JSON.stringify({
  type: 'chat',
  sessionId: '...',
  message: 'Help with this error'
}));

// Listen
ws.onmessage = e => {
  const { type, message, relevant } = JSON.parse(e.data);
};
```

## 🎯 Workflow

```
1. npm run index       → Indexes your codebase
2. npm run dev        → Server listens on 3001
3. POST /api/session  → Create session
4. POST /api/chat     → Send message
5. ← Get response with relevant code
```

## 🚀 Features

✅ Voice conversations (Vapi)
✅ Code context retrieval (Qdrant)
✅ AI responses (Claude)
✅ Live file indexing
✅ WebSocket real-time
✅ Session management
✅ Error tracking
✅ Webhook support

## 📖 Module Details

### server.js
Express server with:
- REST API routes
- WebSocket endpoint
- Vapi webhook handler
- Service initialization

### indexer.js
Code indexing:
- Reads all files  
- Splits into chunks
- Generates embeddings
- Stores in Qdrant

### qdrant.js
Vector database:
- Store code blocks
- Similarity search
- Collection stats

### llm.js
Claude integration:
- Generate responses
- Explain errors
- Create embeddings

### memory.js
Session management:
- Create sessions
- Store messages
- Track context
- Record errors

### fileWatcher.js
Live indexing:
- Watch directory
- Auto-embed changes
- Handle deletions

### vapiHandler.js
Vapi integration:
- Parse webhooks
- Extract call info
- Detect emotion

### embedder.js
Text embeddings:
- Hash-based for demo
- Simple similarity calc

## 🧪 Test

```bash
# Health
curl http://localhost:3001/health

# Create session
curl -X POST http://localhost:3001/api/session \
  -H "Content-Type: application/json" \
  -d '{"userId":"test"}'

# Chat
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "...",
    "userMessage": "Explain React"
  }'
```

## 🔧 Common Issues

| Issue | Solution |
|-------|----------|
| Qdrant connection failed | Run `docker run -p 6333:6333 qdrant/qdrant:latest` |
| API key error | Check `.env` credentials are correct |
| Files not indexing | Verify `DEVELOPER_PROJECT_PATH` is correct |
| WebSocket connect fails | Ensure server running on 3001 |

## 📚 Resources

- [Vapi Docs](https://docs.vapi.ai) • [Discord](https://discord.gg/vapi)
- [Qdrant Docs](https://qdrant.tech/documentation/) • [Discord](https://discord.gg/qdrant)
- [Claude API](https://docs.anthropic.com)

## 📝 License

MIT

---

**Get started:** `npm run dev` 🚀
