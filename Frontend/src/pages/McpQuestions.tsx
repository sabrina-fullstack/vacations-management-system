import { useState, type FormEvent } from "react";
import axios from "axios";
import api from "../services/api";

type ToolCall = { name: string; args: unknown };

const EXAMPLES = [
  "How many active vacations are there?",
  "What is the average price of all vacations?",
  "Which upcoming vacations are in European countries?",
  "Which vacations have the most likes?",
];

function McpQuestions() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [toolsUsed, setToolsUsed] = useState<ToolCall[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const ask = async (q: string) => {
    setError("");
    setAnswer("");
    setToolsUsed([]);

    if (!q.trim()) {
      setError("Please enter a question");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/mcp/ask", { question: q });
      setAnswer(res.data.answer);
      setToolsUsed(res.data.toolsUsed ?? []);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Could not get an answer");
      } else {
        setError("Could not get an answer");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(question);
  };

  return (
    <div className="page-wrap">
      <div
        className="page-banner"
        style={{
          backgroundImage:
            'linear-gradient(rgba(15,23,42,0.30), rgba(15,23,42,0.55)), url("/covers/database.jpg")',
        }}
      >
        <h1>Ask the database</h1>
        <p>Ask any question about the vacations in plain English.</p>
      </div>

      <div className="page-card">
        <form className="ask-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Ask any question about the vacations"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <button type="submit" disabled={loading}>
            {loading ? "Thinking..." : "Ask"}
          </button>
        </form>

        <div className="chips">
          <span className="chips-label">Examples:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              className="chip"
              disabled={loading}
              onClick={() => {
                setQuestion(ex);
                ask(ex);
              }}
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {loading && (
        <div className="loading-box">
          <span className="spinner" /> Searching the database...
        </div>
      )}

      {answer && (
        <div className="page-card answer-card">
          <h2 className="answer-title">Answer</h2>
          <div className="answer-text">{answer}</div>
          {toolsUsed.length > 0 && (
            <p className="tools-used">
              MCP tools used:{" "}
              {toolsUsed
                .map((t) => `${t.name}(${JSON.stringify(t.args)})`)
                .join(", ")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default McpQuestions;
