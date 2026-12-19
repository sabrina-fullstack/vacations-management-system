import { useState, type FormEvent } from "react";
import axios from "axios";
import api from "../services/api";

function Recommendation() {
  const [destination, setDestination] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setResult("");

    if (!destination.trim()) {
      setError("Please enter a destination");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/ai/recommendation", { destination });
      setResult(res.data.recommendation);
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

  return (
    <div style={{ padding: "12px", maxWidth: "700px" }}>
      <h1>AI Trip Recommendation</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Where do you want to go? (e.g. Rome)"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          style={{ width: "320px" }}
        />{" "}
        <button type="submit" disabled={loading}>
          {loading ? "Thinking..." : "Get recommendation"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {result && (
        <div
          style={{
            marginTop: "16px",
            padding: "12px",
            border: "1px solid #ccc",
            borderRadius: "8px",
            whiteSpace: "pre-wrap",
          }}
        >
          {result}
        </div>
      )}
    </div>
  );
}

export default Recommendation;
