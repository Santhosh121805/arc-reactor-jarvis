import dotenv from 'dotenv';

dotenv.config();

class MemoryManager {
  constructor() {
    this.sessions = new Map();
    this.maxMessages = 20;
    this.sessionTimeout = 30 * 60 * 1000; // 30 minutes
  }

  createSession(userId) {
    const sessionId = `${userId}-${Date.now()}`;
    const session = {
      id: sessionId,
      userId,
      messages: [],
      context: {
        language: process.env.DEVELOPER_LANGUAGE || 'typescript',
        framework: process.env.DEVELOPER_FRAMEWORK || 'react',
        projectPath: process.env.DEVELOPER_PROJECT_PATH || '.',
        currentFile: null,
        lastError: null,
      },
      createdAt: Date.now(),
      lastActivity: Date.now(),
    };

    this.sessions.set(sessionId, session);
    console.log(`🔐 Session created: ${sessionId}`);
    return sessionId;
  }

  getSession(sessionId) {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.lastActivity = Date.now();
    }
    return session;
  }

  addMessage(sessionId, role, content) {
    const session = this.getSession(sessionId);
    if (!session) return null;

    session.messages.push({
      role,
      content,
      timestamp: Date.now(),
    });

    // Keep only last N messages
    if (session.messages.length > this.maxMessages) {
      session.messages = session.messages.slice(-this.maxMessages);
    }

    session.lastActivity = Date.now();
    return session;
  }

  getConversationHistory(sessionId) {
    const session = this.getSession(sessionId);
    return session?.messages || [];
  }

  updateContext(sessionId, contextUpdates) {
    const session = this.getSession(sessionId);
    if (session) {
      session.context = { ...session.context, ...contextUpdates };
      session.lastActivity = Date.now();
    }
    return session?.context;
  }

  recordError(sessionId, error) {
    const session = this.getSession(sessionId);
    if (session) {
      session.context.lastError = {
        type: error.type,
        message: error.message,
        file: error.file,
        line: error.line,
        timestamp: Date.now(),
      };
      session.lastActivity = Date.now();
    }
  }

  cleanupOldSessions() {
    const now = Date.now();
    for (const [id, session] of this.sessions.entries()) {
      if (now - session.lastActivity > this.sessionTimeout) {
        this.sessions.delete(id);
        console.log(`🧹 Cleaned up session: ${id}`);
      }
    }
  }

  getSessionCount() {
    return this.sessions.size;
  }

  getContext(sessionId) {
    const session = this.getSession(sessionId);
    return session?.context || {};
  }
}

export default new MemoryManager();
