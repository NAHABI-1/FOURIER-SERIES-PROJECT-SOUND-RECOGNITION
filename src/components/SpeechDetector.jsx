import { motion } from 'framer-motion'

function MicGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19 12a7 7 0 0 1-14 0" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 19v3" strokeLinecap="round" />
    </svg>
  )
}

const STATUS_COPY = {
  idle: { label: 'Idle', tone: 'text-slate-300', badge: 'bg-white/5' },
  listening: { label: 'Listening', tone: 'text-cyan-200', badge: 'bg-cyan-400/15' },
  processing: { label: 'Processing', tone: 'text-amber-200', badge: 'bg-amber-400/15' },
  speechDetected: { label: 'Speech Detected', tone: 'text-emerald-200', badge: 'bg-emerald-400/15' },
}

const meterVariants = {
  idle: { scaleY: 0.35, opacity: 0.35 },
  listening: { scaleY: [0.45, 0.95, 0.55, 1, 0.7], opacity: 1 },
  processing: { scaleY: [0.3, 0.8, 0.45, 0.9, 0.55], opacity: 0.8 },
  speechDetected: { scaleY: [0.55, 0.8, 0.65, 0.9, 0.7], opacity: 1 },
}

function AudioMeter({ status }) {
  return (
    <div className="mt-4 flex h-24 items-end gap-1.5 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/40 px-4 py-3">
      {[16, 28, 20, 36, 22, 30, 18, 26, 14, 24, 20, 34].map((height, index) => (
        <motion.span
          key={`${height}-${index}`}
          className={`w-2 rounded-full ${status === 'speechDetected' ? 'bg-emerald-300' : status === 'processing' ? 'bg-amber-300' : 'bg-cyan-300'}`}
          style={{ height: `${height}px` }}
          animate={meterVariants[status]}
          transition={{
            duration: 1.1 + index * 0.03,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: index * 0.05,
          }}
        />
      ))}
    </div>
  )
}

export default function SpeechDetector({
  status,
  transcript,
  message,
  onTranscribe,
  isTranscribing,
  onStartLiveCaption,
  onStopLiveCaption,
  isLiveCapturing,
  liveSpeechSupported,
}) {
  const current = STATUS_COPY[status] ?? STATUS_COPY.idle
  const pulse = status === 'listening' || status === 'processing'
  const hasTranscript = Boolean(transcript)

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="glass-panel rounded-3xl p-6 md:p-8"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="section-title">Speech Detector</h2>
          <p className="section-subtitle">Live microphone status with backend speech-to-text transcription.</p>
        </div>
        <span className={`rounded-full px-4 py-2 text-xs font-semibold ${current.badge} ${current.tone}`}>
          {current.label}
        </span>
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[auto_1fr] xl:items-start">
        <div className="flex flex-col items-center">
          <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-white/10 bg-slate-950/40">
          {pulse ? <span className="absolute inset-0 animate-ping rounded-full bg-cyan-400/15" /> : null}
          <motion.div
            animate={status === 'listening' ? { scale: [1, 1.06, 1] } : { scale: 1 }}
            transition={status === 'listening' ? { duration: 1.1, repeat: Infinity } : { duration: 0.2 }}
            className={`relative flex h-20 w-20 items-center justify-center rounded-full ${status === 'speechDetected' ? 'bg-emerald-400/15 text-emerald-200' : status === 'processing' ? 'bg-amber-400/15 text-amber-200' : 'bg-cyan-400/10 text-cyan-200'}`}
          >
            <MicGlyph />
          </motion.div>
          </div>
          <p className="mt-3 text-center text-xs uppercase tracking-[0.22em] text-slate-400">Voice Input</p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-slate-950/30 p-5 md:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-white">Transcribed text</p>
              <p className="mt-2 text-xs uppercase tracking-[0.22em] text-slate-400">Claude-style voice transcription panel</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${current.badge} ${current.tone}`}>
              {current.label}
            </span>
          </div>

          <AudioMeter status={status} />

          <div className={`mt-5 rounded-2xl border px-4 py-4 ${hasTranscript ? 'border-emerald-400/20 bg-emerald-400/8' : 'border-white/10 bg-slate-950/40'}`}>
            <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Live transcript</p>
            <p className={`mt-3 min-h-[4rem] text-sm leading-7 ${hasTranscript ? 'text-emerald-50' : 'text-slate-300'}`}>
              {transcript || message || 'Speak or upload an audio clip, then click Transcribe Audio to convert speech into text.'}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onTranscribe}
              disabled={isTranscribing || status === 'processing'}
              className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isTranscribing ? 'Converting speech to text...' : 'Transcribe Audio'}
            </button>
            <button
              type="button"
              onClick={isLiveCapturing ? onStopLiveCaption : onStartLiveCaption}
              className={`inline-flex items-center justify-center rounded-2xl px-5 py-3 text-sm font-semibold transition ${isLiveCapturing ? 'border border-rose-400/20 bg-rose-400/15 text-rose-100 hover:bg-rose-400/20' : 'border border-white/10 bg-white/5 text-white hover:bg-white/10'}`}
            >
              {isLiveCapturing ? 'Stop Live Caption' : 'Start Live Caption'}
            </button>
          </div>

          <p className="mt-3 text-xs leading-6 text-slate-400">
            {liveSpeechSupported
              ? 'Live caption mode uses your browser microphone and shows text while you speak.'
              : 'Live caption mode is unavailable in this browser, but transcription from uploaded or recorded audio still works.'}
          </p>
        </div>
      </div>
    </motion.section>
  )
}
