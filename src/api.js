const API_BASE_URL = 'http://localhost:8000'

function getBaseFileName(fileName) {
  return fileName.replace(/\.[^.]+$/, '') || 'audio'
}

function audioBufferToWavBlob(audioBuffer) {
  const numberOfChannels = 1
  const sampleRate = audioBuffer.sampleRate
  const channelData = []
  for (let channel = 0; channel < audioBuffer.numberOfChannels; channel += 1) {
    channelData.push(audioBuffer.getChannelData(channel))
  }

  const length = audioBuffer.length
  const interleaved = new Float32Array(length)

  for (let index = 0; index < length; index += 1) {
    let sampleSum = 0
    for (let channel = 0; channel < channelData.length; channel += 1) {
      sampleSum += channelData[channel][index] ?? 0
    }
    interleaved[index] = sampleSum / Math.max(channelData.length, 1)
  }

  const buffer = new ArrayBuffer(44 + interleaved.length * 2)
  const view = new DataView(buffer)

  function writeString(offset, text) {
    for (let index = 0; index < text.length; index += 1) {
      view.setUint8(offset + index, text.charCodeAt(index))
    }
  }

  writeString(0, 'RIFF')
  view.setUint32(4, 36 + interleaved.length * 2, true)
  writeString(8, 'WAVE')
  writeString(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, numberOfChannels, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * numberOfChannels * 2, true)
  view.setUint16(32, numberOfChannels * 2, true)
  view.setUint16(34, 16, true)
  writeString(36, 'data')
  view.setUint32(40, interleaved.length * 2, true)

  let offset = 44
  for (let index = 0; index < interleaved.length; index += 1) {
    const clamped = Math.max(-1, Math.min(1, interleaved[index]))
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true)
    offset += 2
  }

  return new Blob([view], { type: 'audio/wav' })
}

async function ensureWavFile(file) {
  const normalizedType = (file.type || '').toLowerCase()
  const normalizedName = (file.name || '').toLowerCase()

  if (normalizedType.includes('wav') || normalizedName.endsWith('.wav')) {
    return file
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) {
    return file
  }

  const audioContext = new AudioContextClass()
  try {
    const arrayBuffer = await file.arrayBuffer()
    const decodedBuffer = await audioContext.decodeAudioData(arrayBuffer.slice(0))
    const wavBlob = audioBufferToWavBlob(decodedBuffer)
    return new File([wavBlob], `${getBaseFileName(file.name)}.wav`, { type: 'audio/wav' })
  } catch {
    return file
  } finally {
    if (typeof audioContext.close === 'function') {
      await audioContext.close().catch(() => {})
    }
  }
}

async function postAudio(endpoint, file) {
  const wavFile = await ensureWavFile(file)
  const formData = new FormData()
  formData.append('file', wavFile)

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    body: formData,
  })

  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    const detail = payload.detail || payload.message || 'Request failed.'
    throw new Error(detail)
  }

  return payload
}

export function analyzeAudio(file) {
  return postAudio('/analyze-audio', file)
}

export function speechToText(file) {
  return postAudio('/speech-to-text', file)
}
