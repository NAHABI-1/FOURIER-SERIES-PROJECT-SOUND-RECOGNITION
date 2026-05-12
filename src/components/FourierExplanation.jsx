import { motion } from 'framer-motion'

const corePoints = [
  'Sound is a continuous wave that changes over time as air pressure rises and falls.',
  'A complex sound wave can be represented as a sum of sine and cosine waves.',
  'That is the main idea of the Fourier Series: build a complicated signal from simple periodic waves.',
  'In computer audio processing, we use the Discrete Fourier Transform and the Fast Fourier Transform.',
  'FFT converts the audio signal from the time domain into the frequency domain.',
  'The frequency domain shows which frequencies are strongest in the signal.',
  'The system uses these frequency patterns to detect speech, music, noise, claps, and other sounds.',
]

const comparisonCards = [
  {
    title: 'Time Domain',
    text: 'Shows how the waveform changes with time. It is useful for seeing pauses, spikes, and the overall shape of the sound.',
  },
  {
    title: 'Frequency Domain',
    text: 'Shows which frequencies are present and how strong they are. It is better for recognizing patterns that belong to speech, music, or noise.',
  },
]

const explanationCards = [
  {
    title: 'FFT in This Project',
    text: 'The backend uses NumPy FFT to convert the waveform into frequency bins and magnitudes. This makes the sound easier to analyze mathematically.',
  },
  {
    title: 'Dominant Frequency',
    text: 'The dominant frequency is the strongest peak in the spectrum. It gives a quick clue about whether the audio is voiced speech, a low hum, or a sharp transient.',
  },
  {
    title: 'Spectrogram',
    text: 'The spectrogram is a time-frequency map. It shows how the frequency content changes across the clip, which is useful for visualizing speech and music patterns.',
  },
]

export default function FourierExplanation() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45 }}
      className="glass-panel rounded-3xl p-6 md:p-8"
    >
      <div className="flex flex-col gap-3">
        <span className="soft-chip w-fit">Theory Section</span>
        <h2 className="section-title">How Fourier Series Powers This Project</h2>
        <p className="section-subtitle">
          The presentation message is simple: the project starts with a waveform in the time domain, then uses Fourier
          ideas to reveal the hidden frequency structure that helps classify sound.
        </p>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-3xl border border-white/10 bg-slate-950/35 p-5 md:p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-200">Core idea</p>
          <div className="mt-4 grid gap-4">
            {corePoints.map((item, index) => (
              <div key={item} className="flex gap-4 rounded-2xl border border-white/8 bg-white/5 p-4">
                <span className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-full bg-cyan-400/10 text-sm font-semibold text-cyan-100">
                  0{index + 1}
                </span>
                <p className="text-sm leading-6 text-slate-200">{item}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-4">
          <div className="rounded-3xl border border-white/10 bg-slate-950/35 p-5 md:p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-emerald-200">Fourier Series</p>
            <div className="mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4 font-mono text-sm leading-7 text-emerald-50 md:text-base">
              f(t) = a0 + Σ [an cos(nωt) + bn sin(nωt)]
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-300">
              This formula says a complex wave can be reconstructed from sine and cosine components with different
              amplitudes and frequencies.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-950/35 p-5 md:p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-amber-200">Why it matters</p>
            <p className="mt-4 text-sm leading-6 text-slate-300">
              Speech, music, background noise, claps, and many other sounds have different frequency patterns. The
              backend extracts those patterns and uses them for rule-based detection.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {comparisonCards.map((card) => (
          <div key={card.title} className="rounded-3xl border border-white/10 bg-slate-950/35 p-5 md:p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-white">{card.title}</p>
            <p className="mt-3 text-sm leading-6 text-slate-300">{card.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {explanationCards.map((card) => (
          <div key={card.title} className="rounded-3xl border border-white/10 bg-slate-950/35 p-5 md:p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-200">{card.title}</p>
            <p className="mt-3 text-sm leading-6 text-slate-300">{card.text}</p>
          </div>
        ))}
      </div>
    </motion.section>
  )
}
