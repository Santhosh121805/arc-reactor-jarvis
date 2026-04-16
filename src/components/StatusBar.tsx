import { motion } from "framer-motion";
import { useSession } from "@/hooks/useSession";

const StatusBar = () => {
  const { isConnected, sessionId } = useSession();

  const connectionStatus = isConnected ? "CONNECTED" : "OFFLINE";
  const connectionColor = isConnected ? "primary" : "red-500";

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
          className={`w-2 h-2 rounded-full ${isConnected ? 'bg-primary' : 'bg-red-500'}`}
          animate={{
            boxShadow: isConnected
              ? ['0 0 8px hsl(186 100% 50% / 0.5)', '0 0 20px hsl(186 100% 50% / 0.8)', '0 0 8px hsl(186 100% 50% / 0.5)']
              : ['0 0 8px hsl(0 100% 50% / 0.5)', '0 0 20px hsl(0 100% 50% / 0.8)', '0 0 8px hsl(0 100% 50% / 0.5)'],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <span className="font-display text-lg tracking-[0.4em] text-primary text-glow-cyan">
          J.A.R.V.I.S. v0.1
        </span>
        <span className="text-sm font-mono-jarvis text-muted-foreground opacity-50">
          — VoiceDev Edition
        </span>
      </div>

      {/* Status indicators */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <motion.div
            className={`w-1 h-1 rounded-full ${isConnected ? 'bg-primary' : 'bg-red-500'}`}
            animate={{ opacity: isConnected ? 1 : [0.3, 1] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          />
          <span className="text-xs font-mono-jarvis text-muted-foreground">BACKEND</span>
          <span className={`text-xs font-mono-jarvis ${isConnected ? 'text-primary' : 'text-red-500'}`}>
            {connectionStatus}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className={`w-1 h-1 rounded-full ${sessionId ? 'bg-primary' : 'bg-muted-foreground'}`} />
          <span className="text-xs font-mono-jarvis text-muted-foreground">SESSION</span>
          <span className={`text-xs font-mono-jarvis ${sessionId ? 'text-primary' : 'text-muted-foreground'}`}>
            {sessionId ? 'ACTIVE' : 'IDLE'}
          </span>
        </div>

        <motion.div
          className="flex items-center gap-1"
          animate={{ opacity: isConnected ? [0.5, 1, 0.5] : 0.3 }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <span className="text-xs font-mono-jarvis text-secondary">
            {isConnected ? 'Listening...' : 'Offline'}
          </span>
          <motion.div
            className="w-12 h-[2px] bg-muted rounded-full overflow-hidden"
          >
            <motion.div
              className="h-full bg-secondary rounded-full"
              animate={{ x: isConnected ? ['-100%', '100%'] : 0 }}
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
