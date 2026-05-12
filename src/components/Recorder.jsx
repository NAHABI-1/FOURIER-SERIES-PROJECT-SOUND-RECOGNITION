import { useEffect, useRef, useState } from 'react'
import { motion, animate } from 'framer-motion'

function MicIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19 12a7 7 0 0 1-14 0" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 19v3" strokeLinecap="round" />
    </svg>
  )
}

export default function Recorder({ onRecordingReady, onStatusChange }) {
  const mediaRecorderRef = useRef(null)
  const streamRef = useRef(null)
  const chunksRef = useRef([])
  const [isRecording, setIsRecording] = useState(false)
  const [permissionError, setPermissionError] = useState('')

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  const startRecording = async () => {
    setPermissionError('')

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      chunksRef.current = []

      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mediaRecorder.mimeType || 'audio/webm' })
        const url = URL.createObjectURL(blob)
        const file = new File([blob], 'recording.webm', { type: blob.type })
        onRecordingReady({ file, url })
        onStatusChange('idle')
        streamRef.current?.getTracks().forEach((track) => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
      onStatusChange('listening')
    } catch {
      setPermissionError('Microphone access was denied or is unavailable.')
      onStatusChange('idle')
    }
  }

  const stopRecording = () => {
    const mediaRecorder = mediaRecorderRef.current
    if (!mediaRecorder || mediaRecorder.state !== 'recording') {
      return
    }

    mediaRecorder.stop()
    setIsRecording(false)
    onStatusChange('processing')
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5, delay: 0.05 }}
      className="glass-panel rounded-3xl p-6 md:p-8"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="section-title">Microphone Recorder</h2>
          <p className="section-subtitle">Capture live sound from your microphone and analyze the recorded clip.</p>
        </div>
        <span className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium ${isRecording ? 'bg-rose-400/15 text-rose-200' : 'bg-white/5 text-slate-300'}`}>
          <span className={`h-2.5 w-2.5 rounded-full ${isRecording ? 'bg-rose-400' : 'bg-slate-500'}`} />
          {isRecording ? 'Recording' : 'Ready'}
        </span>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-[auto_1fr] md:items-center">
        <motion.div
          animate={isRecording ? { scale: [1, 1.05, 1] } : { scale: 1 }}
          transition={isRecording ? { duration: 1.2, repeat: Infinity } : { duration: 0.2 }}
          className={`flex h-24 w-24 items-center justify-center rounded-full border ${isRecording ? 'border-rose-400/40 bg-rose-400/15 text-rose-200 shadow-[0_0_60px_rgba(244,63,94,0.28)]' : 'border-cyan-400/20 bg-cyan-400/10 text-cyan-200'}`}
        >
          <MicIcon />
        </motion.div>

        <div className="space-y-3">
          <p className="text-sm leading-6 text-slate-300">
            Start recording, stop it when done, then analyze the captured audio or uploaded file.
          </p>
          {permissionError ? <p className="text-sm text-rose-300">{permissionError}</p> : null}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={startRecording}
              disabled={isRecording}
              className="rounded-2xl border border-rose-400/20 bg-rose-400/15 px-4 py-3 text-sm font-medium text-rose-100 transition hover:bg-rose-400/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Start Recording
            </button>
            <button
              type="button"
              onClick={stopRecording}
              disabled={!isRecording}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Stop Recording
            </button>
          </div>
        </div>
      </div>
    </motion.section>
  )
}
