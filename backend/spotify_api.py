
import os
import spotipy
from dotenv import load_dotenv
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")
from spotipy.oauth2 import SpotifyClientCredentials

load_dotenv()

client_id = os.getenv("SPOTIFY_CLIENT_ID")
client_secret = os.getenv("SPOTIFY_CLIENT_SECRET")

if not client_id or not client_secret:
    raise ValueError("Spotify credentials missing from .env")

auth_manager = SpotifyClientCredentials(
    client_id=client_id,
    client_secret=client_secret
)

spotify = spotipy.Spotify(auth_manager=auth_manager)


def search_tracks(query: str, limit: int = 10):
    results = spotify.search(
        q=query,
        type="track",
        limit=limit
    )

    tracks = []

    for item in results["tracks"]["items"]:
        tracks.append({
            "name": item["name"],
            "artist": item["artists"][0]["name"],
            "album": item["album"]["name"],
            "image": (item["album"]["images"][0]["url"]
            if item["album"]["images"]
            else None),
            "spotify_id": item["id"],
            "popularity": item.get("popularity"),
            "url": item["external_urls"]["spotify"]
        })

    return tracks
