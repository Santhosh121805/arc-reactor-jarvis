# 🎤 Vapi Voice Integration Guide

Complete setup for voice-first calling in Arc Reactor Companion.

## ✅ What's Integrated

| Feature | Status |
|---------|--------|
| Web voice calls (browser mic/speaker) | ✅ Ready |
| Phone calls to any number | ✅ Ready |
| Call transcript capture | ✅ Ready |
| Volume indicator | ✅ Ready |
| Call duration tracking | ✅ Ready |
| Error handling | ✅ Ready |
| Auto-connection to backend | ✅ Ready |

---

## 🚀 Quick Setup (5 minutes)

### **Step 1: Get Vapi Public Key**

1. Go to [Vapi Dashboard](https://dashboard.vapi.ai)
2. Navigate to **Settings** → **API Keys**
3. Copy your **Public Key** (starts with `pk-`)
4. Add to `.env.local`:

```env
VITE_VAPI_PUBLIC_KEY=pk-xxxxxxxxxxxx
```

### **Step 2: Get $30 Credits** (Optional but recommended for testing)

1. Use code `vapixhackblr` on [Vapi Sign Up](https://go.vapi.ai)
2. Adds $30 to your account (~1000 test calls)

### **Step 3: Start Services**

```bash
# Backend
cd backend
npm run dev

# Frontend (new terminal)
npm run dev
```

### **Step 4: Test Voice Calls**

1. Open `http://localhost:5173`
2. Look for "VOICE CALL" panel
3. Click **"Start Web Call"** to test
4. Speak and listen to responses

---

## 🎯 Features

### **Web Call Mode**
- Browser-based microphone + speaker
- No phone needed
- Instant connection
- Best for: Testing, troubleshooting

```
User speaks into mic
  ↓
Vapi processes audio
  ↓
Backend searches code + generates response
  ↓
Response speaks back through speakers
```

### **Phone Call Mode**
- Call any phone number
- Real phone call experience
- Webhook integration with backend
- Best for: Production, real users

```
User enters phone number
  ↓
Vapi calls that number
  ↓
User picks up phone
  ↓
Conversation flows naturally
  ↓
Transcript saved to backend
```

---

## 🧪 Testing Voice Calls

### **Test 1: Web Call (Easiest)**

1. Start services (backend + frontend)
2. Open `http://localhost:5173`
3. Find **VOICE CALL** panel (bottom right)
4. Click **"Start Web Call"**
5. Give browser permission to use microphone
6. Say: "Explain the React component"
7. Listen to response

**Expected Result:**
- Vapi connects ✓
- Your voice is transcribed ✓
- Backend receives query ✓
- AI responds with code explanation ✓

### **Test 2: Phone Call**

1. Click **"Phone Call"** tab
2. Enter your phone number
3. Click **"Start Phone Call"**
4. Wait for call on your phone (10-30 seconds)
5. Answer and speak

**Expected Result:**
- Phone rings ✓
- You hear Jarvis greeting ✓
- You can ask questions ✓
- Get code-aware responses ✓

### **Test 3: Call with Chat**

1. Send a text message via UserInputPanel
2. Then start a web call
3. Ask same question via voice

**Expected Result:**
- Same context used ✓
- Consistent responses ✓
- Session maintains history ✓

---

## 📊 VoiceCallPanel Component

### **Location**
```
src/components/VoiceCallPanel.tsx
```

### **Props**
None - uses hooks internally

### **UI Elements**

```
┌─────────────────────────────┐
│ 🔴 VOICE CALL       00:45   │
│ ● CALL ACTIVE               │
│ ┌──────────────────────────┐│
│ │ VOL: ▁▂▃▅▆▇█▆▅          ││
│ │                          ││
│ │        [End Call]        ││
│ ├──────────────────────────┤│
│ │ TRANSCRIPT (5)           │
│ │ User: Hi                 │
│ │ AI: Hello, how can...    │
│ │ User: Show me code       │
│ │                          │
│ │         [Clear]          │
│ └──────────────────────────┘│
└─────────────────────────────┘
```

### **States**

| State | Display | Action |
|-------|---------|--------|
| Ready | `○ READY` | Show call type buttons |
| Loading | `⟳ CONNECTING...` | Disable buttons |
| Active | `● CALL ACTIVE` + Timer | Show volume + End button |
| Error | Red message | Show error details |
| Unconfigured | Yellow warning | Prompt to add public key |

---

## 🪝 useVapi Hook

### **Location**
```
src/hooks/useVapi.ts
```

### **Usage**

```typescript
import { useVapi } from '@/hooks/useVapi';

const { 
  isCallActive,      // boolean - call running?
  isCallLoading,     // boolean - connecting?
  error,             // string | null - error message
  callDuration,      // number - seconds
  callTranscript,    // string[] - lines of transcript
  volume,            // number - 0-1
  startPhoneCall,    // (phoneNumber) => Promise
  startWebCall,      // () => Promise
  endCall,           // () => Promise
  clearError,        // () => void
  clearTranscript,   // () => void
} = useVapi({
  publicKey: 'pk-...',
  assistantId: 'optional-custom-assistant'
});
```

### **Example: Custom Voice Button**

```typescript
const CustomButton = () => {
  const { isCallActive, startWebCall, endCall } = useVapi({
    publicKey: import.meta.env.VITE_VAPI_PUBLIC_KEY,
  });

  return (
    <button onClick={isCallActive ? endCall : startWebCall}>
      {isCallActive ? 'Hang Up' : 'Call Jarvis'}
    </button>
  );
};
```

---

## 🔌 WebHook Flow

When a voice call happens:

```
1. User calls phone ➜ Vapi receives
2. Vapi sends to backend webhook ➜ POST /api/vapi/webhook
3. Backend JSON:
   {
     "phoneNumber": "+1-xxx-xxx-xxxx",
     "transcript": "Explain React",
     "audioUrl": "https://...",
     "callDuration": 45
   }
4. Backend processes ➜ searches code + generates response
5. Response sent back to Vapi ➜ speaks to user
6. Call ends ➜ transcript saved in memory.js
```

---

## 🧠 Backend Integration

### **What Happens During Voice Call**

1. **Vapi receives call** → Webhook to backend
2. **vapiHandler.js parses** → Extracts transcript, emotion
3. **server.js receives** → POST /api/vapi/webhook
4. **memory.js stores** → Call in session history
5. **qdrant.js searches** → Finds relevant code
6. **llm.js generates** → Response with context
7. **vapiHandler.js responds** → Speaks to caller

### **Key Routes**

- `POST /api/vapi/webhook` - Receives call events from Vapi
- `GET /api/stats` - Call statistics
- `GET /api/search?q=query` - Code search for voice queries

---

## 📱 Phone Call Example

### **Incoming Call Flow**

```
1. User dials your Vapi number
2. Vapi answers: "Hi! This is Jarvis. I can help with your code."
3. User: "Explain the UserInputPanel component"
4. Vapi transcribes + sends to backend
5. Backend searches for UserInputPanel
6. Claude generates explanation
7. Vapi speaks: "UserInputPanel is a React component that..."
8. User can ask follow-up questions
9. Call ends automatically or user hangs up
```

### **Cost Example**

With $30 credits (~60 minutes of calls):

| Use Case | Cost | Calls |
|----------|------|-------|
| 5-min debugging call | $0.05-0.10 | 300-600 |
| 1-min quick question | $0.01-0.02 | 1500-3000 |
| 10-min deep dive | $0.15-0.20 | 150-200 |

**Enough to test thoroughly!**

---

## 🚨 Troubleshooting

| Issue | Cause | Solution |
|-------|-------|----------|
| "Vapi not configured" | Missing public key | Add `VITE_VAPI_PUBLIC_KEY` to .env.local |
| Mic permission denied | Browser blocked | Check browser settings, reload |
| Call connects but no audio | Network issue | Check backend running, reload |
| "Failed to start call" | Invalid phone number | Use E.164 format: +1-XXX-XXX-XXXX |
| Transcript empty | Vapi issue | Check Vapi status, restart call |
| Volume meter stuck | SDK issue | Refresh page, restart services |

---

## 🎓 Advanced Setup

### **Custom Assistant**

Create a custom Vapi assistant with specific instructions:

1. Go to [Vapi Dashboard](https://dashboard.vapi.ai)
2. Create new Assistant
3. Add system prompt:
   ```
   You are Jarvis, a code-aware AI assistant.
   Help developers with their code questions.
   When asked about code, reference relevant files.
   Be concise and helpful.
   ```
4. Copy Assistant ID
5. Pass to hook:
   ```typescript
   useVapi({
     publicKey: 'pk-...',
     assistantId: 'assistant-xxx'
   });
   ```

### **Webhook Security**

Backend verifies Vapi webhook signature:

```javascript
// backend/vapiHandler.js
const isValid = verifySignature(
  request.body,
  request.headers['x-vapi-signature'],
  process.env.VAPI_PUBLIC_KEY
);
```

Prevents fake calls from reaching your backend.

---

## 📞 Test Your Setup

### **Checklist**

- [ ] Vapi account created
- [ ] Public key copied to .env.local
- [ ] Backend running (`npm run dev`)
- [ ] Frontend running (`npm run dev`)
- [ ] Page loads without errors
- [ ] "VOICE CALL" panel visible
- [ ] Can start web call
- [ ] Microphone permission granted
- [ ] Audio input/output working
- [ ] Call connects and ends cleanly

---

## 📚 Resources

| Resource | Link | Use |
|----------|------|-----|
| Vapi Dashboard | https://dashboard.vapi.ai | Manage API keys |
| Vapi Docs | https://docs.vapi.ai | API reference |
| Vapi Discord | https://discord.gg/vapi | Community support |

---

## 🎯 Next Steps

**After testing voice calls:**

1. ✅ Customize Vapi assistant
2. ✅ Add phone number to backend config
3. ✅ Test real phone calls
4. ✅ Deploy to production
5. ✅ Monitor call analytics

---

**Ready for voice?** Call Jarvis! 🎤🚀
