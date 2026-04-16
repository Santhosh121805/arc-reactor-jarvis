import { useState, useCallback, useEffect } from 'react';
import { useBackendApi } from './useBackendApi';

export interface UseSessionState {
  sessionId: string | null;
  userId: string;
  isLoading: boolean;
  error: string | null;
  isConnected: boolean;
}

const STORAGE_KEY = 'jarvis_session_id';
const USER_KEY = 'jarvis_user_id';

export const useSession = () => {
  const { createSession, getHealth } = useBackendApi();
  const [state, setState] = useState<UseSessionState>({
    sessionId: localStorage.getItem(STORAGE_KEY),
    userId: localStorage.getItem(USER_KEY) || `user-${Math.random().toString(36).substr(2, 9)}`,
    isLoading: false,
    error: null,
    isConnected: false,
  });

  // Check backend connection on mount
  useEffect(() => {
    const checkConnection = async () => {
      try {
        await getHealth();
        setState((prev) => ({ ...prev, isConnected: true, error: null }));
      } catch (err) {
        setState((prev) => ({
          ...prev,
          isConnected: false,
          error: 'Backend not available. Make sure the server is running.',
        }));
      }
    };

    checkConnection();
    const interval = setInterval(checkConnection, 10000); // Check every 10s
    return () => clearInterval(interval);
  }, [getHealth]);

  // Create new session
  const initSession = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const response = await createSession(state.userId);
      localStorage.setItem(STORAGE_KEY, response.sessionId);
      localStorage.setItem(USER_KEY, state.userId);
      setState((prev) => ({
        ...prev,
        sessionId: response.sessionId,
        isLoading: false,
      }));
      return response.sessionId;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create session';
      setState((prev) => ({
        ...prev,
        error: errorMessage,
        isLoading: false,
      }));
      throw err;
    }
  }, [state.userId, createSession]);

  // Clear session
  const clearSession = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(USER_KEY);
    setState((prev) => ({
      ...prev,
      sessionId: null,
      userId: `user-${Math.random().toString(36).substr(2, 9)}`,
    }));
  }, []);

  // Set user ID
  const setUserId = useCallback((userId: string) => {
    localStorage.setItem(USER_KEY, userId);
    setState((prev) => ({ ...prev, userId }));
  }, []);

  return {
    ...state,
    initSession,
    clearSession,
    setUserId,
  };
};
