import { motion } from 'framer-motion'
import { useMemo } from 'react'

function colorForIntensity(value) {
  if (value < 0.15) return 'rgba(15, 23, 42, 0.95)'
  if (value < 0.3) return 'rgba(14, 165, 233, 0.25)'
  if (value < 0.5) return 'rgba(34, 211, 238, 0.42)'
  if (value < 0.7) return 'rgba(59, 130, 246, 0.58)'
  return 'rgba(99, 102, 241, 0.8)'
}

function normalizeSpectrogram(matrix) {
  const flattened = matrix.flat()
  const max = Math.max(...flattened, 1)
  const min = Math.min(...flattened, 0)
  return matrix.map((row) => row.map((value) => (value - min) / (max - min || 1)))
}

function Legend() {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-400">
      <span className="uppercase tracking-[0.22em] text-slate-500">Intensity</span>
      <div className="h-3 w-32 rounded-full bg-gradient-to-r from-slate-900 via-cyan-400 to-indigo-400" />
      <span>Low</span>
      <span>High</span>
    </div>
  )
}

export default function SpectrogramView({ matrix }) {
  const visual = useMemo(() => {
    const trimmedRows = matrix.slice(0, 36)
    const trimmed = trimmedRows.map((row) => row.slice(0, 52))
    return normalizeSpectrogram(trimmed)
  }, [matrix])

  if (!visual.length) {
    return (
      <div className="glass-panel rounded-3xl p-6">
        <h3 className="text-lg font-semibold text-white">Spectrogram</h3>
        <p className="mt-2 text-sm text-slate-400">Heatmap visualization will appear after analysis.</p>
      </div>
    )
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: 0.1 }}
      className="glass-panel rounded-3xl p-6"
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-white">Spectrogram</h3>
          <p className="mt-2 text-sm text-slate-400">A heatmap-style view of intensity across time and frequency.</p>
        </div>
        <div className="hidden text-xs text-slate-400 sm:block">Brighter cells = stronger energy</div>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/40 p-2">
        <div className="mb-2 flex items-center justify-between px-1 text-[11px] uppercase tracking-[0.22em] text-slate-500">
          <span>Time</span>
          <span>Frequency</span>
        </div>
        <div
          className="grid gap-0.5"
          style={{ gridTemplateColumns: `repeat(${visual[0].length}, minmax(0, 1fr))` }}
        >
          {visual.map((row, rowIndex) =>
            row.map((value, columnIndex) => (
              <div
                key={`${rowIndex}-${columnIndex}`}
                className="aspect-square rounded-[2px]"
                style={{ backgroundColor: colorForIntensity(value) }}
                title={`Row ${rowIndex}, Col ${columnIndex}: ${value.toFixed(3)}`}
              />
            )),
          )}
        </div>
      </div>
      <Legend />
    </motion.section>
  )
}
