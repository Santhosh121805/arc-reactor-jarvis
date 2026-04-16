/**
 * Arc Reactor Companion - Frontend Client Library
 * 
 * This client library provides a simple interface to communicate with the backend
 * from the React frontend application.
 */

export interface ChatStartResponse {
  conversationId: string;
  userId: string;
  createdAt: string;
}

export interface CodeContext {
  id: string;
  filename: string;
  language: string;
  code: string;
  lineStart: number;
  lineEnd: number;
}

export interface MessageResponse {
  message: string;
  metadata: {
    messageId: string;
    tokensUsed: { input: number; output: number };
    model: string;
    provider: "openai" | "anthropic";
    relevantContext: CodeContext[];
  };
}

export interface ConversationMetadata {
  totalMessages: number;
  lastActivity: string;
  [key: string]: string | number;
}

export interface ConversationHistory {
  conversationId: string;
  messages: Message[];
  metadata: ConversationMetadata;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface ErrorInfo {
  type: string;
  message: string;
  file: string;
  line: number;
  timestamp: string;
}

export interface DeveloperContext {
  projectType?: string;
  language?: string;
  frameworks?: string[];
  currentTask?: string;
  recentErrors?: ErrorInfo[];
}

interface WSMessage {
  type: string;
  data?: Record<string, unknown>;
  [key: string]: string | Record<string, unknown> | undefined;
}

/**
 * Arc Reactor Backend Client
 */
export class ArcReactorClient {
  private baseUrl: string;
  private userId: string;
  private ws?: WebSocket;
  private wsListeners: Map<string, Set<(msg: WSMessage) => void>> = new Map();
  private conversationId?: string;

  constructor(config: { baseUrl: string; userId?: string }) {
    this.baseUrl = config.baseUrl;
    this.userId = config.userId || `user-${Date.now()}`;
  }

  /**
   * Start a new conversation
   */
  async startConversation(): Promise<ChatStartResponse> {
    const response = await fetch(`${this.baseUrl}/api/chat/start`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-User-ID": this.userId,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to start conversation");
    }

    const data = await response.json();
    this.conversationId = data.conversationId;
    return data;
  }

  /**
   * Send a message to the assistant
   */
  async sendMessage(
    message: string,
    contextType: string = "general"
  ): Promise<MessageResponse> {
    if (!this.conversationId) {
      throw new Error("No active conversation. Call startConversation() first.");
    }

    const response = await fetch(`${this.baseUrl}/api/chat/message`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-User-ID": this.userId,
      },
      body: JSON.stringify({
        conversationId: this.conversationId,
        message,
        contextType,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to send message");
    }

    return await response.json();
  }

  /**
   * Get conversation history
   */
  async getHistory(): Promise<ConversationHistory> {
    if (!this.conversationId) {
      throw new Error("No active conversation");
    }

    const response = await fetch(
      `${this.baseUrl}/api/chat/${this.conversationId}/history`,
      {
        headers: {
          "X-User-ID": this.userId,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch history");
    }

    return await response.json();
  }

  /**
   * Update conversation context
   */
  async updateContext(context: DeveloperContext): Promise<void> {
    if (!this.conversationId) {
      throw new Error("No active conversation");
    }

    const response = await fetch(
      `${this.baseUrl}/api/chat/${this.conversationId}/context`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-User-ID": this.userId,
        },
        body: JSON.stringify(context),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to update context");
    }
  }

  /**
   * End conversation
   */
  async endConversation(): Promise<void> {
    if (!this.conversationId) {
      return;
    }

    const response = await fetch(
      `${this.baseUrl}/api/chat/${this.conversationId}/end`,
      {
        method: "POST",
        headers: {
          "X-User-ID": this.userId,
        },
      }
    );

    if (!response.ok) {
      console.error("Failed to end conversation");
    }

    this.conversationId = undefined;
  }

  /**
   * Update developer context
   */
  async updateDeveloperContext(
    context: Partial<DeveloperContext>
  ): Promise<DeveloperContext> {
    const response = await fetch(`${this.baseUrl}/api/developer/context`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-User-ID": this.userId,
      },
      body: JSON.stringify(context),
    });

    if (!response.ok) {
      throw new Error("Failed to update developer context");
    }

    return await response.json();
  }

