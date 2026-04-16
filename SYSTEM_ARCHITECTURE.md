# Arc Reactor Companion - Complete System

A voice-first AI agent that enhances the developer experience through real-time conversational assistance, powered by cutting-edge AI and distributed systems.

## 🎯 Project Overview

Arc Reactor Companion is a full-stack voice-enabled development assistant that:

- **Speaks**: Real-time voice conversations via Vapi integration
- **Understands**: Project context awareness and semantic reasoning
- **Remembers**: Semantic storage via Qdrant vector database
- **Learns**: From errors, code patterns, and developer workflows
- **Integrates**: Seamlessly with your development tools and IDE

## 📦 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend Application                      │
│              (React/TypeScript/Vite)                         │
│         - Chat UI                                            │
│         - Voice Controls                                     │
│         - Code Editor Integration                            │
└─────────────────┬───────────────────────────────────────────┘
                  │ REST API + WebSocket
                  ↓
┌─────────────────────────────────────────────────────────────┐
│                   Backend Server                             │
│            (Node.js/Express/TypeScript)                      │
│  ┌──────────────────────────────────────────────────────┐   │
│  │           Core Services                               │   │
│  │  - Chat Engine (Conversation Management)              │   │
│  │  - LLM Service (OpenAI/Anthropic)                     │   │
│  │  - WebSocket Handler (Real-time Comms)                │   │
│  │  - Developer Context Service                          │   │
│  └──────────────────────────────────────────────────────┘   │
└─────┬──────────────┬──────────────┬────────────────────────┘
      │              │              │
      ↓              ↓              ↓
┌──────────┐  ┌─────────────┐  ┌──────────┐
│   Vapi   │  │  Qdrant     │  │   LLM    │
│ (Voice)  │  │ (Vectors)   │  │ (Reasoning)
│          │  │             │  │          │
└──────────┘  └─────────────┘  └──────────┘
```

## 🚀 Quick Start

See [QUICK_START.md](./QUICK_START.md) for 5-minute setup.

### TL;DR

```bash
# 1. Setup Backend
cd backend
npm install
cp .env.example .env  # Fill with API keys

# 2. Start Qdrant
docker run -p 6333:6333 qdrant/qdrant:latest

# 3. Run Backend
npm run dev

# 4. Run Frontend (in new terminal)
npm run dev

