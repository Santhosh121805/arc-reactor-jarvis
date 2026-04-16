# Frontend Integration Guide

This guide shows how to integrate the Arc Reactor backend with your React frontend.

## 1. Copy Client Library

After setting up the backend, copy the `client.ts` file to your frontend:

```bash
cp backend/client.ts src/utils/arc-reactor-client.ts
```

## 2. Initialize Client

In your main app or a context provider:

```typescript
import { ArcReactorClient } from '@/utils/arc-reactor-client';

const arcClient = new ArcReactorClient({
  baseUrl: 'http://localhost:3001',
  userId: 'user-123', // or get from auth system
});
```

## 3. Use in Components

### Start Conversation

```typescript
import { useEffect, useState } from 'react';
import { arcClient } from '@/context/arc-reactor';

export function ChatWindow() {
  const [conversationId, setConversationId] = useState<string>();

  useEffect(() => {
    arcClient.startConversation().then((conv) => {
      setConversationId(conv.conversationId);
    });
  }, []);

  return <div>{conversationId && <p>Conversation: {conversationId}</p>}</div>;
}
```

### Send Messages

```typescript
async function handleSendMessage(message: string) {
  try {
    const response = await arcClient.sendMessage(message, 'debugging');
    console.log('Assistant:', response.message);
  } catch (error) {
    console.error('Error:', error);
  }
}
```

### Real-time WebSocket

```typescript
useEffect(() => {
  arcClient.openWebSocket((message) => {
    console.log('Real-time:', message);
  });

  arcClient.on('chat-response', (message) => {
    console.log('Response:', message.content);
  });

  return () => arcClient.closeWebSocket();
}, []);
```

## 4. Streaming Integration

For streaming responses, modify the backend response handling:

```typescript
const response = await arcClient.sendMessage(message);

// Stream chunks can be handled via WebSocket
arcClient.sendWebSocketMessage({
  type: 'chat',
  conversationId: conversationId,
  message: message,
});

arcClient.on('chat-response', (msg) => {
  setMessages((prev) => [...prev, msg.content]);
});
```

## 5. Voice Integration

### Using Vapi for Voice Calls

```typescript
async function initiateVoiceCall() {
  try {
    // First create an assistant
    const assistantResponse = await fetch('http://localhost:3001/api/voice/assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Developer Assistant',
        systemPrompt: 'You are a helpful developer assistant...',
      }),
    });

    const { assistantId } = await assistantResponse.json();

    // Then initiate the call
    const callResponse = await fetch('http://localhost:3001/api/voice/call', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assistantId: assistantId,
        phoneNumber: '+1234567890', // User's phone number
      }),
    });

    const { callId } = await callResponse.json();
    console.log('Voice call initiated:', callId);
  } catch (error) {
    console.error('Failed to initiate voice call:', error);
  }
}
```

## 6. Context Updates

Keep the backend aware of developer context:

```typescript
useEffect(() => {
  // Update when project context changes
  arcClient.updateDeveloperContext({
    projectType: 'web',
    language: 'typescript',
    frameworks: ['react', 'express'],
    currentTask: 'Building authentication',
  });
}, [projectType, language]);
```

## 7. Error Tracking

Automatically send errors to backend:

```typescript
useEffect(() => {
  window.addEventListener('error', (event) => {
    arcClient.recordError({
      type: 'JavaScript Error',
      message: event.message,
      stack: event.error?.stack,
      file: event.filename,
      line: event.lineno,
    });
  });
}, []);
```

## 8. Component Examples

### Chat Component

```typescript
import { useState, useEffect } from 'react';
import { arcClient } from '@/context/arc-reactor';
import { Message } from '@/types';

export function ChatComponent() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    arcClient.startConversation();
    arcClient.openWebSocket();
  }, []);

  const handleSend = async () => {
    if (!input.trim()) return;

    setLoading(true);
    try {
      const response = await arcClient.sendMessage(input, 'general');
      setMessages((prev) => [
        ...prev,
        { role: 'user', content: input },
        { role: 'assistant', content: response.message },
      ]);
      setInput('');
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-container">
      <div className="messages">
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            {msg.content}
          </div>
        ))}
      </div>
      <div className="input-area">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask JARVIS..."
          disabled={loading}
        />
        <button onClick={handleSend} disabled={loading}>
          Send
        </button>
      </div>
    </div>
  );
}
```

### Voice Control Component

```typescript
export function VoiceControl() {
  const [isRecording, setIsRecording] = useState(false);

  const handleVoiceClick = async () => {
    if (!isRecording) {
      setIsRecording(true);
      try {
        await arcClient.openWebSocket();
        arcClient.sendWebSocketMessage({
          type: 'context-update',
          currentTask: 'Voice interaction',
        });
      } catch (error) {
        console.error('Failed to start voice:', error);
      }
    } else {
      setIsRecording(false);
      arcClient.closeWebSocket();
    }
  };

  return (
    <button
      onClick={handleVoiceClick}
      className={isRecording ? 'recording' : ''}
    >
      🎤 {isRecording ? 'Listening...' : 'Voice'}
    </button>
  );
}
```

## 9. Context Provider Example

```typescript
import { createContext, useContext, ReactNode } from 'react';
import { ArcReactorClient } from '@/utils/arc-reactor-client';

const ArcReactorContext = createContext<ArcReactorClient | null>(null);

export function ArcReactorProvider({ children }: { children: ReactNode }) {
  const client = new ArcReactorClient({
    baseUrl: import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001',
    userId: localStorage.getItem('userId') || `user-${Date.now()}`,
  });

  return (
    <ArcReactorContext.Provider value={client}>
      {children}
    </ArcReactorContext.Provider>
  );
}

export function useArcReactor() {
  const context = useContext(ArcReactorContext);
  if (!context) {
    throw new Error('useArcReactor must be used within ArcReactorProvider');
  }
  return context;
}
```

## 10. Environment Variables

Add to your `.env.local`:

```env
VITE_BACKEND_URL=http://localhost:3001
VITE_VAPI_PUBLIC_KEY=your_vapi_public_key
```

## 11. TypeScript Setup

Update your `tsconfig.json` to include the client types:

```json
{
  "compilerOptions": {
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "types": ["node", "vite/client"]
  }
}
```

## 12. Testing the Integration

```typescript
// test.ts
import { arcClient } from '@/utils/arc-reactor-client';

async function testIntegration() {
  try {
    // Start conversation
    const conv = await arcClient.startConversation();
    console.log('✓ Conversation started:', conv.conversationId);

    // Send message
    const response = await arcClient.sendMessage('Hello!');
    console.log('✓ Message sent, response:', response.message);

    // Get stats
    const stats = await arcClient.getStats();
    console.log('✓ Backend stats:', stats);

    console.log('✅ Integration test passed!');
  } catch (error) {
    console.error('❌ Integration test failed:', error);
  }
}
```

## Troubleshooting

### CORS Issues
If you see CORS errors, ensure backend `.env` has correct `FRONTEND_URL`.

### WebSocket Connection Issues
Check that the backend is running and WebSocket endpoint is accessible.

### API Key Errors
Verify all API keys in backend `.env` are correct and have proper permissions.

For more information, see [Backend README](./README.md).
