
import { useState } from "react";
import "./App.css";

const API = "https://dead-air-api.vercel.app";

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

const faders = [
  ["danceability", "Danceability", 0, 1, 0.001],
  ["energy", "Energy", 0, 1, 0.001],
  ["speechiness", "Speechiness", 0, 1, 0.001],
  ["acousticness", "Acousticness", 0, 1, 0.001],
  ["instrumentalness", "Instrumental", 0, 1, 0.001],
  ["liveness", "Liveness", 0, 1, 0.001],
  ["valence", "Valence (mood)", 0, 1, 0.001],
  ["loudness", "Loudness (dB)", -60, 0, 0.001],
  ["tempo", "Tempo (BPM)", 40, 220, 0.001],
];

const keys = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
const selects = [
  ["key", "Key", keys.map((k, i) => [i, k])],
  ["mode", "Mode", [[0, "Minor"], [1, "Major"]]],
  ["explicit", "Explicit", [[0, "No"], [1, "Yes"]]],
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

    // Try both models first
    const compareResponse = await fetch(`${API}/predict/compare`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(numericFeatures),
    });

    if (compareResponse.ok) {
      const data = await compareResponse.json();
      setPrediction({
        random_forest: data.random_forest,
        deep_learning: data.deep_learning,
        difference: data.difference,
      });
    } else {
      // Local Windows fallback: Random Forest only
      const rfResponse = await fetch(`${API}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(numericFeatures),
      });

      if (!rfResponse.ok) throw new Error();

      const data = await rfResponse.json();

      setPrediction({
        random_forest: data.predicted_popularity,
        deep_learning: null,
        difference: null,
      });
    }
  } catch {
    setError("Prediction failed. Please check your feature values.");
  } finally {
    setLoading(false);
  }
}


  function updateFeature(name, value) {
    setFeatures((old) => ({ ...old, [name]: value }));
    setPrediction(null);
  }

  const station = tracks.findIndex((t) => t.spotify_id === selectedTrack?.spotify_id);
  const needle = station < 0 ? 8 : 8 + (station / Math.max(tracks.length - 1, 1)) * 84;
  const rfLit = prediction
  ? Math.round(prediction.random_forest / 5)
  : 0;

const dlLit = prediction?.deep_learning != null
  ? Math.round(prediction.deep_learning / 5)
  : 0;

  return (
    <main className="radio">
      <header>
        <h1>Dead air</h1>
        <p>Tune in a song. See how far its signal travels.</p>
      </header>

      <form className="dial" onSubmit={searchTracks}>
        <i className={loading ? "needle scanning" : "needle"} style={{ left: `${needle}%` }} />
        <input
          aria-label="Search for a song"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="What do you want to listen to?"
        />
        <button type="submit" disabled={loading}>Search</button>
      </form>

      <p className="status" role="status">{error || (loading ? "Scanning…" : "")}</p>

      <div className="deck">
        <ol className="stations">
          {tracks.map((track, i) => (
            <li key={track.spotify_id}>
              <button
                aria-pressed={station === i}
                onClick={() => {
                  setSelectedTrack(track);
                  setPrediction(null);
                }}
              >
                <b>{(88 + i * 2.1).toFixed(1)}</b>
                {track.image ? <img src={track.image} alt="" /> : <em>♫</em>}
                <span>
                  <strong>{track.name}</strong>
                  <small>{track.artist}, {track.album}</small>
                </span>
              </button>
            </li>
          ))}
        </ol>

        {selectedTrack ? (
          <section className="console">
            <h2>{selectedTrack.name}</h2>
            <a href={selectedTrack.url} target="_blank" rel="noreferrer">Listen on Spotify</a>
            <p>
              Spotify search doesn’t provide audio features. These are editable
              example values, not this song’s real ones.
            </p>
            <form onSubmit={predictPopularity}>
              <div className="faders">
                {faders.map(([name, label, min, max, step]) => (
                  <label key={name}>
                    <span>{label}</span>
                    <input type="range" min={min} max={max} step={step} value={features[name]}
                      onChange={(e) => updateFeature(name, e.target.value)} />
                    <output>{features[name]}</output>
                  </label>
                ))}
              </div>
              <div className="knobs">
                {selects.map(([name, label, options]) => (
                  <label key={name}>
                    {label}
                    <select value={features[name]} onChange={(e) => updateFeature(name, e.target.value)}>
                      {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
                    </select>
                  </label>
                ))}
                {[["duration_ms", "Duration (ms)"], ["time_signature", "Time signature"], ["track_genre", "Genre"]].map(([name, label]) => (
                  <label key={name}>
                    {label}
                    <input type={name === "track_genre" ? "text" : "number"} required value={features[name]}
                      onChange={(e) => updateFeature(name, e.target.value)} />
                  </label>
                ))}
              </div>
              <button className="go" disabled={loading}>Measure signal</button>
            </form>

            
<div className="meter" aria-live="polite">
  <span>Signal readings</span>

  <div className="model-reading">
    <div>
      <small>RANDOM FOREST</small>
      <strong>
        {prediction ? prediction.random_forest.toFixed(2) : "--"}
      </strong>
    </div>

    <div className="signal-bars">
      {Array.from({ length: 20 }, (_, i) => (
        <i
          key={i}
          className={i < rfLit ? "on" : ""}
        />
      ))}
    </div>
  </div>

  <div className="model-reading">
    <div>
      <small>DEEP LEARNING</small>
      <strong>
        {prediction?.deep_learning != null
          ? prediction.deep_learning.toFixed(2)
          : "--"}
      </strong>
    </div>

    <div className="signal-bars">
      {Array.from({ length: 20 }, (_, i) => (
        <i
          key={i}
          className={i < dlLit ? "on" : ""}
        />
      ))}
    </div>
  </div>

  {prediction && (
    <p className="comparison-note">
      {prediction.deep_learning != null
        ? `Difference between models: ${prediction.difference.toFixed(2)} points`
        : "Deep Learning comparison will be available when the cloud model is connected."}
    </p>
  )}

  <small>
    Predicted popularity out of 100. These are model estimates,
    not Spotify's official popularity score.
  </small>
</div>
          </section>
        ) : (
          <p className="silence">{tracks.length ? "Pick a station." : "Nothing on air yet."}</p>
        )}
      </div>
    </main>
  );
}

export default App;
