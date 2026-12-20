
from spotify_api import search_tracks

results = search_tracks("Shape of You")

for track in results:
    print(track)
