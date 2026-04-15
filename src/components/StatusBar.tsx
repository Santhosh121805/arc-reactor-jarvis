import { motion } from "framer-motion";

const StatusBar = () => {
  return (
    <motion.div
      className="flex items-center justify-between w-full px-6"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      {/* Title */}
      <div className="flex items-center gap-3">
        <motion.div
          className="w-2 h-2 rounded-full bg-primary"
          animate={{ boxShadow: ['0 0 8px hsl(186 100% 50% / 0.5)', '0 0 20px hsl(186 100% 50% / 0.8)', '0 0 8px hsl(186 100% 50% / 0.5)'] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <span className="font-display text-sm tracking-[0.4em] text-primary text-glow-cyan">
          J.A.R.V.I.S. v0.1
        </span>
        <span className="text-[10px] font-mono-jarvis text-muted-foreground opacity-50">
          — VoiceDev Edition
        </span>
      </div>

      {/* Status indicators */}
      <div className="flex items-center gap-4">
        {[
          { label: "NEURAL LINK", status: "ACTIVE", color: "primary" },
          { label: "SCAN", status: "IDLE", color: "muted-foreground" },
          { label: "MEMORY", status: "94.2%", color: "primary" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <div className={`w-1 h-1 rounded-full bg-${item.color}`} />
            <span className="text-[9px] font-mono-jarvis text-muted-foreground">{item.label}</span>
            <span className={`text-[9px] font-mono-jarvis text-${item.color}`}>{item.status}</span>
          </div>
        ))}

        <motion.div
          className="flex items-center gap-1"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <span className="text-[9px] font-mono-jarvis text-secondary">
            Scanning Codebase...
          </span>
          <motion.div
            className="w-12 h-[2px] bg-muted rounded-full overflow-hidden"
          >
            <motion.div
              className="h-full bg-secondary rounded-full"
              animate={{ x: ['-100%', '100%'] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              style={{ width: '50%' }}
            />
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default StatusBar;
