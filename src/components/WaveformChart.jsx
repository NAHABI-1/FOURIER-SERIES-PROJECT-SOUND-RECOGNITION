import { motion } from 'framer-motion'
import { ResponsiveContainer, AreaChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine } from 'recharts'

export default function WaveformChart({ data }) {
  const peakPoint = data.length
    ? data.reduce((best, current) => (Math.abs(current.amplitude) > Math.abs(best.amplitude) ? current : best), data[0])
    : { time: 0, amplitude: 0 }

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45 }}
      className="glass-panel rounded-3xl p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white">Waveform</h3>
          <p className="mt-2 text-sm text-slate-400">Time-domain amplitude of the captured audio signal.</p>
        </div>
        <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-100">
          Peak: {peakPoint.amplitude.toFixed(3)}
        </span>
      </div>
      <div className="mt-5 h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="waveStroke" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="50%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#818cf8" />
              </linearGradient>
              <linearGradient id="waveFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
            <ReferenceLine y={0} stroke="rgba(255,255,255,0.18)" strokeDasharray="6 6" />
            <XAxis
              dataKey="time"
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              label={{ value: 'Time (s)', position: 'insideBottomRight', fill: '#94a3b8', fontSize: 11 }}
            />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} width={40} />
            <Tooltip
              contentStyle={{
                background: 'rgba(2, 6, 23, 0.95)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 14,
                color: '#fff',
              }}
            />
            <ReferenceLine x={peakPoint.time} stroke="rgba(34,211,238,0.35)" strokeDasharray="3 3" label={{ value: 'Peak', fill: '#67e8f9', fontSize: 11 }} />
            <Area type="monotone" dataKey="amplitude" stroke="url(#waveStroke)" strokeWidth={2.5} fill="url(#waveFill)" dot={false} />
            <Line type="monotone" dataKey="amplitude" stroke="url(#waveStroke)" strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.section>
  )
}
