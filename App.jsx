import { useState } from "react";

export default function App() {
  const [brand, setBrand] = useState("ShortFormFactory");
  const [format, setFormat] = useState(5);
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  async function handleGenerate() {
    setError(null);
    setResult(null);

    if (!topic.trim()) {
      setError("Please enter a topic");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // 🔑 THIS IS THE FIX
          "x-app-key": import.meta.env.VITE_APP_KEY,
        },
        body: JSON.stringify({
          brand,
          slides: format,
          topic,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Request failed");
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 24, fontFamily: "system-ui" }}>
      <h1>PinForge V2</h1>

      <label>
        Brand
        <select value={brand} onChange={(e) => setBrand(e.target.value)}>
          <option value="ShortFormFactory">ShortFormFactory</option>
          <option value="RepRewindAI">RepRewindAI</option>
        </select>
      </label>

      <br /><br />

      <label>
        Slides
        <select value={format} onChange={(e) => setFormat(Number(e.target.value))}>
          <option value={5}>5 Slides</option>
          <option value={9}>9 Slides</option>
        </select>
      </label>

      <br /><br />

      <label>
        Topic
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="How short-form video turns viewers into buyers"
        />
      </label>

      <br /><br />

      <button onClick={handleGenerate} disabled={loading}>
        {loading ? "Generating..." : "Generate"}
      </button>

      {error && (
        <p style={{ color: "red", marginTop: 16 }}>{error}</p>
      )}

      {result && (
        <pre style={{ marginTop: 16 }}>
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </div>
  );
}
