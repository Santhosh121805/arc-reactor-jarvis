import { motion } from "framer-motion";

const HexRing = ({ radius, count, delay }: { radius: number; count: number; delay: number }) => {
  const hexagons = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    return { x, y, angle: (angle * 180) / Math.PI };
  });

  return (
    <g>
      {hexagons.map((h, i) => (
        <motion.polygon
          key={i}
          points="0,-8 7,-4 7,4 0,8 -7,4 -7,-4"
          transform={`translate(${h.x}, ${h.y}) rotate(${h.angle})`}
          fill="none"
          stroke="hsl(186 100% 50% / 0.3)"
          strokeWidth="0.5"
          initial={{ opacity: 0.1 }}
          animate={{ opacity: [0.1, 0.5, 0.1] }}
          transition={{ duration: 3, delay: delay + i * 0.15, repeat: Infinity }}
        />
      ))}
    </g>
  );
};

const KanjiRunes = () => {
  const runes = ["零", "壱", "弐", "参", "肆", "伍", "陸", "漆", "捌", "玖"];
  return (
    <>
      {runes.map((r, i) => {
        const angle = (i / runes.length) * Math.PI * 2 - Math.PI / 2;
        const radius = 155;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        return (
          <motion.text
            key={i}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            fill="hsl(186 100% 50% / 0.4)"
            fontSize="10"
            fontFamily="serif"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.2, 0.6, 0.2] }}
            transition={{ duration: 4, delay: i * 0.3, repeat: Infinity }}
          >
            {r}
          </motion.text>
        );
      })}
    </>
  );
};

const HolographicCore = () => {
  return (
    <div className="relative flex items-center justify-center">
      {/* Outer glow */}
      <motion.div
        className="absolute w-[340px] h-[340px] rounded-full"
        style={{
          background: "radial-gradient(circle, hsl(186 100% 50% / 0.15) 0%, transparent 70%)",
        }}
        animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 3, repeat: Infinity }}
      />

      {/* Main SVG core */}
      <svg viewBox="-200 -200 400 400" className="w-[340px] h-[340px] relative z-10">
        {/* Outer ring - rotating */}
        <g className="animate-rotate-slow">
          <circle cx="0" cy="0" r="180" fill="none" stroke="hsl(186 100% 50% / 0.1)" strokeWidth="1" />
          <circle cx="0" cy="0" r="175" fill="none" stroke="hsl(186 100% 50% / 0.15)" strokeWidth="0.5" strokeDasharray="4 8" />
          {/* Tick marks */}
          {Array.from({ length: 72 }, (_, i) => {
            const angle = (i / 72) * Math.PI * 2;
            const len = i % 6 === 0 ? 12 : 5;
            const r1 = 170;
            const r2 = 170 - len;
            return (
              <line
                key={i}
                x1={Math.cos(angle) * r1}
                y1={Math.sin(angle) * r1}
                x2={Math.cos(angle) * r2}
                y2={Math.sin(angle) * r2}
                stroke={`hsl(186 100% 50% / ${i % 6 === 0 ? 0.5 : 0.2})`}
                strokeWidth={i % 6 === 0 ? 1 : 0.5}
              />
            );
          })}
        </g>

        {/* Middle ring - counter-rotating */}
        <g className="animate-rotate-reverse">
          <circle cx="0" cy="0" r="140" fill="none" stroke="hsl(312 100% 50% / 0.15)" strokeWidth="1.5" strokeDasharray="20 10" />
          <circle cx="0" cy="0" r="135" fill="none" stroke="hsl(312 100% 50% / 0.1)" strokeWidth="0.5" />
          <HexRing radius={137} count={12} delay={0} />
        </g>

        {/* Inner energy ring */}
        <g className="animate-rotate-slow" style={{ animationDuration: "12s" }}>
          <circle cx="0" cy="0" r="100" fill="none" stroke="hsl(186 100% 50% / 0.3)" strokeWidth="2" />
          <circle cx="0" cy="0" r="95" fill="none" stroke="hsl(186 100% 50% / 0.15)" strokeWidth="8" strokeDasharray="30 15" />
        </g>

        {/* Kanji runes ring */}
        <KanjiRunes />

        {/* Circuit patterns */}
        {[0, 90, 180, 270].map((rot) => (
          <g key={rot} transform={`rotate(${rot})`}>
            <line x1="105" y1="0" x2="130" y2="0" stroke="hsl(186 100% 50% / 0.3)" strokeWidth="1" />
            <rect x="115" y="-3" width="6" height="6" fill="none" stroke="hsl(186 100% 50% / 0.4)" strokeWidth="0.5" />
          </g>
        ))}

        {/* Inner core glow */}
        <defs>
          <radialGradient id="coreGlow">
            <stop offset="0%" stopColor="hsl(186 100% 90%)" stopOpacity="0.9" />
            <stop offset="30%" stopColor="hsl(186 100% 50%)" stopOpacity="0.4" />
            <stop offset="60%" stopColor="hsl(312 100% 50%)" stopOpacity="0.15" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <motion.circle
          cx="0" cy="0" r="60"
          fill="url(#coreGlow)"
          filter="url(#glow)"
          animate={{ r: [58, 62, 58], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 3, repeat: Infinity }}
        />

        {/* Center triangle */}
        <motion.polygon
          points="0,-30 26,15 -26,15"
          fill="none"
          stroke="hsl(186 100% 50% / 0.6)"
          strokeWidth="1.5"
          filter="url(#glow)"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <motion.polygon
          points="0,30 26,-15 -26,-15"
          fill="none"
          stroke="hsl(312 100% 50% / 0.4)"
          strokeWidth="1"
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 2.5, delay: 0.5, repeat: Infinity }}
        />

        {/* Center dot */}
        <circle cx="0" cy="0" r="4" fill="hsl(186 100% 90%)" filter="url(#glow)" />
      </svg>

      {/* Lens flare */}
      <motion.div
        className="absolute w-2 h-2 rounded-full bg-foreground z-20"
        style={{ boxShadow: "0 0 20px 8px hsl(186 100% 80% / 0.5)" }}
        animate={{
          x: [0, 30, -20, 10, 0],
          y: [0, -20, 10, 30, 0],
          opacity: [0, 0.8, 0.3, 0.6, 0],
        }}
        transition={{ duration: 6, repeat: Infinity }}
      />
    </div>
  );
};

export default HolographicCore;
