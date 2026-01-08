import { useMemo, useState } from "react";

export default function App() {
  const [brand, setBrand] = useState("ShortFormFactory");
  const [slides, setSlides] = useState(5);
  const [topic, setTopic] = useState("");
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const seed = useMemo(() => Math.floor(Math.random() * 1e9), [images.length]);

  function buildPrompt(i) {
    const brandLine =
      brand === "ShortFormFactory"
        ? "Brand: ShortFormFactory. Audience: US/Canada agencies, coaches, podcasters."
        : "Brand: RepRewindAI. Audience: creators repurposing long videos into shorts.";

    return `
Pinterest carousel slide ${i + 1} of ${slides}.
${brandLine}
Topic: ${topic}

Design:
- Minimal dark, high contrast, modern, clean typography
- Big headline, short subtext, lots of spacing
- 1000x1500 portrait
- No logos, no watermarks, no profanity
- Make it look like a premium social carousel
Text guidance:
- Slide 1 = hook title
- Middle slides = 1 idea each
- Last slide = CTA (e.g., "Want this done for you? DM 'EDIT'")
    `.trim();
  }

  async function handleGenerate(e) {
    e?.preventDefault();
    setErr("");
    setImages([]);

    if (!topic.trim()) {
      setErr("Please enter a topic.");
      return;
    }

    setLoading(true);

    // Build Pollinations URLs (NO API KEY, NO BACKEND)
    const urls = Array.from({ length: slides }).map((_, i) => {
      const prompt = buildPrompt(i);
      return `https://image.pollinations.ai/prompt/${encodeURIComponent(
        prompt
      )}?n=${seed + i}&width=1000&height=1500&seed=${seed + i}`;
    });

    setImages(urls);
    setLoading(false);
  }

  return (
    <div style={{ fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial", padding: 16, maxWidth: 720, margin: "0 auto" }}>
      <h1 style={{ marginBottom: 4 }}>PinForge V2</h1>
      <p style={{ marginTop: 0, opacity: 0.7 }}>Free image generation (no OpenAI key required)</p>

      <form onSubmit={handleGenerate} style={{ display: "grid", gap: 12 }}>
        <label>
          <div style={{ fontWeight: 600, marginBottom: 6 }}>Brand</div>
          <select value={brand} onChange={(e) => setBrand(e.target.value)} style={{ width: "100%", padding: 12 }}>
            <option value="ShortFormFactory">ShortFormFactory</option>
            <option value="RepRewindAI">RepRewindAI</option>
          </select>
        </label>

        <label>
          <div style={{ fontWeight: 600, marginBottom: 6 }}>Slides</div>
          <select value={slides} onChange={(e) => setSlides(Number(e.target.value))} style={{ width: "100%", padding: 12 }}>
            <option value={5}>5 Slides</option>
            <option value={9}>9 Slides</option>
          </select>
        </label>

        <label>
          <div style={{ fontWeight: 600, marginBottom: 6 }}>Topic</div>
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., 7 hooks that get clients for short-form editors"
            style={{ width: "100%", padding: 12 }}
          />
        </label>

        <button type="submit" disabled={loading} style={{ padding: 14, fontWeight: 700 }}>
          {loading ? "Generating..." : "Generate"}
        </button>

        {err && <div style={{ color: "crimson", fontWeight: 700 }}>{err}</div>}
      </form>

      {images.length > 0 && (
        <div style={{ marginTop: 18, display: "grid", gap: 14 }}>
          {images.map((url, i) => (
            <div key={url} style={{ border: "1px solid #ddd", borderRadius: 12, overflow: "hidden" }}>
              <div style={{ padding: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ fontWeight: 700 }}>Slide {i + 1}</div>
                <a href={url} download={`slide-${i + 1}.png`} style={{ fontWeight: 700 }}>
                  Download
                </a>
              </div>
              <img src={url} alt={`Slide ${i + 1}`} style={{ width: "100%", display: "block" }} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
