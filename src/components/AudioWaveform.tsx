import { motion } from "framer-motion";

const AudioWaveform = () => {
  const barCount = 64;

  return (
    <motion.div
      className="glass-panel rounded-lg p-3 w-full max-w-2xl"
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.7 }}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          <span className="font-display text-[10px] tracking-[0.3em] text-primary text-glow-cyan">
            AUDIO SPECTRUM
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[9px] font-mono-jarvis text-muted-foreground">48.0 kHz</span>
          <span className="text-[9px] font-mono-jarvis text-muted-foreground">16-bit</span>
          <motion.span
            className="text-[9px] font-mono-jarvis text-primary"
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            ● LIVE
          </motion.span>
        </div>
      </div>

      <div className="flex items-end justify-center gap-[2px] h-16">
        {Array.from({ length: barCount }, (_, i) => {
          const centerDist = Math.abs(i - barCount / 2) / (barCount / 2);
          const baseHeight = (1 - centerDist * 0.7) * 100;

          return (
            <motion.div
              key={i}
              className="w-[4px] rounded-t-sm"
              style={{
                background: `linear-gradient(to top, hsl(186 100% 50% / 0.3), hsl(${186 + (i / barCount) * 126} 100% 50% / 0.8))`,
                boxShadow: `0 0 4px hsl(186 100% 50% / 0.3)`,
              }}
              animate={{
                height: [
                  `${baseHeight * 0.2}%`,
                  `${baseHeight * (0.3 + Math.random() * 0.7)}%`,
                  `${baseHeight * 0.15}%`,
                  `${baseHeight * (0.4 + Math.random() * 0.6)}%`,
                  `${baseHeight * 0.2}%`,
                ],
              }}
              transition={{
                duration: 0.6 + Math.random() * 0.4,
                repeat: Infinity,
                delay: i * 0.01,
                ease: "easeInOut",
              }}
            />
          );
        })}
      </div>

      {/* Spark particles */}
      <div className="relative h-1 mt-1 overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-primary"
            style={{ boxShadow: "0 0 6px hsl(186 100% 50% / 0.8)" }}
            animate={{
              x: [0, Math.random() * 500 - 250],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              delay: i * 0.4,
            }}
          />
        ))}
      </div>
    </motion.div>
  );
};

export default AudioWaveform;
