
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd
from pathlib import Path

from backend.spotify_api import search_tracks

# Load trained model
BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "models" / "spotify_random_forest.pkl"

model = joblib.load(MODEL_PATH)

app = FastAPI(
    title="Spotify Track Popularity Predictor",
    description="Spotify search and track popularity prediction API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TrackFeatures(BaseModel):
    duration_ms: float
    explicit: int
    danceability: float
    energy: float
    key: int
    loudness: float
    mode: int
    speechiness: float
    acousticness: float
    instrumentalness: float
    liveness: float
    valence: float
    tempo: float
    time_signature: int
    track_genre: str


@app.get("/")
def home():
    return {
        "message": "Spotify Track Popularity API is running!"
    }


@app.get("/search")
def search(q: str = Query(..., min_length=1)):
    try:
        results = search_tracks(q)
        return {
            "query": q,
            "total_results": len(results),
            "tracks": results
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/predict")
def predict(features: TrackFeatures):
    try:
        input_data = pd.DataFrame([features.model_dump()])
        prediction = model.predict(input_data)[0]

        return {
            "predicted_popularity": round(float(prediction), 2),
            "model": "Random Forest"
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
