import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import AudioUploader from './components/AudioUploader'
import Recorder from './components/Recorder'
import SpeechDetector from './components/SpeechDetector'
import ResultCard from './components/ResultCard'
import WaveformChart from './components/WaveformChart'
import SpectrumChart from './components/SpectrumChart'
import SpectrogramView from './components/SpectrogramView'
import FourierExplanation from './components/FourierExplanation'
import AnimatedBackdrop from './components/AnimatedBackdrop'
import { analyzeAudio, speechToText } from './api'

const defaultAnalysis = null

function formatFrequency(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return '0.0 Hz'
  return `${value.toFixed(2)} Hz`
}

function formatNumber(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return '0.0000'
  return value.toFixed(4)
}

function Hero() {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 px-6 py-12 shadow-glass backdrop-blur-xl md:px-10 md:py-16">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(129,140,248,0.14),transparent_30%)]" />
      <div className="relative max-w-4xl">
        <span className="soft-chip">Fourier-Based Sound Recognition and Speech Detector</span>
        <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-white md:text-6xl">
          Analyze sound waves using Fourier Transform
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
          Sound can be decomposed into sine and cosine waves, then transformed into frequencies that reveal whether the
          input is speech, music, noise, or a sharp transient.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="#analysis"
            className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-110"
          >
            Start Analysis
          </a>
          <a
            href="#explanation"
            className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-medium text-white transition hover:bg-white/10"
          >
            Learn Fourier Concepts
          </a>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const [audioFile, setAudioFile] = useState(null)
  const [audioUrl, setAudioUrl] = useState('')
  const [analysis, setAnalysis] = useState(defaultAnalysis)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [isLiveCapturing, setIsLiveCapturing] = useState(false)
  const [liveTranscript, setLiveTranscript] = useState('')
  const [liveSpeechSupported, setLiveSpeechSupported] = useState(true)
  const [speechStatus, setSpeechStatus] = useState('idle')
  const [transcript, setTranscript] = useState('')
  const [speechMessage, setSpeechMessage] = useState('')
  const [error, setError] = useState('')
  const recognitionRef = useRef(null)
  const latestTranscriptRef = useRef('')

  const waveData = useMemo(() => analysis?.waveform ?? [], [analysis])
  const spectrumData = useMemo(() => analysis?.spectrum ?? [], [analysis])
  const spectrogramData = useMemo(() => analysis?.spectrogram ?? [], [analysis])
  const isProcessing = isAnalyzing || isTranscribing

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    const SpeechRecognitionConstructor = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognitionConstructor) {
      setLiveSpeechSupported(false)
      return undefined
    }

    const recognition = new SpeechRecognitionConstructor()
    recognitionRef.current = recognition

    return () => {
      try {
        recognition.stop()
      } catch {
        // Ignore cleanup errors.
      }
      recognitionRef.current = null
    }
  }, [])

  const stopLiveCaption = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {
        // Ignore stop errors when recognition is already stopped.
      }
    }

    setIsLiveCapturing(false)
    setSpeechStatus('idle')
  }

  const startLiveCaption = () => {
    if (!recognitionRef.current) {
      setLiveSpeechSupported(false)
      setSpeechMessage('Live speech captions are not supported in this browser. Use Transcribe Audio instead.')
      return
    }

    setError('')
    setTranscript('')
    setSpeechMessage('Listening for live speech...')
    setSpeechStatus('listening')
    setIsLiveCapturing(true)
    setLiveSpeechSupported(true)
    setLiveTranscript('')
    latestTranscriptRef.current = ''

    recognitionRef.current.lang = 'en-US'
    recognitionRef.current.interimResults = true
    recognitionRef.current.continuous = true
    recognitionRef.current.maxAlternatives = 1

    recognitionRef.current.onresult = (event) => {
      let interimText = ''
      let finalText = ''

      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index]
        const transcriptText = result[0]?.transcript?.trim() || ''

        if (result.isFinal) {
          finalText += `${transcriptText} `
        } else {
          interimText += `${transcriptText} `
        }
      }

      const combinedTranscript = `${finalText}${interimText}`.trim()
      setLiveTranscript(combinedTranscript)
      setTranscript(combinedTranscript)
      latestTranscriptRef.current = combinedTranscript

      if (finalText.trim()) {
        setSpeechMessage('Live speech is being captured in real time.')
        setSpeechStatus('speechDetected')
      }
    }

    recognitionRef.current.onerror = (event) => {
      setIsLiveCapturing(false)
      setSpeechStatus('idle')
      setSpeechMessage(event.error === 'no-speech' ? 'No speech was detected. Try again closer to the microphone.' : 'Live speech recognition could not start.')
    }

    recognitionRef.current.onend = () => {
      setIsLiveCapturing(false)
      if (!latestTranscriptRef.current) {
        setSpeechStatus('idle')
      }
    }

    try {
      recognitionRef.current.start()
    } catch {
      setIsLiveCapturing(false)
      setSpeechStatus('idle')
      setSpeechMessage('Live speech recognition could not start in this browser.')
    }
  }

  const handleFileChange = (file) => {
    setError('')
    setTranscript('')
    setSpeechMessage('')
    setSpeechStatus('idle')
    setLiveTranscript('')
    latestTranscriptRef.current = ''

    if (audioUrl) {
      URL.revokeObjectURL(audioUrl)
    }

    if (!file) {
      setAudioFile(null)
      setAudioUrl('')
      return
    }

    setAudioFile(file)
    setAudioUrl(URL.createObjectURL(file))
  }

  const handleRecordingReady = ({ file, url }) => {
    setError('')
    setTranscript('')
    setSpeechMessage('')
    setSpeechStatus('idle')
    setLiveTranscript('')
    latestTranscriptRef.current = ''

    if (audioUrl) {
      URL.revokeObjectURL(audioUrl)
    }

    setAudioFile(file)
    setAudioUrl(url)
  }

  const handleAnalyze = async () => {
    if (!audioFile) {
      setError('Please upload or record an audio file first.')
      return
    }

    setIsAnalyzing(true)
    setError('')

    try {
      const analysisResponse = await analyzeAudio(audioFile)
      setAnalysis(analysisResponse)
    } catch (backendError) {
      setError(backendError.message || 'Analysis failed.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleTranscribe = async () => {
    if (!audioFile) {
      setError('Please upload or record an audio file first.')
      return
    }

    setIsTranscribing(true)
    setError('')
    setSpeechStatus('processing')
    setSpeechMessage('Converting speech to text...')
    stopLiveCaption()

    try {
      const speechResponse = await speechToText(audioFile)

      if (speechResponse.status === 'success' && speechResponse.text) {
        setTranscript(speechResponse.text)
        setSpeechMessage('Speech detected from the uploaded or recorded audio.')
        setSpeechStatus('speechDetected')
      } else {
        setTranscript('')
        setSpeechMessage(speechResponse.message || 'Speech could not be clearly detected.')
        setSpeechStatus('idle')
      }
    } catch (backendError) {
      setTranscript('')
      setSpeechMessage('Speech could not be clearly detected.')
      setError(backendError.message || 'Speech transcription failed.')
      setSpeechStatus('idle')
    } finally {
      setIsTranscribing(false)
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      <AnimatedBackdrop />

      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 md:px-6 md:py-10">
        <Hero />

        <div id="analysis" className="grid gap-8">
          <div className="grid gap-8 xl:grid-cols-2">
            <AudioUploader
              fileName={audioFile?.name ?? ''}
              audioUrl={audioUrl}
              onFileChange={handleFileChange}
              onAnalyze={handleAnalyze}
              isAnalyzing={isAnalyzing}
            />
            <Recorder onRecordingReady={handleRecordingReady} onStatusChange={setSpeechStatus} />
          </div>

          <SpeechDetector
            status={speechStatus}
            transcript={liveTranscript || transcript}
            message={speechMessage}
            onTranscribe={handleTranscribe}
            isTranscribing={isTranscribing}
            onStartLiveCaption={startLiveCaption}
            onStopLiveCaption={stopLiveCaption}
            isLiveCapturing={isLiveCapturing}
            liveSpeechSupported={liveSpeechSupported}
          />

          <AnimatePresence>
            {isProcessing ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.98, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: 10 }}
                className="glass-panel relative overflow-hidden rounded-3xl p-5 md:p-6"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(129,140,248,0.12),transparent_30%)]" />
                <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-200">Processing</p>
                    <p className="mt-2 text-lg font-semibold text-white">
                      {isAnalyzing ? 'Analyzing audio waveform and frequency content...' : 'Converting speech to text...'}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-300">
                      The backend is loading the audio, extracting features, and preparing the final response.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <motion.div
                      className="h-3 w-3 rounded-full bg-cyan-300"
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1.1, repeat: Infinity }}
                    />
                    <motion.div
                      className="h-3 w-3 rounded-full bg-sky-300"
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1.1, repeat: Infinity, delay: 0.2 }}
                    />
                    <motion.div
                      className="h-3 w-3 rounded-full bg-indigo-300"
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1.1, repeat: Infinity, delay: 0.4 }}
                    />
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {error ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100"
            >
              {error}
            </motion.div>
          ) : null}

          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <ResultCard
              title="Detected Sound Type"
              value={analysis?.classification ?? 'Awaiting analysis'}
              detail={analysis?.explanation ?? 'Upload a sound file or record audio to classify it.'}
              accent="from-cyan-400/25 to-sky-400/10"
            />
            <ResultCard
              title="Confidence"
              value={analysis ? `${Math.round((analysis.confidence ?? 0) * 100)}%` : '--'}
              detail="Rule-based confidence derived from the audio features."
              accent="from-emerald-400/25 to-teal-400/10"
            />
            <ResultCard
              title="Dominant Frequency"
              value={analysis ? formatFrequency(analysis.dominant_frequency) : '--'}
              detail="Frequency with the strongest magnitude in the FFT spectrum."
              accent="from-indigo-400/25 to-violet-400/10"
            />
            <ResultCard
              title="RMS Energy"
              value={analysis ? formatNumber(analysis.rms_energy) : '--'}
              detail="Root mean square energy describes the signal's strength."
              accent="from-rose-400/25 to-pink-400/10"
            />
            <ResultCard
              title="Spectral Centroid"
              value={analysis ? formatFrequency(analysis.spectral_centroid) : '--'}
              detail="A brightness measure that indicates where the energy is concentrated."
              accent="from-amber-400/25 to-orange-400/10"
            />
            <ResultCard
              title="Zero Crossing Rate"
              value={analysis ? formatNumber(analysis.zero_crossing_rate) : '--'}
              detail="How often the waveform crosses zero, helpful for transient and noisy signals."
              accent="from-sky-400/25 to-cyan-400/10"
            />
            <ResultCard
              title="Duration"
              value={analysis ? `${analysis.duration.toFixed(2)} s` : '--'}
              detail="Total length of the captured audio segment."
              accent="from-cyan-400/20 to-sky-400/10"
            />
            <ResultCard
              title="Sample Rate"
              value={analysis ? `${analysis.sample_rate} Hz` : '--'}
              detail="Audio resampled for consistent feature extraction."
              accent="from-indigo-400/20 to-violet-400/10"
            />
          </section>

          <section className="grid gap-8 xl:grid-cols-2">
            <WaveformChart data={waveData} />
            <SpectrumChart data={spectrumData} dominantFrequency={analysis?.dominant_frequency} />
          </section>

          <section className="grid gap-8 xl:grid-cols-[1.15fr_0.85fr]">
            <SpectrogramView matrix={spectrogramData} />
          </section>

          <section id="explanation">
            <FourierExplanation />
          </section>
        </div>
      </div>
    </main>
  )
}
