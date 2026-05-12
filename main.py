from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from audio_analysis import analyze_audio_file
from speech_to_text import transcribe_audio_file


app = FastAPI(
    title="Fourier Sound Recognition API",
    description="FastAPI backend for Fourier-based audio analysis and speech-to-text.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check() -> dict:
    return {"status": "ok"}


@app.post("/analyze-audio")
async def analyze_audio_endpoint(file: UploadFile = File(...)) -> dict:
    try:
        return await analyze_audio_file(file)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Audio analysis failed: {exc}") from exc


@app.post("/speech-to-text")
async def speech_to_text_endpoint(file: UploadFile = File(...)) -> dict:
    try:
        return await transcribe_audio_file(file)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Speech-to-text failed: {exc}") from exc
