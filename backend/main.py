
from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel
import joblib
import pandas as pd

from backend.spotify_api import search_tracks
from dotenv import load_dotenv
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

# Load trained model
model = joblib.load("models/spotify_random_forest.pkl")

app = FastAPI(
    title="Spotify Track Popularity Predictor",
    description="Spotify search and track popularity prediction API",
    version="1.0.0"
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
