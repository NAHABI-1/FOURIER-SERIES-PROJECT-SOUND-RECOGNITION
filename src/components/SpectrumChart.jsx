import { motion } from 'framer-motion'
import { ResponsiveContainer, AreaChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, Label } from 'recharts'

export default function SpectrumChart({ data, dominantFrequency }) {
  const dominantPoint = data.length
    ? data.reduce((best, current) => (current.frequency === dominantFrequency || current.magnitude > best.magnitude ? current : best), data[0])
    : null

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: 0.05 }}
      className="glass-panel rounded-3xl p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white">Frequency Spectrum</h3>
          <p className="mt-2 text-sm text-slate-400">FFT magnitude distribution in the frequency domain.</p>
        </div>
        <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-100">
          Dominant: {typeof dominantFrequency === 'number' ? `${dominantFrequency.toFixed(1)} Hz` : '--'}
        </span>
      </div>
      <div className="mt-5 h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="spectrumStroke" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#34d399" />
                <stop offset="100%" stopColor="#22d3ee" />
              </linearGradient>
              <linearGradient id="spectrumFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34d399" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#34d399" stopOpacity="0.03" />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
            <XAxis
              dataKey="frequency"
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              label={{ value: 'Frequency (Hz)', position: 'insideBottomRight', fill: '#94a3b8', fontSize: 11 }}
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
            {typeof dominantFrequency === 'number' ? (
              <ReferenceLine
                x={dominantFrequency}
                stroke="#fbbf24"
                strokeWidth={2}
                strokeDasharray="5 5"
              >
                <Label value="Dominant frequency" position="insideTopRight" fill="#fbbf24" fontSize={11} />
              </ReferenceLine>
            ) : null}
            {dominantPoint ? (
              <ReferenceLine x={dominantPoint.frequency} stroke="rgba(251,191,36,0.2)" />
            ) : null}
            <Area type="monotone" dataKey="magnitude" stroke="url(#spectrumStroke)" strokeWidth={2.5} fill="url(#spectrumFill)" dot={false} />
            <Line type="monotone" dataKey="magnitude" stroke="url(#spectrumStroke)" strokeWidth={1.8} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.section>
  )
}
