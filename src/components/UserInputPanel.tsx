import { motion } from "framer-motion";
import { useEffect, useState, useRef } from "react";
import { useSession } from "@/hooks/useSession";
import { useChat } from "@/hooks/useChat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const Waveform = ({ isActive = false }: { isActive?: boolean }) => {
  const bars = 32;
  return (
    <div className="flex items-center gap-[2px] h-8 mt-3">
      {Array.from({ length: bars }, (_, i) => (
        <motion.div
          key={i}
          className="w-[3px] rounded-full bg-primary"
          style={{ opacity: 0.6 }}
          animate={{
            height: isActive
              ? [
                  `${10 + Math.random() * 20}%`,
                  `${30 + Math.random() * 70}%`,
                  `${10 + Math.random() * 20}%`,
                ]
              : `${10 + Math.random() * 20}%`,
            opacity: isActive ? [0.4, 0.9, 0.4] : 0.4,
          }}
          transition={{
            duration: 0.8 + Math.random() * 0.5,
            repeat: Infinity,
            delay: i * 0.03,
          }}
        />
      ))}
    </div>
  );
};

const UserInputPanel = () => {
  const { sessionId, isLoading: sessionLoading, isConnected, error: sessionError } = useSession();
  const { messages, sendMessage, isLoading, error: chatError } = useChat(sessionId);
  const [inputValue, setInputValue] = useState("");
  const [displayMessages, setDisplayMessages] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // Show recent messages in transcript
  useEffect(() => {
    const recentMessages = messages.slice(-4).map((msg) => {
      if (msg.role === "user") {
        return `User: ${msg.content}`;
      } else {
        return `Assistant: ${msg.content.substring(0, 50)}...`;
      }
    });
    setDisplayMessages(recentMessages);
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !sessionId) return;

    const message = inputValue;
    setInputValue("");

    await sendMessage(message);
    inputRef.current?.focus();
  };

  const error = sessionError || chatError;
  const isWaitingForResponse = isLoading;

  return (
    <motion.div
      className="glass-panel rounded-lg p-4 w-full max-w-xs"
      initial={{ x: -50, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.3 }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <motion.div
          className="w-2 h-2 rounded-full bg-primary"
          animate={{ opacity: isConnected ? 1 : 0.3 }}
          transition={{ duration: 0.6, repeat: Infinity }}
        />
        <span className="font-display text-base tracking-[0.3em] text-primary text-glow-cyan">
          USER INPUT
        </span>
      </div>

      {/* Status */}
      <div className="flex items-center gap-2 mb-3 text-muted-foreground">
        <motion.span
          className="text-sm font-mono-jarvis"
          animate={{
            opacity: isConnected ? [0.5, 1, 0.5] : 0.3,
          }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          {isConnected ? '● LISTENING' : '⚠ OFFLINE'}
        </motion.span>
        <span className="text-sm font-mono-jarvis opacity-40">
          | {sessionId ? 'SESSION ACTIVE' : 'INITIALIZING'}
        </span>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-3 p-2 bg-red-500/10 border border-red-500/30 rounded text-xs text-red-400 font-mono-jarvis">
          {error}
        </div>
      )}

      {/* Transcript */}
      <div className="space-y-1 h-40 overflow-y-auto mb-3">
        {displayMessages.length > 0 ? (
          displayMessages.map((line, i) => (
            <motion.div
              key={i}
              className="text-sm font-mono-jarvis"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <span className={line.startsWith("User:") ? "text-primary" : "text-cyan-400"}>
                {line}
              </span>
            </motion.div>
          ))
        ) : (
          <div className="text-xs text-muted-foreground font-mono-jarvis italic">
            {sessionLoading ? "Initializing session..." : "Start typing to begin..."}
          </div>
        )}
        {isWaitingForResponse && (
          <motion.span
            className="inline-block text-sm text-primary font-mono-jarvis"
            animate={{ opacity: [0.5, 1] }}
            transition={{ duration: 0.6, repeat: Infinity }}
          >
            ▌ Processing...
          </motion.span>
        )}
      </div>

      {/* Waveform */}
      <div className="border-t border-border/30 pt-2 mb-3">
        <span className="text-xs font-display tracking-widest text-muted-foreground">
          WAVEFORM
        </span>
        <Waveform isActive={isWaitingForResponse} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSendMessage} className="space-y-2">
        <Input
          ref={inputRef}
          type="text"
          placeholder="Ask Jarvis..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          disabled={!isConnected || sessionLoading || isWaitingForResponse}
          className="bg-background/50 border-primary/30 text-foreground placeholder:text-muted-foreground text-sm"
        />
        <Button
          type="submit"
          disabled={!isConnected || sessionLoading || isWaitingForResponse || !inputValue.trim()}
          className="w-full text-xs"
        >
          {isWaitingForResponse ? "Processing..." : "Send"}
        </Button>
      </form>
    </motion.div>
  );
};

export default UserInputPanel;
