import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

class VapiHandler {
  constructor() {
    this.webhookSecret = process.env.VAPI_WEBHOOK_SECRET || 'your-webhook-secret';
  }

  /**
   * Verify Vapi webhook signature
   */
  verifySignature(payload, signature) {
    try {
      const computed = crypto
        .createHmac('sha256', this.webhookSecret)
        .update(JSON.stringify(payload))
        .digest('hex');

      return signature === computed;
    } catch (error) {
      console.error('Signature verification error:', error);
      return false;
    }
  }

  /**
   * Parse call completion event from Vapi
   */
  parseCallCompletion(payload) {
    try {
      const {
        call: {
          id: callId,
          status,
          startedAt,
          endedAt,
          duration,
          messages = [],
          assistantId,
          customerId,
          summary,
        },
      } = payload;

      return {
        callId,
        status,
        duration,
        startedAt: new Date(startedAt),
        endedAt: endedAt ? new Date(endedAt) : null,
        messages: messages.map(m => ({
          role: m.role,
          content: m.message,
          timestamp: m.timestamp,
        })),
        assistantId,
        customerId,
        summary,
        transcript: this._generateTranscript(messages),
      };
    } catch (error) {
      console.error('Error parsing call completion:', error);
      return null;
    }
  }

  /**
   * Parse message event from Vapi
   */
  parseMessage(payload) {
    try {
      const {
        message: { role, content },
        timestamp,
        callId,
      } = payload;

      return {
        callId,
        role,
        content,
        timestamp: new Date(timestamp),
      };
    } catch (error) {
      console.error('Error parsing message:', error);
      return null;
    }
  }

  /**
   * Parse tool use from Vapi
   */
  parseToolUse(payload) {
    try {
      const {
        toolUse: { toolName, toolInput, result },
        timestamp,
        callId,
      } = payload;

      return {
        callId,
        toolName,
        input: toolInput,
        result,
        timestamp: new Date(timestamp),
      };
    } catch (error) {
      console.error('Error parsing tool use:', error);
      return null;
    }
  }

  /**
   * Generate transcript from messages
   */
  _generateTranscript(messages) {
    return messages
      .map(m => `${m.role === 'user' ? 'USER' : 'ASSISTANT'}: ${m.message}`)
      .join('\n');
  }

  /**
   * Extract key information from call
   */
  extractCallInfo(callData) {
    return {
      duration: callData.duration,
      messageCount: callData.messages.length,
      lastUserMessage: this._getLastMessage(callData.messages, 'user'),
      summary: callData.summary || this._generateSummary(callData.messages),
      emotion: this._detectEmotion(callData.transcript),
    };
  }

  _getLastMessage(messages, role) {
    const filtered = messages.filter(m => m.role === role);
    return filtered[filtered.length - 1]?.message || null;
  }

  _generateSummary(messages) {
    const userMessages = messages
      .filter(m => m.role === 'user')
      .map(m => m.message)
      .slice(0, 3)
      .join(' ');

    return userMessages.substring(0, 200);
  }

  _detectEmotion(transcript) {
    // Simple emotion detection
    const frustrationWords = ['error', 'bug', 'broken', 'not working', 'fail'];
    const excitementWords = ['great', 'awesome', 'thanks', 'perfect', 'excellent'];

    const lower = transcript.toLowerCase();
    const frustration = frustrationWords.filter(w => lower.includes(w)).length;
    const excitement = excitementWords.filter(w => lower.includes(w)).length;

    if (frustration > excitement) return 'frustrated';
    if (excitement > frustration) return 'excited';
    return 'neutral';
  }
}

export default new VapiHandler();
