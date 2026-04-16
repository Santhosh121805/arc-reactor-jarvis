import { useState, useCallback, useEffect, useRef } from 'react';
import { useBackendApi, ChatResponse } from './useBackendApi';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  relevantCode?: string[];
  emotion?: string;
}

export interface UseChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  isConnected: boolean;
}

export const useChat = (sessionId: string | null) => {
  const { sendChat, backendUrl } = useBackendApi();
  const [state, setState] = useState<UseChatState>({
    messages: [],
    isLoading: false,
    error: null,
    isConnected: false,
  });

  const wsRef = useRef<WebSocket | null>(null);

  // Initialize WebSocket
  useEffect(() => {
    if (!sessionId) return;

    try {
      const wsUrl = backendUrl.replace('http', 'ws') + '/ws';
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('WebSocket connected');
        setState((prev) => ({ ...prev, isConnected: true, error: null }));
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.type === 'chat') {
            setState((prev) => ({
              ...prev,
              messages: [
                ...prev.messages,
                {
                  id: `msg-${Date.now()}`,
                  role: 'assistant',
                  content: message.message,
                  timestamp: Date.now(),
                  relevantCode: message.relevant,
                  emotion: message.emotion,
                },
              ],
            }));
          }
        } catch (err) {
          console.error('WebSocket message parse error:', err);
        }
      };

      ws.onerror = () => {
        setState((prev) => ({
          ...prev,
          error: 'WebSocket connection error',
          isConnected: false,
        }));
      };

      ws.onclose = () => {
        console.log('WebSocket disconnected');
        setState((prev) => ({ ...prev, isConnected: false }));
      };

      wsRef.current = ws;

      return () => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
          wsRef.current.close();
        }
      };
    } catch (err) {
      console.error('WebSocket initialization error:', err);
      setState((prev) => ({
        ...prev,
        error: 'Failed to connect to WebSocket',
        isConnected: false,
      }));
    }
  }, [sessionId, backendUrl]);

  // Send message via REST (with fallback to HTTP polling)
  const sendMessage = useCallback(
    async (userMessage: string) => {
      if (!sessionId) return;

      const userMsg: Message = {
        id: `msg-${Date.now()}`,
        role: 'user',
        content: userMessage,
        timestamp: Date.now(),
      };

      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, userMsg],
        isLoading: true,
        error: null,
      }));

      try {
        // Try WebSocket first
        if (wsRef.current?.readyState === WebSocket.OPEN) {
          wsRef.current.send(
            JSON.stringify({
              type: 'chat',
              sessionId,
              message: userMessage,
            })
          );
        } else {
          // Fallback to HTTP
          const response: ChatResponse = await sendChat({
            sessionId,
            userMessage,
          });

          const assistantMsg: Message = {
            id: `msg-${Date.now()}`,
            role: 'assistant',
            content: response.response,
            timestamp: Date.now(),
            relevantCode: response.relevantCode,
            emotion: response.emotion,
          };

          setState((prev) => ({
            ...prev,
            messages: [...prev.messages, assistantMsg],
            isLoading: false,
          }));
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
        setState((prev) => ({
          ...prev,
          error: errorMessage,
          isLoading: false,
        }));
      }
    },
    [sessionId, sendChat]
  );

  // Clear messages
  const clearMessages = useCallback(() => {
    setState((prev) => ({ ...prev, messages: [] }));
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  return {
    ...state,
    sendMessage,
    clearMessages,
    clearError,
  };
};
