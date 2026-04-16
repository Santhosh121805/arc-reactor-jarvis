import express from 'express';
import expressWs from 'express-ws';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';

import qdrant from './qdrant.js';
import llmService from './llm.js';
import vapiHandler from './vapiHandler.js';
import memory from './memory.js';
import fileWatcher from './fileWatcher.js';
import embedder from './embedder.js';

dotenv.config();

const app = express();
expressWs(app);

// CORS Middleware - Allow frontend to communicate
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Middleware
app.use(express.json());
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Initialize services
async function initialize() {
  console.log('🚀 Initializing Arc Reactor Backend...');
  
  // Initialize Qdrant (non-blocking)
  try {
    const qReady = await qdrant.initialize();
    if (qReady) {
      console.log('✅ Qdrant vector store initialized');
    } else {
      console.warn('⚠️  Qdrant initialization skipped - vector search will be limited');
    }
  } catch (error) {
    console.warn('⚠️  Qdrant connection error:', error.message);
    console.log('   → Backend will work without vector search');
  }

  // Start file watcher
  try {
    fileWatcher.start();
  } catch (error) {
    console.warn('⚠️  File watcher failed:', error.message);
  }

  console.log('✅ Services initialized');
}

// ============================================
// REST API Routes
// ============================================

/**
 * GET / - API Info
 */
app.get('/', (req, res) => {
  res.json({
    name: 'Arc Reactor - Jarvis Backend',
    version: '1.0.0',
    status: 'active',
    endpoints: {
      chat: 'POST /api/chat',
      startSession: 'POST /api/session',
      webhook: 'POST /api/vapi/webhook',
      context: 'POST /api/context',
      search: 'GET /api/search',
      stats: 'GET /api/stats',
    },
  });
});

/**
 * GET /health - Health Check
 */
app.get('/health', async (req, res) => {
  try {
    const stats = await qdrant.getStats();
    res.json({
      status: 'healthy',
      timestamp: new Date(),
      services: {
        qdrant: 'ok',
        vapi: 'ready',
        llm: 'ready',
      },
      stats,
    });
  } catch (error) {
    res.status(503).json({ status: 'unhealthy', error: error.message });
  }
});

/**
 * POST /api/session - Create Session
 */
app.post('/api/session', (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ error: 'userId required' });
  }

  const sessionId = memory.createSession(userId);
  const session = memory.getSession(sessionId);
  
  res.json({
    sessionId,
    userId,
    createdAt: new Date().toISOString(),
    context: session?.context || {},
  });
});

/**
 * POST /api/chat - Chat Endpoint
 */
