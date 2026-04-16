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

### Base URL
```
http://localhost:3001
```

### Health Check
```bash
GET /health
```

### Chat Endpoints

#### Start Conversation
```bash
POST /api/chat/start
```

Response:
```json
{
  "conversationId": "uuid",
  "userId": "user-id",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

#### Send Message
```bash
POST /api/chat/message
Content-Type: application/json

{
  "conversationId": "uuid",
  "message": "How do I debug this error?",
  "contextType": "debugging"
}
```

#### Get Conversation History
```bash
GET /api/chat/:conversationId/history
```

#### Update Context
```bash
POST /api/chat/:conversationId/context

{
  "projectPath": "/path/to/project",
  "language": "python",
  "currentFile": "main.py"
}
```

### Developer Endpoints

#### Update Developer Context
```bash
POST /api/developer/context

{
  "projectType": "web",
  "language": "typescript",
  "frameworks": ["react", "express"],
  "currentTask": "Implementing authentication"
}
```

#### Record Error
```bash
POST /api/developer/error

{
  "type": "TypeError",
  "message": "Cannot read property 'map' of undefined",
  "file": "utils.ts",
  "line": 42,
  "stack": "..."
}
```

#### Store Code Snippet
```bash
POST /api/developer/code-snippet

{
  "language": "typescript",
  "code": "const handleClick = () => { ... }",
  "filename": "Button.tsx",
  "line": 10
}
```

#### Search Context
```bash
GET /api/developer/search?query=authentication%20error
```

### Voice Endpoints

#### Create Assistant
```bash
POST /api/voice/assistant

{
  "name": "Developer Assistant",
  "systemPrompt": "You are a helpful developer assistant..."
}
```

#### Initiate Call
```bash
POST /api/voice/call

{
  "assistantId": "assistant-uuid",
  "phoneNumber": "+1234567890",
  "customerId": "user-id"
}
```

#### Webhook (Vapi → Backend)
```bash
POST /api/voice/webhook

# Vapi will send call completion data here
```

## 🔌 WebSocket API

### Connection
```javascript
const ws = new WebSocket('ws://localhost:3001/ws?userId=your-user-id');
```

### Message Types

**Chat Message**
```json
{
  "type": "chat",
  "conversationId": "uuid",
  "message": "What is React?",
  "contextType": "learning"
}
```

**Context Update**
```json
{
  "type": "context-update",
  "projectPath": "/path/to/project",
  "language": "typescript",
  "frameworks": ["react"]
}
```

**Search Query**
```json
{
  "type": "query-search",
  "query": "authentication patterns"
}
```

### Response Types

- `connected` - Connection established
- `message-received` - User message acknowledged
- `context-found` - Relevant context retrieved
- `chat-response` - Assistant response
- `search-results` - Search results
- `error` - Error occurred

## 🏗️ Architecture

```
src/
├── services/          # Core business logic
│   ├── qdrant.service.ts      # Vector DB operations
│   ├── llm.service.ts         # LLM integration
│   ├── vapi.service.ts        # Voice API integration
│   ├── conversation.service.ts # Conversation management
│   ├── developer-context.service.ts # Context tracking
│   └── websocket.service.ts    # WebSocket handling
├── routes/            # API endpoints
│   ├── chat.routes.ts
│   ├── developer.routes.ts
│   ├── voice.routes.ts
│   └── health.routes.ts
├── middleware/        # Express middleware
│   └── auth.ts
├── types/            # TypeScript types
└── utils/            # Utilities
    ├── config.ts
    └── logger.ts
```

## 🔐 Security Considerations

1. **API Keys**: Store in environment variables, never commit to git
2. **JWT Tokens**: Implement proper JWT validation in production
3. **Webhook Verification**: Verify Vapi webhook signatures
4. **CORS**: Configure CORS for specific domains
5. **Rate Limiting**: Implement in production
6. **Input Validation**: Sanitize all user inputs

## 📊 Monitoring & Logging

Logs are written to:
- Console (development)
- `error.log` (errors only)
- `combined.log` (all logs)

Access stats:
```bash
GET /api/stats
```

## 🔧 Configuration

Key environment variables:

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 3001 | Server port |
| NODE_ENV | development | Environment |
| VAPI_API_KEY | - | Vapi API key |
| QDRANT_URL | http://localhost:6333 | Qdrant endpoint |
| LLM_PROVIDER | openai | LLM provider choice |
| OPENAI_API_KEY | - | OpenAI key |
| ANTHROPIC_API_KEY | - | Anthropic key |

## 📱 Frontend Integration

### JavaScript Client Example

```javascript
import { ArcReactorClient } from './client';

const client = new ArcReactorClient({
  baseUrl: 'http://localhost:3001',
  userId: 'user-123',
});

// Start conversation
const conversation = await client.chat.start();

// Send message
const response = await client.chat.sendMessage(
  conversation.conversationId,
  'Help me debug this React error',
  'debugging'
);

// Open WebSocket for real-time
client.openWebSocket((message) => {
  console.log('Received:', message);
});
```

See `client/` directory for complete client library.

## 🚢 Deployment

### Docker

```bash
docker build -t arc-reactor-backend .
docker run -p 3001:3001 \
  -e VAPI_API_KEY=$VAPI_API_KEY \
  -e OPENAI_API_KEY=$OPENAI_API_KEY \
  -e QDRANT_URL=http://qdrant:6333 \
  arc-reactor-backend
```

### Vercel/Netlify Functions

Modify `index.ts` to export handler:
```typescript
export default app;
```

### Traditional Server

```bash
npm run build
npm start
```

## 🆘 Troubleshooting

### Qdrant Connection Issues
```bash
# Test connection
curl http://localhost:6333/health
```

### OpenAI API Errors
- Check API key is valid
- Verify account has credits
- Check rate limits

### Vapi Integration Issues
- Verify Vapi credentials
- Check webhook URL is accessible
- Review Vapi logs at https://dashboard.vapi.ai

## 📚 Resources

- [Vapi Documentation](https://docs.vapi.ai) | [Discord](https://discord.gg/vapi)
- [Qdrant Documentation](https://qdrant.tech/documentation/) | [Discord](https://discord.gg/qdrant)
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference)
- [Anthropic Documentation](https://docs.anthropic.com)

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Submit a pull request

## 📄 License

MIT

## 🎯 Next Steps

1. ✅ Backend infrastructure built
2. ⏭️ Connect frontend WebSocket client
3. ⏭️ Implement voice call handling
4. ⏭️ Add GitHub API integration
5. ⏭️ Build mobile app support
