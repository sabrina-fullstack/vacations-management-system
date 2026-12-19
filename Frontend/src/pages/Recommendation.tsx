import { useState, type FormEvent } from "react";
import axios from "axios";
import api from "../services/api";

const SUGGESTIONS = ["Rome", "Tokyo", "Bali", "Paris", "Marrakech"];

function Recommendation() {
  const [destination, setDestination] = useState("");
  const [result, setResult] = useState("");
  const [resultFor, setResultFor] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const getRecommendation = async (dest: string) => {
    setError("");
    setResult("");

    if (!dest.trim()) {
      setError("Please enter a destination");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/ai/recommendation", { destination: dest });
      setResult(res.data.recommendation);
      setResultFor(dest.trim());
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || "Could not get a recommendation",
        );
      } else {
        setError("Could not get a recommendation");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    getRecommendation(destination);
  };

  return (
    <div className="page-wrap">
      <div
        className="page-banner"
        style={{
          backgroundImage:
            'linear-gradient(rgba(15,23,42,0.30), rgba(15,23,42,0.55)), url("/covers/ai.jpg")',
        }}
      >
        <h1>AI Trip Recommendation</h1>
        <p>Tell us where you want to go and let AI plan your perfect trip.</p>
      </div>

      <div className="page-card">
        <form className="ask-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Where do you want to go? (e.g. Rome)"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
          <button type="submit" disabled={loading}>
            {loading ? "Thinking..." : "Get recommendation"}
          </button>
        </form>

        <div className="chips">
          <span className="chips-label">Try:</span>
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              className="chip"
              disabled={loading}
              onClick={() => {
                setDestination(s);
                getRecommendation(s);
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {loading && (
        <div className="loading-box">
          <span className="spinner" /> AI is preparing your recommendation...
        </div>
      )}

      {result && (
        <div className="page-card answer-card">
          <h2 className="answer-title">Your trip to {resultFor}</h2>
          <div className="answer-text">{result}</div>
        </div>
      )}
    </div>
  );
}

export default Recommendation;
