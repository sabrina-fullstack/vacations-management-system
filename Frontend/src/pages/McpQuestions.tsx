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
    <div style={{ padding: "12px", maxWidth: "700px" }}>
      <h1>Ask the database</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Ask any question about the vacations"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          style={{ width: "420px" }}
        />{" "}
        <button type="submit" disabled={loading}>
          {loading ? "Thinking..." : "Ask"}
        </button>
      </form>

      <p>
        Examples:{" "}
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            disabled={loading}
            onClick={() => {
              setQuestion(ex);
              ask(ex);
            }}
            style={{ marginRight: "6px", marginBottom: "6px" }}
          >
            {ex}
          </button>
        ))}
      </p>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {answer && (
        <div
          style={{
            marginTop: "16px",
            padding: "12px",
            border: "1px solid #ccc",
            borderRadius: "8px",
            whiteSpace: "pre-wrap",
          }}
        >
          {answer}
          {toolsUsed.length > 0 && (
            <p style={{ color: "#666", fontSize: "13px" }}>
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
