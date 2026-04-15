import { motion } from "framer-motion";

const DataStream = ({ x, delay }: { x: number; delay: number }) => {
  const chars = "01アイウエオカキクケコ∞∑∂≈≠";
  const streamChars = Array.from({ length: 15 }, () => chars[Math.floor(Math.random() * chars.length)]);

  return (
    <div className="absolute top-0 font-mono-jarvis text-[10px] opacity-0 animate-drift" 
      style={{ 
        left: `${x}%`, 
        animationDelay: `${delay}s`,
        animationDuration: '12s',
        '--drift-x': '0px',
        '--drift-y': '100vh',
        '--drift-r': '0deg',
      } as React.CSSProperties}
    >
      {streamChars.map((c, i) => (
        <div key={i} className="text-primary/20">{c}</div>
      ))}
    </div>
  );
};

const FloatingScreen = ({ x, y, delay }: { x: number; y: number; delay: number }) => (
  <motion.div
    className="absolute glass-panel rounded p-2 pointer-events-none"
    style={{ left: `${x}%`, top: `${y}%`, maxWidth: '120px' }}
    initial={{ opacity: 0 }}
    animate={{ opacity: [0, 0.3, 0.25, 0.3, 0] }}
    transition={{ duration: 8, delay, repeat: Infinity }}
  >
    <div className="text-[7px] font-mono-jarvis text-primary/40 space-y-0.5">
      <div>src/core/engine.ts</div>
      <div className="text-secondary/30">import &#123; Neural &#125;</div>
      <div className="text-muted-foreground/30">const ai = new AI()</div>
    </div>
  </motion.div>
);

const SakuraParticle = ({ delay, startX }: { delay: number; startX: number }) => (
  <motion.div
    className="absolute w-1.5 h-1.5 rounded-full"
    style={{
      left: `${startX}%`,
      top: '-5%',
      background: `radial-gradient(circle, hsl(312 100% 70% / 0.6), transparent)`,
      boxShadow: '0 0 6px hsl(312 100% 50% / 0.3)',
    }}
    animate={{
      y: ['0vh', '110vh'],
      x: [0, Math.random() * 100 - 50],
      rotate: [0, 360],
      opacity: [0, 0.6, 0.4, 0],
    }}
    transition={{
      duration: 10 + Math.random() * 5,
      delay,
      repeat: Infinity,
      ease: 'linear',
    }}
  />
);

const BackgroundEffects = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] animate-grid-scan"
        style={{
          backgroundImage: `
            linear-gradient(hsl(186 100% 50% / 0.3) 1px, transparent 1px),
            linear-gradient(90deg, hsl(186 100% 50% / 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 30%, hsl(240 47% 3%) 100%)',
        }}
      />

      {/* Data streams */}
      {[10, 25, 45, 65, 80, 92].map((x, i) => (
        <DataStream key={i} x={x} delay={i * 2.5} />
      ))}

      {/* Floating screens */}
      <FloatingScreen x={5} y={15} delay={0} />
      <FloatingScreen x={85} y={60} delay={3} />
      <FloatingScreen x={10} y={70} delay={6} />
      <FloatingScreen x={82} y={10} delay={2} />

      {/* Sakura particles */}
      {Array.from({ length: 12 }, (_, i) => (
        <SakuraParticle key={i} delay={i * 1.2} startX={Math.random() * 100} />
      ))}
    </div>
  );
};

export default BackgroundEffects;
