import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useSession } from "@/hooks/useSession";
import { useChat } from "@/hooks/useChat";

const JarvisAnalysisPanel = () => {
  const { sessionId } = useSession();
  const { messages, isLoading } = useChat(sessionId);
  const [displayedResponse, setDisplayedResponse] = useState("");
  const [charIndex, setCharIndex] = useState(0);

  // Get the latest assistant message
  const latestResponse = messages
    .filter((msg) => msg.role === "assistant")
    .slice(-1)[0];

  const currentText = latestResponse?.content || "";

  // Typewriter effect for assistant responses
  useEffect(() => {
    if (!currentText) {
      setDisplayedResponse("");
      setCharIndex(0);
      return;
    }

    if (charIndex < currentText.length) {
      const timer = setTimeout(() => {
        setDisplayedResponse(currentText.slice(0, charIndex + 1));
        setCharIndex(charIndex + 1);
      }, 15);
      return () => clearTimeout(timer);
    }
  }, [charIndex, currentText]);

  const renderHighlighted = (text: string) => {
    return text.split("\n").map((line, i) => {
      let className = "text-muted-foreground";
      if (line.startsWith("//")) className = "text-muted-foreground opacity-60";
      else if (line.includes("✓")) className = "text-primary";
      else if (line.includes("const") || line.includes("import")) className = "text-secondary";
      else if (line.includes("score") || line.includes("optimized")) className = "text-primary";
      else if (line.includes("「")) className = "text-secondary opacity-80";
      else if (line.trim().length > 0) className = "text-cyan-400";

      return (
        <div key={i} className={`${className} text-sm font-mono-jarvis break-words`}>
          {line || "\u00A0"}
        </div>
      );
    });
  };

  const progress = currentText.length > 0 ? Math.min(100, ((charIndex + 1) / currentText.length) * 100) : 0;

  return (
    <motion.div
      className="glass-panel-magenta rounded-lg p-4 w-full max-w-xs"
      initial={{ x: 50, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.5 }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <motion.div
          className="w-2 h-2 rounded-full bg-secondary"
          animate={{ opacity: isLoading ? [0.5, 1] : 1 }}
          transition={{ duration: 0.8, repeat: Infinity }}
        />
        <span className="font-display text-base tracking-[0.3em] text-secondary text-glow-magenta">
          JARVIS ANALYSIS
        </span>
      </div>

      {/* Status */}
      <div className="flex items-center gap-2 mb-3">
        <motion.span
          className="text-sm font-mono-jarvis text-secondary"
          animate={{ opacity: isLoading ? [0.5, 1, 0.5] : 1 }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          {isLoading ? "● PROCESSING..." : "✓ READY"}
        </motion.span>
        <span className="text-sm font-mono-jarvis text-muted-foreground opacity-40">
          | NEURAL-NET v4.2
        </span>
      </div>

      {/* Response output */}
      <div className="bg-background/50 rounded p-3 h-48 overflow-y-auto border border-secondary/10">
        {displayedResponse ? (
          <>
            {renderHighlighted(displayedResponse)}
            {isLoading && (
              <motion.span
                className="inline-block w-2 h-3 bg-secondary animate-type-cursor ml-1"
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              />
            )}
          </>
        ) : (
          <div className="text-muted-foreground text-sm italic opacity-50">
            {isLoading ? "Analyzing..." : "Send a message to start"}
          </div>
        )}

        {/* Relevant Code Display */}
        {latestResponse?.relevantCode && latestResponse.relevantCode.length > 0 && (
          <div className="mt-3 pt-3 border-t border-secondary/10">
            <div className="text-xs font-display text-secondary opacity-70 mb-2">RELEVANT CODE:</div>
            {latestResponse.relevantCode.slice(0, 2).map((code, i) => (
              <div
                key={i}
                className="text-xs font-mono-jarvis bg-background/30 p-2 rounded mb-1 text-cyan-300 overflow-hidden line-clamp-2"
              >
                {code.substring(0, 100)}...
              </div>
            ))}
          </div>
        )}

        {/* Emotion Display */}
        {latestResponse?.emotion && (
          <div className="mt-2 text-xs font-mono-jarvis text-secondary opacity-60">
            Emotion: {latestResponse.emotion}
          </div>
        )}
      </div>

      {/* Scan progress */}
      <div className="mt-3">
        <div className="flex justify-between text-xs font-display tracking-widest text-muted-foreground mb-1">
          <span>ANALYSIS PROGRESS</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-1 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, hsl(312 100% 50%), hsl(186 100% 50%))" }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.2 }}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default JarvisAnalysisPanel;