  /**
   * Record an error
   */
  async recordError(error: {
    type: string;
    message: string;
    stack?: string;
    file?: string;
    line?: number;
  }): Promise<void> {
    const response = await fetch(`${this.baseUrl}/api/developer/error`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-User-ID": this.userId,
      },
      body: JSON.stringify(error),
    });

    if (!response.ok) {
      console.error("Failed to record error");
    }
  }

  /**
   * Store a code snippet
   */
  async storeCodeSnippet(snippet: {
    language: string;
    code: string;
    filename?: string;
    line?: number;
  }): Promise<string> {
    const response = await fetch(`${this.baseUrl}/api/developer/code-snippet`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-User-ID": this.userId,
      },
      body: JSON.stringify(snippet),
    });

    if (!response.ok) {
      throw new Error("Failed to store code snippet");
    }

    const data = await response.json();
    return data.snippetId;
  }

  /**
   * Search for relevant context
   */
  async search(query: string): Promise<CodeContext[]> {
    const response = await fetch(
      `${this.baseUrl}/api/developer/search?query=${encodeURIComponent(query)}`,
      {
        headers: {
          "X-User-ID": this.userId,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to search");
    }

    const data = await response.json();
    return data.results;
  }

  /**
   * Open WebSocket connection for real-time communication
   */
  openWebSocket(onMessage?: (message: WSMessage) => void): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const protocol = this.baseUrl.startsWith("https") ? "wss" : "ws";
        const wsUrl = `${protocol}://${this.baseUrl.replace(
          /^https?:\/\//,
          ""
        )}/ws?userId=${this.userId}`;

        this.ws = new WebSocket(wsUrl);

        this.ws.onopen = () => {
          console.log("WebSocket connected");
          resolve();
        };

        this.ws.onmessage = (event: MessageEvent<string>) => {
          try {
            const message = JSON.parse(event.data) as WSMessage;
            onMessage?.(message);
            this.emit(message.type, message);
          } catch (error) {
            console.error("Failed to parse WebSocket message:", error);
          }
        };

        this.ws.onerror = (error: Event) => {
          console.error("WebSocket error:", error);
          reject(error);
        };

        this.ws.onclose = () => {
          console.log("WebSocket disconnected");
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Send message via WebSocket
   */
  sendWebSocketMessage(message: WSMessage): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error("WebSocket is not connected");
    }

    this.ws.send(JSON.stringify(message));
  }

  /**
   * Listen to WebSocket message type
   */
  on(messageType: string, callback: (message: WSMessage) => void): void {
    if (!this.wsListeners.has(messageType)) {
      this.wsListeners.set(messageType, new Set());
    }
    this.wsListeners.get(messageType)!.add(callback);
  }

  /**
   * Remove WebSocket listener
   */
  off(messageType: string, callback: (message: WSMessage) => void): void {
    this.wsListeners.get(messageType)?.delete(callback);
  }

  /**
   * Emit WebSocket message to listeners
   */
  private emit(messageType: string, message: WSMessage): void {
    this.wsListeners.get(messageType)?.forEach((callback) => {
      callback(message);
    });
  }

  /**
   * Close WebSocket connection
   */
  closeWebSocket(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = undefined;
    }
  }

  /**
   * Get backend stats
   */
  async getStats(): Promise<Record<string, unknown>> {
    const response = await fetch(`${this.baseUrl}/api/stats`, {
      headers: {
        "X-User-ID": this.userId,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch stats");
    }

    return await response.json();
  }

  /**
   * Get current conversation ID
   */
  getConversationId(): string | undefined {
    return this.conversationId;
  }

  /**
   * Get current user ID
   */
  getUserId(): string {
    return this.userId;
  }
}

export default ArcReactorClient;