app.post('/api/chat', async (req, res) => {
  try {
    const { sessionId, userMessage, contextType = 'general' } = req.body;

    if (!sessionId || !userMessage) {
      return res.status(400).json({ error: 'sessionId and userMessage required' });
    }

    const session = memory.getSession(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Add user message to history
    memory.addMessage(sessionId, 'user', userMessage);

    // Generate embedding for search
    const embedding = await embedder.embed(userMessage);

    // Search for relevant code
    const relevantCode = await qdrant.searchSimilar(embedding, 5);

    // Get conversation history
    const history = memory.getConversationHistory(sessionId);

    // Get system prompt
    const systemPrompt = await llmService.generateSystemPrompt(
      memory.getContext(sessionId)
    );

    // Call LLM
    const response = await llmService.chat(
      history.map(m => ({ role: m.role, content: m.content })),
      systemPrompt,
      relevantCode
    );

    // Add assistant response to history
    memory.addMessage(sessionId, 'assistant', response.content);

    res.json({
      message: response.content,
      relevantCode,
      usage: response.usage,
      session: {
        messageCount: history.length + 1,
        context: session.context,
      },
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/context - Update Context
 */
app.post('/api/context', (req, res) => {
  const { sessionId, projectPath, language, framework, currentFile, error } = req.body;

  if (!sessionId) {
    return res.status(400).json({ error: 'sessionId required' });
  }

  const updates = { projectPath, language, framework, currentFile };
  Object.keys(updates).forEach(key => updates[key] == null && delete updates[key]);

  const context = memory.updateContext(sessionId, updates);

  if (error) {
    memory.recordError(sessionId, error);
  }

  res.json({ context });
});

/**
 * GET /api/search - Search Code
 */
app.get('/api/search', async (req, res) => {
  try {
    const { q: query } = req.query;

    if (!query) {
      return res.status(400).json({ error: 'query required' });
    }

    const embedding = await embedder.embed(query);
    const results = await qdrant.searchSimilar(embedding, 10);

    res.json({
      query,
      results,
      count: results.length,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/stats - Statistics
 */
app.get('/api/stats', async (req, res) => {
  try {
    const qdrantStats = await qdrant.getStats();
    const sessionCount = memory.getSessionCount();

    res.json({
      vectorStore: qdrantStats,
      sessions: sessionCount,
      timestamp: new Date(),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// Vapi Webhook
// ============================================

/**
 * POST /api/vapi/webhook - Vapi Webhook Handler
 */
app.post('/api/vapi/webhook', (req, res) => {
  try {
    const signature = req.headers['x-vapi-signature'];
    const payload = req.body;

    // Verify signature
    const isValid = vapiHandler.verifySignature(payload, signature);
    if (!isValid) {
      console.warn('⚠️ Invalid Vapi signature');
      // For demo, still process it
    }

    const eventType = payload.type || 'unknown';

    console.log(`📞 Vapi Event: ${eventType}`);

    // Handle different event types
    if (payload.call) {
      const callData = vapiHandler.parseCallCompletion(payload);
      const info = vapiHandler.extractCallInfo(callData);

      console.log(`✓ Call completed - Duration: ${info.duration}s, Messages: ${info.messageCount}`);

      res.json({
        success: true,
        callData,
        info,
      });
    } else if (payload.message) {
      const msg = vapiHandler.parseMessage(payload);
      console.log(`✓ Message received: ${msg.role}`);
      res.json({ success: true, message: msg });
    } else {
      res.json({ success: true, event: eventType });
    }
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/vapi/process-audio - Process audio from local Vapi
 * Body: { sessionId, transcript, audioData? (base64 audio) }
 * Returns: { response: "text response", audioUrl?: "data:audio/wav;base64,..." }
 */
app.post('/api/vapi/process-audio', async (req, res) => {
  try {
    const { sessionId, transcript } = req.body;

    if (!sessionId || !transcript) {
      return res.status(400).json({ 
        error: 'sessionId and transcript required' 
      });
    }

    console.log(`🎙️ Local Vapi Audio: "${transcript}"`);

    // Get or create session
    let session = memory.getSession(sessionId);
    if (!session) {
      session = memory.createSession(`user-${Date.now()}`);
    }

    // Add user message to history
    memory.addMessage(sessionId, 'user', transcript);

    // Generate embedding for context search
    const embedding = await embedder.embed(transcript);
    const relevantCode = await qdrant.searchSimilar(embedding, 5);

    // Get conversation history
    const history = memory.getConversationHistory(sessionId);

    // Get system prompt
    const systemPrompt = await llmService.generateSystemPrompt(
      memory.getContext(sessionId)
    );

    // Call LLM with Groq
    const response = await llmService.chat(
      history.map(m => ({ role: m.role, content: m.content })),
      systemPrompt,
      relevantCode
    );

    // Add assistant response to history
    memory.addMessage(sessionId, 'assistant', response.content);

    console.log(`✅ Vapi Audio Response: "${response.content.substring(0, 100)}..."`);

    // Return text response (frontend will convert to speech)
    res.json({
      success: true,
      response: response.content,
      transcript,
      relevantCode: relevantCode.slice(0, 2), // Send just top 2 results
      usage: response.usage,
      sessionId,
    });
  } catch (error) {
    console.error('❌ Audio processing error:', error);
    res.status(500).json({ 
      error: error.message,
      success: false 
    });
  }
});

// ============================================
// WebSocket
// ============================================

/**
 * WebSocket /ws - Real-time Connection
 */
app.ws('/ws', (ws, req) => {
  const connectionId = uuidv4();
  console.log(`🔌 WebSocket connected: ${connectionId}`);

  ws.on('message', async (data) => {
    try {
      const msg = JSON.parse(data);

      if (msg.type === 'ping') {
        ws.send(JSON.stringify({ type: 'pong' }));
        return;
      }

      if (msg.type === 'chat' && msg.sessionId && msg.message) {
        const session = memory.getSession(msg.sessionId);
        if (!session) {
          ws.send(JSON.stringify({ error: 'Session not found' }));
          return;
        }

        // Process chat asynchronously
        memory.addMessage(msg.sessionId, 'user', msg.message);

        const embedding = await embedder.embed(msg.message);
        const relevant = await qdrant.searchSimilar(embedding, 3);
        const context = memory.getContext(msg.sessionId);
        const systemPrompt = await llmService.generateSystemPrompt(context);
        const history = memory.getConversationHistory(msg.sessionId);

        const response = await llmService.chat(
          history.map(m => ({ role: m.role, content: m.content })),
          systemPrompt,
          relevant
        );

        memory.addMessage(msg.sessionId, 'assistant', response.content);

        ws.send(
          JSON.stringify({
            type: 'response',
            message: response.content,
            relevant,
          })
        );
      }

      if (msg.type === 'context-update' && msg.sessionId) {
        memory.updateContext(msg.sessionId, {
          projectPath: msg.projectPath,
          language: msg.language,
          framework: msg.framework,
        });
        ws.send(JSON.stringify({ type: 'context-updated' }));
      }
    } catch (error) {
      console.error('WebSocket error:', error);
      ws.send(JSON.stringify({ error: error.message }));
    }
  });

  ws.on('close', () => {
    console.log(`🔌 WebSocket disconnected: ${connectionId}`);
  });
});

// ============================================
// Start Server
// ============================================

const PORT = process.env.PORT || 3001;

app.listen(PORT, async () => {
  await initialize();
  console.log(`\n🚀 Jarvis Backend running on http://localhost:${PORT}`);
  console.log(`📡 WebSocket: ws://localhost:${PORT}/ws`);
  console.log(`📱 API: http://localhost:${PORT}/health\n`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down...');
  fileWatcher.stop();
  process.exit(0);
});
