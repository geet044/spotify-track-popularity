# Spotify Track Popularity Prediction 🎵

A machine learning project that predicts the popularity of Spotify tracks using their audio features and genre. It also integrates the Spotify Web API to search for tracks and retrieve their metadata.

## Features

- **Spotify Track Search:** Search for tracks using the Spotify Web API.
- **Popularity Prediction:** Predict track popularity using a trained Random Forest regression model.
- **REST API:** Built with FastAPI.
- **Interactive API Documentation:** Test endpoints using Swagger UI.
- **Machine Learning Pipeline:** Uses audio features and track genre as model inputs.

## Tech Stack

- Python
- FastAPI
- Scikit-learn
- Pandas and NumPy
- Joblib
- Spotipy (Spotify Web API wrapper)

## Project Structure

```text
spotify-track-popularity/
│
├── backend/
│   ├── main.py
│   ├── spotify_api.py
│   └── .env
│
├── models/
│   └── spotify_random_forest.pkl
│
├── data/
├── requirements.txt
├── .gitignore
└── README.md
```

## Installation

1. Clone this repository:

```bash
git clone YOUR_REPOSITORY_URL
cd spotify-track-popularity
```

2. Create and activate a virtual environment:

```bash
python -m venv .venv
```

Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Create a `.env` file inside the `backend` folder:

```env
SPOTIFY_CLIENT_ID=your_client_id
SPOTIFY_CLIENT_SECRET=your_client_secret
```

Use your own Spotify Developer credentials. Never commit this file.

### Download the Trained Model

The trained Random Forest model is hosted separately because of GitHub's file-size limit.

1. Visit the [Latest Release](https://github.com/geet044/spotify-track-popularity/releases/latest).
2. Download `spotify_random_forest.pkl` from the release assets.
3. Place the downloaded file inside the project's `models/` folder.

Your folder structure should look like this:

```text
models/
├── spotify_random_forest.pkl
├── spotify_popularity_model.keras
└── spotify_preprocessor.joblib
```

The API requires this model file to run the `/predict` endpoint.

## Running the API

From the project root, run:

```bash
uvicorn backend.main:app --reload
```

The API will be available at:

`http://127.0.0.1:8000`

Interactive documentation:

`http://127.0.0.1:8000/docs`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check API status |
| GET | `/search?q=track_name` | Search Spotify tracks |
| POST | `/predict` | Predict track popularity |


## Running the Project Locally

### 1. Clone the repository

```bash
git clone https://github.com/geet044/spotify-track-popularity.git
cd spotify-track-popularity
```

### 2. Set up the Python environment

```bash
python -m venv .venv
```

Activate it on Windows:

```bash
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Download the trained model

Download `spotify_random_forest.pkl` from the GitHub Releases section.

Place it inside:

```text
models/spotify_random_forest.pkl
```

### 4. Configure Spotify API credentials

Create a file named `.env` inside the `backend` folder.

Add your Spotify Developer credentials:

```env
SPOTIFY_CLIENT_ID=your_client_id
SPOTIFY_CLIENT_SECRET=your_client_secret
```

Never commit your actual `.env` file.

### 5. Start the backend

From the project root:

```bash
python -m uvicorn backend.main:app --reload
```

Backend API: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

### 6. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

## Technologies Used

- Python
- React
- Vite
- FastAPI
- Spotify Web API
- Scikit-learn
- Random Forest Regression
- TensorFlow / Keras (additional deep learning model)
- Pandas and NumPy

## Prediction Input

The `/predict` endpoint accepts 15 features:

- duration_ms
- explicit
- danceability
- energy
- key
- loudness
- mode
- speechiness
- acousticness
- instrumentalness
- liveness
- valence
- tempo
- time_signature
- track_genre

The endpoint returns a predicted popularity score from the trained Random Forest model.

## Important Note

Spotify search provides track metadata. The prediction endpoint separately accepts audio-feature inputs. Spotify search results are not treated as a source of the model's audio features or actual popularity labels.

## Model

The project uses a trained Random Forest regression pipeline to estimate track popularity from audio features and genre.

## Disclaimer

This is an educational machine learning project and is not affiliated with or endorsed by Spotify.