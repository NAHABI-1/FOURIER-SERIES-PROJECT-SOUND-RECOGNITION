import { motion } from 'framer-motion'

function WaveStroke({ className, delay = 0, opacity = 0.5 }) {
  return (
    <motion.svg
      viewBox="0 0 1440 180"
      preserveAspectRatio="none"
      className={className}
      initial={{ x: -120 }}
      animate={{ x: [0, 24, 0] }}
      transition={{ duration: 8 + delay, repeat: Infinity, ease: 'easeInOut', delay }}
    >
      <path
        d="M0,96 C120,58 240,58 360,96 C480,134 600,134 720,96 C840,58 960,58 1080,96 C1200,134 1320,134 1440,96"
        fill="none"
        stroke="currentColor"
        strokeOpacity={opacity}
        strokeWidth="2.5"
      />
    </motion.svg>
  )
}

export default function AnimatedBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.16),transparent_28%),radial-gradient(circle_at_20%_80%,rgba(59,130,246,0.1),transparent_22%),radial-gradient(circle_at_80%_20%,rgba(16,185,129,0.08),transparent_18%)]" />
      <motion.div
        className="absolute -top-24 left-[-8%] h-80 w-[116%] text-cyan-300/70"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <WaveStroke className="h-full w-full" delay={0} opacity={0.38} />
        <WaveStroke className="absolute inset-0 h-full w-full text-sky-300/60" delay={0.7} opacity={0.28} />
        <WaveStroke className="absolute inset-0 h-full w-full text-indigo-300/40" delay={1.4} opacity={0.18} />
      </motion.div>
      <motion.div
        className="absolute bottom-[-7rem] left-0 right-0 h-64 bg-[radial-gradient(circle,rgba(56,189,248,0.12),transparent_58%)] blur-2xl"
        animate={{ opacity: [0.55, 0.8, 0.55] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  )
}
