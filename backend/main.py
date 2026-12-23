
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from functools import lru_cache
import joblib
import pandas as pd
from pathlib import Path

from backend.spotify_api import search_tracks

# Project paths
BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "models" / "spotify_random_forest_50.pkl"
DL_MODEL_PATH = BASE_DIR / "models" / "spotify_popularity_model.keras"
PREPROCESSOR_PATH = BASE_DIR / "models" / "spotify_preprocessor.joblib"

# Download Random Forest model if it is missing
import urllib.request
import ssl
import certifi

if not MODEL_PATH.exists():
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)

    MODEL_URL = (
        "https://github.com/geet044/spotify-track-popularity/"
        "releases/download/v1.0.0/spotify_random_forest_50.pkl"
    )

    print("Downloading Random Forest model...")
    context = ssl.create_default_context(cafile=certifi.where())

    with urllib.request.urlopen(MODEL_URL, context=context) as response:
        MODEL_PATH.write_bytes(response.read())
        print("Model download complete!")

# Load Random Forest model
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
        "http://127.0.0.1:5173",
        "https://dead-air-pd0h4k824-geet12.vercel.app",
        "https://spotify-track-popularity.vercel.app"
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


# Load DL assets only when the DL endpoint is requested.
# This lets the Random Forest API run on your Windows laptop
# even though Windows currently blocks TensorFlow.
@lru_cache(maxsize=1)
def load_dl_assets():
    import tensorflow as tf

    dl_model = tf.keras.models.load_model(DL_MODEL_PATH)
    preprocessor = joblib.load(PREPROCESSOR_PATH)

    return dl_model, preprocessor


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


@app.post("/predict/dl")
def predict_dl(features: TrackFeatures):
    try:
        dl_model, preprocessor = load_dl_assets()

        input_data = pd.DataFrame([features.model_dump()])
        processed_data = preprocessor.transform(input_data)

        prediction = dl_model.predict(
            processed_data.astype("float32"),
            verbose=0
        )[0][0]

        return {
            "predicted_popularity": round(float(prediction), 2),
            "model": "Deep Learning"
        }

    except Exception as e:
        raise HTTPException(
            status_code=503,
            detail=f"Deep Learning prediction unavailable: {str(e)}"
        )


@app.post("/predict/compare")
def compare_predictions(features: TrackFeatures):
    try:
        input_data = pd.DataFrame([features.model_dump()])

        # Random Forest prediction
        rf_prediction = model.predict(input_data)[0]

        # Deep Learning prediction
        dl_model, preprocessor = load_dl_assets()
        processed_data = preprocessor.transform(input_data)

        dl_prediction = dl_model.predict(
            processed_data.astype("float32"),
            verbose=0
        )[0][0]

        return {
            "random_forest": round(float(rf_prediction), 2),
            "deep_learning": round(float(dl_prediction), 2),
            "difference": round(
                abs(float(rf_prediction) - float(dl_prediction)), 2
            )
        }

    except Exception as e:
        raise HTTPException(
            status_code=503,
            detail=f"Model comparison unavailable: {str(e)}"
        )
