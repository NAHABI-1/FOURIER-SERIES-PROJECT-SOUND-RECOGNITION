import { motion } from 'framer-motion'

export default function ResultCard({ title, value, detail, accent = 'from-cyan-400/30 to-sky-400/10' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.35 }}
      className="glass-panel relative overflow-hidden rounded-3xl p-5"
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${accent} opacity-80`} />
      <div className="absolute right-4 top-4 h-16 w-16 rounded-full bg-white/10 blur-2xl" />
      <div className="relative">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-300">{title}</p>
        <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
        <p className="mt-2 text-sm leading-6 text-slate-300">{detail}</p>
      </div>
    </motion.div>
  )
}
