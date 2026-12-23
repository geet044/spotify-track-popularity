# Dead air — Spotify Track Popularity Prediction 🎵

**Dead air** is a machine learning project that predicts the popularity of Spotify tracks using their audio features and genre. It combines a trained Random Forest regression model, the Spotify Web API, and an interactive React frontend with an analog radio-inspired interface.

## 🌐 Live Demo

- **Application:** https://spotify-track-popularity.vercel.app/
- **Backend API:** https://dead-air-api.vercel.app/
- **API Documentation:** https://dead-air-api.vercel.app/docs

## Features

- **Spotify Track Search:** Search for tracks using the Spotify Web API.
- **Popularity Prediction:** Estimate track popularity using a trained Random Forest regression model.
- **Audio Feature Inputs:** Use track audio characteristics and genre as prediction inputs.
- **Interactive Interface:** A radio-inspired frontend for exploring tracks and predictions.
- **REST API:** Backend developed using FastAPI.
- **API Documentation:** Interactive Swagger UI for testing endpoints.
- **Machine Learning Pipeline:** Uses numerical audio features and genre encoding.

## Tech Stack

**Frontend**
- React
- Vite
- CSS

**Backend**
- Python
- FastAPI
- Uvicorn
- Spotipy

**Machine Learning**
- Scikit-learn
- Random Forest Regression
- Pandas
- NumPy
- Joblib

**Additional Model Development**
- TensorFlow / Keras

**Deployment**
- Vercel
- GitHub Releases

## Project Structure

```text
spotify-track-popularity/
│
├── backend/
│   ├── main.py
│   └── spotify_api.py
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── app.css
│   ├── package.json
│   └── index.html
│
├── models/
│   ├── spotify_random_forest_50.pkl
│   ├── spotify_popularity_model.keras
│   └── spotify_preprocessor.joblib
│
├── data/
├── requirements.txt
├── .gitignore
└── README.md
```

## Machine Learning Model

The deployed application uses a Random Forest Regression pipeline trained on Spotify track audio features and genre.

**Random Forest configuration**
- Number of estimators: 50
- Random state: 42
- Preprocessing: StandardScaler and OneHotEncoder
- Output: Predicted popularity score

**Evaluation metrics**

| Metric | Score |
|---|---:|
| MAE | 10.5513 |
| RMSE | 15.6528 |
| R² | 0.5116 |

The project also includes an independently developed Deep Learning model using TensorFlow/Keras. It was evaluated separately but is not currently integrated into the deployed application.

## Installation and Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/geet044/spotify-track-popularity.git
cd spotify-track-popularity
```

### 2. Set up the Python environment

```bash
python -m venv .venv
```

Activate on Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Spotify API credentials

Create a `.env` file inside the `backend` directory:

```env
SPOTIFY_CLIENT_ID=your_client_id
SPOTIFY_CLIENT_SECRET=your_client_secret
```

Use your own Spotify Developer credentials. Never commit your actual `.env` file.

### 4. Download the trained model

The deployed Random Forest model is hosted separately through GitHub Releases because of its file size.

[Download the 50-tree Random Forest model](https://github.com/geet044/spotify-track-popularity/releases/download/v1.0.0/spotify_random_forest_50.pkl)

Place it inside:

```text
models/spotify_random_forest_50.pkl
```

If the model file is missing, the backend is configured to download it automatically from the GitHub Release.

### 5. Start the backend

From the project root:

```bash
python -m uvicorn backend.main:app --reload
```

Backend: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

### 6. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

The frontend's API configuration currently points to the deployed Vercel backend. For a fully local setup, change the API base URL in `frontend/src/App.jsx` to:

```javascript
const API = "http://127.0.0.1:8000";
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check API status |
| GET | `/search?q=track_name` | Search Spotify tracks |
| POST | `/predict` | Predict track popularity using Random Forest |

## Prediction Input

The `/predict` endpoint accepts 15 features:

- `duration_ms`
- `explicit`
- `danceability`
- `energy`
- `key`
- `loudness`
- `mode`
- `speechiness`
- `acousticness`
- `instrumentalness`
- `liveness`
- `val