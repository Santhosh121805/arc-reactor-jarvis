import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const analysisText = `Scanning codebase structure...
Found 47 components across 12 modules.
Dependency graph: ✓ No circular refs.
Bundle analysis: 342KB gzipped.

// Recommended optimization:
const LazyModule = React.lazy(
  () => import('./HeavyComponent')
);

Performance score: 94/100
Memory footprint: 12.4MB heap
Render cycles optimized: 23 → 8

「解析完了 — 最適化提案あり」`;

const JarvisAnalysisPanel = () => {
  const [displayedText, setDisplayedText] = useState("");
  const [charIndex, setCharIndex] = useState(0);

  useEffect(() => {
    if (charIndex < analysisText.length) {
      const timer = setTimeout(() => {
        setDisplayedText(analysisText.slice(0, charIndex + 1));
        setCharIndex(charIndex + 1);
      }, 25);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        setCharIndex(0);
        setDisplayedText("");
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [charIndex]);

  const renderHighlighted = (text: string) => {
    return text.split("\n").map((line, i) => {
      let className = "text-muted-foreground";
      if (line.startsWith("//")) className = "text-muted-foreground opacity-60";
      else if (line.includes("✓")) className = "text-primary";
      else if (line.includes("const") || line.includes("import")) className = "text-secondary";
      else if (line.includes("score") || line.includes("optimized")) className = "text-primary";
      else if (line.includes("「")) className = "text-secondary opacity-80";

      return (
        <div key={i} className={`${className} text-[11px] font-mono-jarvis`}>
          {line || "\u00A0"}
        </div>
      );
    });
  };

  return (
    <motion.div
      className="glass-panel-magenta rounded-lg p-4 w-full max-w-xs"
      initial={{ x: 50, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.5 }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
        <span className="font-display text-xs tracking-[0.3em] text-secondary text-glow-magenta">
          JARVIS ANALYSIS
        </span>
      </div>

      {/* Status */}
      <div className="flex items-center gap-2 mb-3">
        <motion.span
          className="text-[10px] font-mono-jarvis text-secondary"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          ● PROCESSING...
        </motion.span>
        <span className="text-[10px] font-mono-jarvis text-muted-foreground opacity-40">
          | NEURAL-NET v4.2
        </span>
      </div>

      {/* Code output */}
      <div className="bg-background/50 rounded p-3 h-48 overflow-hidden border border-secondary/10">
        {renderHighlighted(displayedText)}
        <span className="inline-block w-2 h-3 bg-secondary animate-type-cursor" />
      </div>

      {/* Scan progress */}
      <div className="mt-3">
        <div className="flex justify-between text-[9px] font-display tracking-widest text-muted-foreground mb-1">
          <span>SCAN PROGRESS</span>
          <span>{Math.min(100, Math.round((charIndex / analysisText.length) * 100))}%</span>
        </div>
        <div className="h-1 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg, hsl(312 100% 50%), hsl(186 100% 50%))" }}
            animate={{ width: `${Math.min(100, (charIndex / analysisText.length) * 100)}%` }}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default JarvisAnalysisPanel;
