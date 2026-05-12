import os
import tempfile
from typing import Optional

import librosa
import soundfile as sf
import speech_recognition as sr
from fastapi import UploadFile

def _empty_failure_message() -> dict:
    return {
        "text": "",
        "status": "failed",
        "message": "Speech could not be clearly detected.",
    }


def _transcribe_with_speech_recognition(wav_path: str) -> Optional[str]:
    recognizer = sr.Recognizer()
    with sr.AudioFile(wav_path) as source:
        audio = recognizer.record(source)

    try:
        return recognizer.recognize_google(audio)
    except (sr.UnknownValueError, sr.RequestError):
        return None


def _transcribe_with_faster_whisper(wav_path: str) -> Optional[str]:
    try:
        from faster_whisper import WhisperModel  # type: ignore[reportMissingImports]
    except Exception:
        return None

    try:
        model_size = os.getenv("FASTER_WHISPER_MODEL", "base")
        model = WhisperModel(model_size, device="cpu", compute_type="int8")
        segments, _info = model.transcribe(wav_path, vad_filter=True)
        text = " ".join(segment.text.strip() for segment in segments).strip()
        return text or None
    except Exception:
        return None


async def transcribe_audio_file(file: UploadFile) -> dict:
    if not file.filename:
        raise ValueError("No audio file was provided.")

    suffix = os.path.splitext(file.filename)[1] or ".wav"

    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as input_file:
        input_path = input_file.name
        contents = await file.read()
        if not contents:
            raise ValueError("The uploaded audio file is empty.")
        input_file.write(contents)

    wav_path = None
    try:
        audio_data, sample_rate = librosa.load(input_path, sr=16000, mono=True)
        if audio_data.size == 0:
            return _empty_failure_message()

        audio_data, _ = librosa.effects.trim(audio_data, top_db=25)
        if audio_data.size == 0:
            return _empty_failure_message()

        audio_data = librosa.util.normalize(audio_data)

        with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as wav_file:
            wav_path = wav_file.name
        sf.write(wav_path, audio_data, sample_rate, subtype="PCM_16")

        text = _transcribe_with_speech_recognition(wav_path)
        if not text:
            text = _transcribe_with_faster_whisper(wav_path)

        if not text:
            return _empty_failure_message()

        return {"text": text, "status": "success"}
    finally:
        if os.path.exists(input_path):
            os.remove(input_path)
        if wav_path and os.path.exists(wav_path):
            os.remove(wav_path)
