const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

export interface ChatRequest {
  sessionId: string;
  userMessage: string;
  context?: Record<string, unknown>;
}

export interface ChatResponse {
  response: string;
  relevantCode?: string[];
  context?: Record<string, unknown>;
  emotion?: string;
}

export interface SessionResponse {
  sessionId: string;
  userId: string;
  createdAt: string;
}

export interface SearchResult {
  code: string;
  metadata: Record<string, unknown>;
  similarity: number;
}

export interface StatsResponse {
  totalCodeBlocks: number;
  collections: string[];
  indexedFiles: number;
  searchLatency: number;
}

export const useBackendApi = () => {
  // Create a new session
  const createSession = async (userId: string): Promise<SessionResponse> => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      if (!response.ok) throw new Error('Failed to create session');
      return response.json();
    } catch (error) {
      console.error('Session creation error:', error);
      throw error;
    }
  };

  // Send chat message
  const sendChat = async (request: ChatRequest): Promise<ChatResponse> => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });
      if (!response.ok) throw new Error('Failed to send chat');
      return response.json();
    } catch (error) {
      console.error('Chat error:', error);
      throw error;
    }
  };

  // Update context
  const updateContext = async (
    sessionId: string,
    context: Record<string, unknown>
  ): Promise<void> => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/context`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, context }),
      });
      if (!response.ok) throw new Error('Failed to update context');
    } catch (error) {
      console.error('Context update error:', error);
      throw error;
    }
  };

  // Search code
  const searchCode = async (query: string): Promise<SearchResult[]> => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/search?q=${encodeURIComponent(query)}`);
      if (!response.ok) throw new Error('Failed to search');
      const data = await response.json();
      return data.results || [];
    } catch (error) {
      console.error('Search error:', error);
      return [];
    }
  };

  // Get stats
  const getStats = async (): Promise<StatsResponse> => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/stats`);
      if (!response.ok) throw new Error('Failed to get stats');
      return response.json();
    } catch (error) {
      console.error('Stats error:', error);
      throw error;
    }
  };

  // Check backend health
  const getHealth = async (): Promise<{ status: string }> => {
    try {
      const response = await fetch(`${BACKEND_URL}/health`);
      if (!response.ok) throw new Error('Backend unavailable');
      return response.json();
    } catch (error) {
      console.error('Health check error:', error);
      throw error;
    }
  };

  return {
    createSession,
    sendChat,
    updateContext,
    searchCode,
    getStats,
    getHealth,
    backendUrl: BACKEND_URL,
  };
};
