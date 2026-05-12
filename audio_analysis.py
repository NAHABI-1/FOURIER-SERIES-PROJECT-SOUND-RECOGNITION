import os
import tempfile
from typing import Any

import librosa
import numpy as np
from fastapi import UploadFile
from scipy import signal


def _downsample_points(values: np.ndarray, max_points: int = 5000) -> np.ndarray:
    if values.size <= max_points:
        return values
    indices = np.linspace(0, values.size - 1, max_points).astype(int)
    return values[indices]


def _calculate_confidence(score: float) -> float:
    return float(max(0.05, min(0.99, score)))


def _classify_sound(
    duration: float,
    dominant_frequency: float,
    spectral_centroid: float,
    zero_crossing_rate: float,
    rms_energy: float,
    mfcc: np.ndarray,
) -> tuple[str, float, str]:
    mfcc_energy = float(np.mean(np.abs(mfcc))) if mfcc.size else 0.0
    tonalness = float(spectral_centroid / (dominant_frequency + 1.0)) if dominant_frequency > 0 else 0.0

    if zero_crossing_rate > 0.18 and rms_energy > 0.01 and spectral_centroid > 3500:
        return (
            "Clapping / Sharp Sound",
            _calculate_confidence(0.82 + min(0.1, zero_crossing_rate)),
            "High zero-crossing rate and bright spectrum suggest a sharp transient like a clap.",
        )

    if 85 <= dominant_frequency <= 400 and spectral_centroid < 1800 and rms_energy > 0.005:
        return (
            "Human Speech",
            _calculate_confidence(0.78 + min(0.12, (1.0 - zero_crossing_rate) * 0.1)),
            "Fundamental frequency and spectral shape are consistent with voiced human speech.",
        )

    if spectral_centroid > 1800 and rms_energy > 0.008 and duration > 0.5 and tonalness < 12:
        return (
            "Music",
            _calculate_confidence(0.76 + min(0.12, mfcc_energy / 100.0)),
            "A stronger harmonic spectrum with sustained energy suggests music.",
        )

    if dominant_frequency < 120 and spectral_centroid < 700:
        return (
            "Low Frequency Noise",
            _calculate_confidence(0.74 + min(0.12, (120 - dominant_frequency) / 250.0)),
            "Most of the energy sits in the low-frequency region.",
        )

    if dominant_frequency > 5000 or spectral_centroid > 4500:
        return (
            "High Frequency Sound",
            _calculate_confidence(0.74 + min(0.12, (spectral_centroid - 4500) / 5000.0)),
            "Energy is concentrated in the upper frequency range.",
        )

    if rms_energy < 0.004 and spectral_centroid < 1200:
        return (
            "Background Noise",
            _calculate_confidence(0.7 + min(0.15, (0.004 - rms_energy) * 50.0)),
            "The signal is low-energy and diffuse, which is typical of background noise.",
        )

    return (
        "Unknown Sound",
        0.5,
        "The audio does not clearly match any of the built-in rule-based categories.",
    )


async def analyze_audio_file(file: UploadFile) -> dict[str, Any]:
    if not file.filename:
        raise ValueError("No audio file was provided.")

    suffix = os.path.splitext(file.filename)[1] or ".wav"

    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_file:
        temp_path = temp_file.name
        contents = await file.read()
        if not contents:
            raise ValueError("The uploaded audio file is empty.")
        temp_file.write(contents)

    try:
        audio_data, sample_rate = librosa.load(temp_path, sr=22050, mono=True)
    except Exception as exc:
        raise ValueError(f"Could not load audio file: {exc}") from exc
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)

    if audio_data.size == 0:
        raise ValueError("The audio file does not contain usable samples.")

    duration = float(librosa.get_duration(y=audio_data, sr=sample_rate))
    time_axis = np.arange(audio_data.size) / float(sample_rate)

    # Fourier transform turns the signal from the time domain into the frequency domain.
    # The FFT reveals which frequencies are present and how strongly they appear.
    fft_values = np.fft.rfft(audio_data)
    frequency_bins = np.fft.rfftfreq(audio_data.size, d=1.0 / sample_rate)
    magnitude_spectrum = np.abs(fft_values)

    dominant_index = int(np.argmax(magnitude_spectrum))
    dominant_frequency = float(frequency_bins[dominant_index])
    spectral_centroid = float(librosa.feature.spectral_centroid(y=audio_data, sr=sample_rate)[0].mean())
    zero_crossing_rate = float(librosa.feature.zero_crossing_rate(audio_data)[0].mean())
    rms_energy = float(librosa.feature.rms(y=audio_data)[0].mean())
    mfcc_values = librosa.feature.mfcc(y=audio_data, sr=sample_rate, n_mfcc=13)

    spectrogram_frequencies, spectrogram_times, spectrogram_matrix = signal.spectrogram(
        audio_data,
        fs=sample_rate,
        nperseg=min(1024, max(64, audio_data.size)),
        noverlap=None,
        scaling="density",
        mode="magnitude",
    )

    classification, confidence, explanation = _classify_sound(
        duration=duration,
        dominant_frequency=dominant_frequency,
        spectral_centroid=spectral_centroid,
        zero_crossing_rate=zero_crossing_rate,
        rms_energy=rms_energy,
        mfcc=mfcc_values,
    )

    waveform_values = _downsample_points(audio_data)
    waveform_times = _downsample_points(time_axis)
    spectrum_values = _downsample_points(magnitude_spectrum)
    spectrum_frequencies = _downsample_points(frequency_bins)

    waveform = [
        {"time": float(time_point), "amplitude": float(amplitude)}
        for time_point, amplitude in zip(waveform_times, waveform_values)
    ]
    spectrum = [
        {"frequency": float(frequency), "magnitude": float(magnitude)}
        for frequency, magnitude in zip(spectrum_frequencies, spectrum_values)
    ]

    return {
        "duration": duration,
        "sample_rate": int(sample_rate),
        "dominant_frequency": dominant_frequency,
        "spectral_centroid": spectral_centroid,
        "zero_crossing_rate": zero_crossing_rate,
        "rms_energy": rms_energy,
        "classification": classification,
        "confidence": confidence,
        "waveform": waveform,
        "spectrum": spectrum,
        "spectrogram": spectrogram_matrix.tolist(),
        "explanation": explanation,
    }
