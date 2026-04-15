import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const transcriptLines = [
  "Initializing voice capture module...",
  "Audio stream connected — 48kHz",
  "「音声認識システム起動」",
  "User: Show me the project structure",
  "User: Analyze the main component",
  "User: Run diagnostics on module 7",
  "User: Deploy to staging environment",
  "「コマンド受信完了」",
];

const Waveform = () => {
  const bars = 32;
  return (
    <div className="flex items-center gap-[2px] h-8 mt-3">
      {Array.from({ length: bars }, (_, i) => (
        <motion.div
          key={i}
          className="w-[3px] rounded-full bg-primary"
          style={{ opacity: 0.6 }}
          animate={{
            height: [
              `${10 + Math.random() * 20}%`,
              `${30 + Math.random() * 70}%`,
              `${10 + Math.random() * 20}%`,
            ],
            opacity: [0.4, 0.9, 0.4],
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
  const [visibleLines, setVisibleLines] = useState<number>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setVisibleLines((prev) => (prev < transcriptLines.length ? prev + 1 : prev));
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  return (
    <motion.div
      className="glass-panel rounded-lg p-4 w-full max-w-xs"
      initial={{ x: -50, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.3 }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
        <span className="font-display text-xs tracking-[0.3em] text-primary text-glow-cyan">
          USER INPUT
        </span>
      </div>

      {/* Status */}
      <div className="flex items-center gap-2 mb-3 text-muted-foreground">
        <motion.span
          className="text-[10px] font-mono-jarvis"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          ● LISTENING...
        </motion.span>
        <span className="text-[10px] font-mono-jarvis opacity-40">| CH-01 ACTIVE</span>
      </div>

      {/* Transcript */}
      <div className="space-y-1 h-40 overflow-hidden">
        {transcriptLines.slice(0, visibleLines).map((line, i) => (
          <motion.div
            key={i}
            className="text-[11px] font-mono-jarvis"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <span className={line.startsWith("User:") ? "text-primary" : "text-muted-foreground"}>
              {line}
            </span>
          </motion.div>
        ))}
        <span className="inline-block w-2 h-3 bg-primary animate-type-cursor" />
      </div>

      {/* Waveform */}
      <div className="border-t border-border/30 pt-2 mt-2">
        <span className="text-[9px] font-display tracking-widest text-muted-foreground">WAVEFORM</span>
        <Waveform />
      </div>
    </motion.div>
  );
};

export default UserInputPanel;
