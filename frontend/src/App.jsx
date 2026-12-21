
import { useState } from "react";
import "./App.css";

const API = "http://127.0.0.1:8000";

const defaultFeatures = {
  duration_ms: 235000,
  explicit: 0,
  danceability: 0.825,
  energy: 0.652,
  key: 1,
  loudness: -5.883,
  mode: 0,
  speechiness: 0.08,
  acousticness: 0.581,
  instrumentalness: 0,
  liveness: 0.093,
  valence: 0.931,
  tempo: 95.977,
  time_signature: 4,
  track_genre: "pop",
};

const fields = [
  ["duration_ms", "Duration (ms)"],
  ["explicit", "Explicit (0 or 1)"],
  ["danceability", "Danceability"],
  ["energy", "Energy"],
  ["key", "Key (0–11)"],
  ["loudness", "Loudness (dB)"],
  ["mode", "Mode (0 or 1)"],
  ["speechiness", "Speechiness"],
  ["acousticness", "Acousticness"],
  ["instrumentalness", "Instrumentalness"],
  ["liveness", "Liveness"],
  ["valence", "Valence"],
  ["tempo", "Tempo (BPM)"],
  ["time_signature", "Time signature"],
  ["track_genre", "Genre"],
];

function App() {
  const [query, setQuery] = useState("");
  const [tracks, setTracks] = useState([]);
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [features, setFeatures] = useState(defaultFeatures);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function searchTracks(e) {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setTracks([]);
    setSelectedTrack(null);
    setPrediction(null);

    try {
      const response = await fetch(
        `${API}/search?q=${encodeURIComponent(query)}`
      );
      if (!response.ok) throw new Error();

      const data = await response.json();
      setTracks(data.tracks);
      if (!data.tracks.length) setError("No tracks found. Try another search.");
    } catch {
      setError("Couldn't reach Spotify search. Check that your backend is running.");
    } finally {
      setLoading(false);
    }
  }

  async function predictPopularity(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setPrediction(null);

    try {
      const numericFeatures = Object.fromEntries(
        Object.entries(features).map(([key, value]) => [
          key,
          key === "track_genre" ? value : Number(value),
        ])
      );

      const response = await fetch(`${API}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(numericFeatures),
      });

      if (!response.ok) throw new Error();

      const data = await response.json();
      setPrediction(data.predicted_popularity);
    } catch {
      setError("Prediction failed. Please check your feature values.");
    } finally {
      setLoading(false);
    }
  }

  function updateFeature(name, value) {
    setFeatures((old) => ({ ...old, [name]: value }));
  }

  return (
    <div className="spotify-app">
      <aside className="sidebar">
        <div className="spotify-brand">
          <span className="spotify-logo">◉</span>
          <span>TrackPredict</span>
        </div>

        <nav className="side-nav">
          <a className="nav-active" href="#home">⌂ <span>Home</span></a>
          <a href="#search">⌕ <span>Search</span></a>
          <a href="#library">▤ <span>Your Library</span></a>
        </nav>

        <div className="sidebar-divider" />

        <div className="library-heading">
          <span>Your library</span>
          <span>＋</span>
        </div>
        <div className="library-note">
          <span className="library-icon">♫</span>
          <p>Your music discovery starts here.</p>
        </div>

        <div className="sidebar-bottom">
          <span>SPOTIFY-INSPIRED ML PROJECT</span>
          <p>Music meets machine learning.</p>
        </div>
      </aside>

      <main className="main-area" id="home">
        <header className="topbar">
          <div className="history-buttons">
            <button aria-label="Back">‹</button>
            <button aria-label="Forward">›</button>
          </div>
          <span className="topbar-label">TRACK POPULARITY PREDICTOR</span>
          <span className="topbar-status">● API PROJECT</span>
        </header>

        <div className="content">
          <section className="search-section" id="search">
            <p className="section-kicker">YOUR MUSIC, YOUR DISCOVERY</p>
            <h1>Find your next <span>track.</span></h1>
            <p className="subheading">
              Search Spotify and explore what a machine learning model predicts.
            </p>

            <form className="spotify-search" onSubmit={searchTracks}>
              <span>⌕</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="What do you want to listen to?"
              />
              <button type="submit" disabled={loading}>Search</button>
            </form>
          </section>

          {error && <p className="error-message">{error}</p>}
          {loading && <p className="loading-message">Loading...</p>}

          {tracks.length > 0 && (
            <section className="results-section">
              <div className="section-title-row">
                <h2>Search results</h2>
                <span>{tracks.length} tracks</span>
              </div>

              <div className="track-list">
                {tracks.map((track, index) => (
                  <button
                    className={`track-row ${
                      selectedTrack?.spotify_id === track.spotify_id ? "chosen" : ""
                    }`}
                    key={track.spotify_id}
                    onClick={() => {
                      setSelectedTrack(track);
                      setPrediction(null);
                    }}
                  >
                    <span className="track-index">{index + 1}</span>
                    {track.image ? (
                      <img className="album-art" src={track.image} alt="" />
                    ) : (
                      <div className="album-placeholder">♫</div>
                    )}
                    <span className="track-info">
                      <strong>{track.name}</strong>
                      <small>{track.artist}</small>
                    </span>
                    <span className="track-album">{track.album}</span>
                    <span className="track-select">Select ↗</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {selectedTrack && (
            <section className="details-section">
              <div className="selected-banner">
                {selectedTrack.image ? (
                  <img src={selectedTrack.image} alt="" />
                ) : (
                  <div className="album-placeholder large">♫</div>
                )}
                <div className="selected-info">
                  <span>SELECTED TRACK</span>
                  <h2>{selectedTrack.name}</h2>
                  <p>{selectedTrack.artist} · {selectedTrack.album}</p>
                  <a href={selectedTrack.url} target="_blank" rel="noreferrer">
                    Listen on Spotify ↗
                  </a>
                </div>
              </div>

              <div className="prediction-heading">
                <div>
                  <p className="section-kicker">THE MACHINE LEARNING LAB</p>
                  <h2>Predict popularity</h2>
                  <p>Adjust the audio features and run the model.</p>
                </div>
                <span className="model-tag">RANDOM FOREST MODEL</span>
              </div>

              <div className="feature-notice">
                Note: Spotify search provides track metadata and artwork, but not
                the audio features used by this model. These are editable example
                inputs, not automatically retrieved values for the selected song.
              </div>

              <form onSubmit={predictPopularity}>
                <div className="feature-grid">
                  {fields.map(([name, label]) => (
                    <label className="feature-field" key={name}>
                      <span>{label}</span>
                      <input
                        type={name === "track_genre" ? "text" : "number"}
                        step="any"
                        value={features[name]}
                        onChange={(e) => updateFeature(name, e.target.value)}
                        required
                      />
                    </label>
                  ))}
                </div>

                <button className="predict-button" type="submit" disabled={loading}>
                  {loading ? "Predicting..." : "Run prediction →"}
                </button>
              </form>

              {prediction !== null && (
                <div className="prediction-result">
                  <div>
                    <span className="section-kicker">MODEL RESULT</span>
                    <h2>Predicted popularity</h2>
                    <p>Estimated by the Random Forest model.</p>
                  </div>
                  <div className="score">{prediction.toFixed(2)}<span>/100</span></div>
                  <small>This is a model estimate, not Spotify's official popularity score.</small>
                </div>
              )}
            </section>
          )}
        </div>

        <footer className="app-footer">
          TrackPredict <span>·</span> Built with React, FastAPI & Machine Learning
        </footer>
      </main>
    </div>
  );
}

export default App;