# Open http://localhost:5173
```

## 🎯 Core Features

### 1. **Voice-First Interface**
- Real-time voice conversations
- Vapi integration for phone/voice calls
- Voice-to-text and text-to-speech
- Natural conversational flow

### 2. **Intelligent Context Understanding**
- Project type detection
- Language framework identification
- Error tracking and analysis
- Code snippet storage and retrieval

### 3. **Semantic Search & Retrieval**
- Vector-based code and context storage
- Similarity-based context matching
- Relevant documentation retrieval
- Previous solution recommendations

### 4. **Developer-Specific Assistance**
- Debugging help with error context
- Code explanation and review
- Best practices guidance
- Framework-specific advice

### 5. **Real-Time Communication**
- WebSocket for live updates
- Streaming responses
- Presence awareness
- Connection management

## 📂 Project Structure

```
arc-reactor-companion/
├── frontend/                          # React app
│   ├── src/
│   │   ├── components/               # UI components
│   │   ├── hooks/                    # Custom hooks
│   │   ├── pages/                    # Pages
│   │   ├── lib/                      # Utilities
│   │   └── App.tsx
│   └── ...config files
│
├── backend/                           # Node.js/Express backend
│   ├── src/
│   │   ├── services/                 # Core services
│   │   │   ├── qdrant.service.ts     # Vector DB
│   │   │   ├── llm.service.ts        # LLM integration
│   │   │   ├── vapi.service.ts       # Voice integration
│   │   │   ├── conversation.service.ts
│   │   │   ├── developer-context.service.ts
│   │   │   └── websocket.service.ts
│   │   ├── routes/                   # API endpoints
│   │   ├── middleware/               # Express middleware
│   │   ├── types/                    # TypeScript types
│   │   └── index.ts                  # Server entry
│   ├── client.ts                     # Frontend client lib
│   ├── package.json
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── README.md                     # Backend docs
│   ├── INTEGRATION_GUIDE.md          # Frontend integration
│   └── .env.example
│
├── QUICK_START.md                     # Quick setup guide
├── README.md                          # This file
├── package.json                       # Root package config
└── ...other files
```

## 🔧 Technology Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **UI Components** - shadcn/ui collection
- **WebSocket** - Real-time communication

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **TypeScript** - Type safety
- **Vapi SDK** - Voice integration
- **Qdrant JS Client** - Vector DB
- **OpenAI/Anthropic SDK** - LLM integration
- **WebSocket (express-ws)** - Real-time comms

### Infrastructure
- **Vapi** - Voice AI platform
- **Qdrant** - Vector database
- **OpenAI/Anthropic** - Large language models
- **Docker** - Containerization

## 📚 API Reference

### REST Endpoints (Complete)

#### Chat Management
```
POST   /api/chat/start              # Start new conversation
POST   /api/chat/message            # Send message
GET    /api/chat/:id/history        # Get conversation history
POST   /api/chat/:id/context        # Update context
POST   /api/chat/:id/end            # End conversation
```

#### Developer Context
```
GET    /api/developer/context           # Get user context
POST   /api/developer/context           # Update context
POST   /api/developer/error             # Record error
POST   /api/developer/code-snippet      # Store code snippet
GET    /api/developer/search            # Search stored context
POST   /api/developer/frameworks        # Detect frameworks
POST   /api/developer/project-type      # Detect project type
```

#### Voice Integration
```
POST   /api/voice/assistant             # Create voice assistant
POST   /api/voice/call                  # Initiate voice call
POST   /api/voice/webhook               # Vapi webhook handler
GET    /api/voice/call/:id              # Get call info
GET    /api/voice/system-prompt         # Get system prompt
```

#### System
```
GET    /                                # API documentation
GET    /health                          # Health check
GET    /api/stats                       # Backend statistics
```

### WebSocket Events

**Client → Server**
- `chat` - Send message
- `context-update` - Update developer context
- `query-search` - Search for content
- `ping` - Keep-alive

**Server → Client**
- `connected` - Connection established
- `message-received` - Message acknowledged
- `context-found` - Relevant context retrieved
- `chat-response` - Assistant response
- `search-results` - Search results
- `pong` - Keep-alive response
- `error` - Error occurred

## 🔐 Security

### Environment Variables
- Never commit `.env` files
- Use strong API keys
- Rotate keys regularly
- Use separate keys per environment

### Authentication
- API key support
- JWT token support (ready for implementation)
- Simple session IDs for demo

### CORS
- Configured for localhost in dev
- Update for production domains

### Data Privacy
- Conversations stored in memory (backend-specific)
- Implement persistence layer for production
- Comply with data protection regulations

## 📊 Performance Considerations

- **Vector Database**: Qdrant is optimized for similarity search
- **Streaming Responses**: WebSocket streaming for large responses
- **Caching**: Context cached in service layer
- **Rate Limiting**: Ready for implementation
- **Connection Pooling**: LLM API connection management

## 🚢 Deployment

### Development
```bash
npm run dev  # Both frontend and backend
```

### Production Build
```bash
# Backend
cd backend
npm run build
npm start

# Frontend  
npm run build
npm run preview
```

### Docker Compose (Recommended)
```bash
cd backend
docker-compose up -d
```

### Cloud Platforms
- **Vercel**: Deploy frontend
- **Railway/Render**: Deploy backend
- **AWS/GCP/Azure**: Full deployment options

See [Backend README](./backend/README.md#-deployment) for detailed deployment guide.

## 🎓 Learning Resources

- **Vapi Documentation**: https://docs.vapi.ai
- **Qdrant Docs**: https://qdrant.tech/documentation/
- **OpenAI API**: https://platform.openai.com/docs
- **Anthropic Docs**: https://docs.anthropic.com
- **Express.js**: https://expressjs.com
- **React**: https://react.dev

## 🆘 Troubleshooting

### Common Issues

**Backend won't start**
- Check Node.js version (18+)
- Verify all API keys in `.env`
- Ensure port 3001 is available

**Qdrant connection failed**
- Start Docker container or cloud instance
- Verify `QDRANT_URL` in `.env`

**Frontend can't connect to backend**
- Ensure backend running on 3001
- Check `FRONTEND_URL` in backend `.env`
- CORS might be the issue

**Voice not working**
- Verify Vapi API keys
- Check WebSocket connection
- Review browser console for errors

**LLM returning errors**
- Verify API key is correct
- Check account has credit/quota
- Review error logs in `combined.log`

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Submit a pull request

## 📄 License

MIT

## 🙏 Acknowledgments

- **Vapi** for voice AI infrastructure
- **Qdrant** for vector search
- **OpenAI/Anthropic** for language models
- **React & Node.js** communities

## 🚀 What's Next?

- [ ] GitHub API integration for code context
- [ ] IDE extension development
- [ ] Advanced voice commands
- [ ] Team collaboration features
- [ ] Mobile app version
- [ ] Custom LLM fine-tuning
- [ ] Advanced analytics dashboard

## 📝 Notes

- This is a demonstration of AI integration in developer tools
- Designed as testbed for voice-first interactions
- Extensible architecture for additional integrations
- Focus on developer experience and practical assistance

---

**Built with ❤️ for developers, by AI enthusiasts.**

Start with [QUICK_START.md](./QUICK_START.md) for immediate setup!
