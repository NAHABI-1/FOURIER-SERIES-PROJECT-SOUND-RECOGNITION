import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 16V4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m8 8 4-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 16.5V19a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2.5" strokeLinecap="round" />
    </svg>
  )
}

export default function AudioUploader({ fileName, audioUrl, onFileChange, onAnalyze, isAnalyzing }) {
  const audioRef = useRef(null)

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.load()
    }
  }, [audioUrl])

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5 }}
      className="glass-panel rounded-3xl p-6 md:p-8"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="section-title">Audio Input Panel</h2>
          <p className="section-subtitle">Upload a clip, play it back, and send it to the Fourier analysis backend.</p>
        </div>
        <span className="soft-chip">Web Audio ready</span>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <label className="group flex cursor-pointer flex-col justify-center rounded-2xl border border-dashed border-white/15 bg-slate-950/30 p-5 transition hover:border-cyan-300/40 hover:bg-slate-900/40">
          <div className="flex items-center gap-3 text-cyan-200">
            <span className="rounded-full bg-cyan-400/10 p-2 text-cyan-200">
              <UploadIcon />
            </span>
            <div>
              <p className="text-sm font-medium text-white">Upload audio file</p>
              <p className="text-xs text-slate-400">MP3, WAV, M4A, OGG, WebM</p>
            </div>
          </div>
          <input
            type="file"
            accept="audio/*"
            className="mt-4 block w-full text-sm text-slate-300 file:mr-4 file:rounded-full file:border-0 file:bg-cyan-400/15 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-cyan-100 hover:file:bg-cyan-400/20"
            onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
          />
          <p className="mt-4 text-xs text-slate-400">
            Selected file: <span className="text-white">{fileName || 'No file selected'}</span>
          </p>
        </label>

        <div className="rounded-2xl border border-white/10 bg-slate-950/30 p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-white">Preview and analyze</p>
              <p className="text-xs text-slate-400">Use the current uploaded or recorded audio source.</p>
            </div>
            <button
              type="button"
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() => {
                const audio = audioRef.current
                if (!audio || !audioUrl) return
                if (audio.paused) {
                  audio.play()
                } else {
                  audio.pause()
                }
              }}
              disabled={!audioUrl}
            >
              Play / Pause
            </button>
          </div>

          <audio ref={audioRef} controls className="mt-4 w-full" src={audioUrl || undefined} />

          <button
            type="button"
            onClick={onAnalyze}
            disabled={!audioUrl || isAnalyzing}
            className="mt-5 inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isAnalyzing ? 'Analyzing...' : 'Analyze'}
          </button>
        </div>
      </div>
    </motion.section>
  )
}
