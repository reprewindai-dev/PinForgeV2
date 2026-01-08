import React, { useState } from 'react';

/**
 * A simple form for generating carousels from the PinForge V2 API.
 * Users choose a brand and format, enter a topic and then click
 * "Generate".  The component calls the API and displays either an
 * error or the resulting slides.
 */
export default function App() {
  const [brand, setBrand] = useState('ShortFormFactory');
  const [format, setFormat] = useState(5);
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [slides, setSlides] = useState([]);

  // Read the API URL from the environment or default to the same
  // origin.  When deployed on Vercel the API URL should be set via
  // Vercel environment variables (e.g. VITE_API_URL).
  const apiUrl = import.meta.env.VITE_API_URL || '';

  async function handleGenerate(e) {
    e.preventDefault();
    setError('');
    setSlides([]);

    if (!topic.trim()) {
      setError('Please enter a topic.');
      return;
    }
    setLoading(true);

    try {
      const response = await fetch(`${apiUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          brand,
          format,
          topic,
        }),
      });
      const json = await response.json();
      if (!json.success) {
        setError(json.error || 'Unexpected error');
      } else {
        setSlides(json.slides || []);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold text-center">PinForge V2</h1>
      <form onSubmit={handleGenerate} className="space-y-4 bg-white p-6 rounded shadow">
        <div>
          <label className="block text-sm font-medium text-gray-700">Brand</label>
          <select
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
          >
            <option value="ShortFormFactory">ShortFormFactory</option>
            <option value="PluggedFinds">PluggedFinds</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Format</label>
          <select
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            value={format}
            onChange={(e) => setFormat(parseInt(e.target.value, 10))}
          >
            <option value={5}>5 slides</option>
            <option value={9}>9 slides</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Topic</label>
          <input
            type="text"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            placeholder="e.g. Social Media Growth, AI Tools, Productivity"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
        </div>
        <button
          type="submit"
          className="w-full py-2 px-4 inline-flex justify-center rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
          disabled={loading}
        >
          {loading ? 'Generating…' : 'Generate'}
        </button>
        {error && <p className="text-red-600 text-sm text-center">{error}</p>}
      </form>
      {slides.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {slides.map((slide, idx) => (
            <div key={idx} className="border rounded overflow-hidden shadow-sm">
              {slide.image && (
                <img src={slide.image} alt={slide.title || `Slide ${idx + 1}`} className="w-full h-48 object-cover" />
              )}
              <div className="p-4 space-y-2">
                <h2 className="font-semibold">{slide.title || `Slide ${idx + 1}`}</h2>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{slide.body}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}