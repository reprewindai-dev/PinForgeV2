import React, { useEffect, useMemo, useState } from 'react'

const BRAND_OPTIONS = [
  { value: 'ShortFormFactory', label: 'ShortFormFactory' },
  { value: 'PluggedFinds', label: 'PluggedFinds' },
]

const FORMAT_OPTIONS = [
  { value: 5, label: '5 slides' },
  { value: 9, label: '9 slides' },
]

function getDefaultApiUrl() {
  // If frontend + backend are deployed on the same Vercel project/domain,
  // the API lives on the same origin.
  if (typeof window !== 'undefined') return window.location.origin
  return ''
}

export default function App() {
  const [apiUrl, setApiUrl] = useState('')
  const [appKey, setAppKey] = useState('')

  const [brand, setBrand] = useState('ShortFormFactory')
  const [format, setFormat] = useState(5)
  const [topic, setTopic] = useState('')

  const [status, setStatus] = useState({ state: 'idle', message: '' })
  const [zipBlobUrl, setZipBlobUrl] = useState('')
  const [zipFilename, setZipFilename] = useState('pinforge_carousel.zip')

  // Load saved settings
  useEffect(() => {
    const savedApiUrl = localStorage.getItem('PINFORGE_API_URL') || ''
    const savedAppKey = localStorage.getItem('PINFORGE_APP_KEY') || ''
    setApiUrl(savedApiUrl || getDefaultApiUrl())
    setAppKey(savedAppKey)
  }, [])

  // Persist settings
  useEffect(() => {
    if (apiUrl) localStorage.setItem('PINFORGE_API_URL', apiUrl)
  }, [apiUrl])
  useEffect(() => {
    if (appKey) localStorage.setItem('PINFORGE_APP_KEY', appKey)
  }, [appKey])

  const canGenerate = useMemo(() => {
    return Boolean(apiUrl?.trim()) && Boolean(appKey?.trim()) && Boolean(topic?.trim())
  }, [apiUrl, appKey, topic])

  const healthUrl = useMemo(() => {
    if (!apiUrl) return ''
    return `${apiUrl.replace(/\/$/, '')}/api/health`
  }, [apiUrl])

  const generateUrl = useMemo(() => {
    if (!apiUrl) return ''
    return `${apiUrl.replace(/\/$/, '')}/api/generate`
  }, [apiUrl])

  async function handleTestConnection() {
    if (!healthUrl) return
    setStatus({ state: 'loading', message: 'Testing connection…' })
    try {
      const res = await fetch(healthUrl, { method: 'GET', cache: 'no-store' })
      const text = await res.text()
      if (!res.ok) {
        setStatus({ state: 'error', message: `Health check failed: HTTP ${res.status} ${text}` })
        return
      }
      // Health endpoint returns JSON; be tolerant if it returns text.
      setStatus({ state: 'ok', message: 'Connected ✅' })
    } catch (err) {
      setStatus({ state: 'error', message: `Connection error: ${String(err?.message || err)}` })
    }
  }

  async function handleGenerate() {
    setZipBlobUrl('')
    setStatus({ state: 'loading', message: 'Generating… (this can take ~10–30s)' })

    try {
      const res = await fetch(generateUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-APP-KEY': appKey.trim(),
        },
        body: JSON.stringify({ brand, format, topic: topic.trim() }),
      })

      if (!res.ok) {
        const text = await res.text().catch(() => '')
        setStatus({ state: 'error', message: `Generate failed: HTTP ${res.status} ${text}` })
        return
      }

      const contentType = res.headers.get('content-type') || ''
      if (!contentType.includes('application/zip')) {
        const text = await res.text().catch(() => '')
        setStatus({ state: 'error', message: `Unexpected response (expected ZIP). Got: ${contentType}. Body: ${text}` })
        return
      }

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      setZipBlobUrl(url)
      setZipFilename(`pinforge_${brand}_${format}slides_${Date.now()}.zip`)
      setStatus({ state: 'ok', message: 'Done ✅ (download ZIP below)' })
    } catch (err) {
      setStatus({ state: 'error', message: `Generate error: ${String(err?.message || err)}` })
    }
  }

  return (
    <div style={{ maxWidth: 880, margin: '0 auto', padding: 20, fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Arial' }}>
      <h1 style={{ marginBottom: 6 }}>PinForge V2</h1>
      <div style={{ marginBottom: 16, opacity: 0.8 }}>Frontend (Vite) → Vercel API (server) → ZIP export</div>

      <div style={{ border: '1px solid #e5e7eb', borderRadius: 12, padding: 14, marginBottom: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 10 }}>Settings (required)</div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <label style={{ display: 'block' }}>
            <div style={{ fontSize: 12, marginBottom: 6 }}>API URL</div>
            <input
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              placeholder="https://your-project.vercel.app"
              style={{ width: '100%', padding: 10, borderRadius: 10, border: '1px solid #d1d5db' }}
            />
            <div style={{ fontSize: 12, opacity: 0.7, marginTop: 6 }}>
              Tip: if frontend + backend are in the same Vercel project, keep this as the current site URL.
            </div>
          </label>

          <label style={{ display: 'block' }}>
            <div style={{ fontSize: 12, marginBottom: 6 }}>API Access Key (APP_KEY)</div>
            <input
              value={appKey}
              onChange={(e) => setAppKey(e.target.value)}
              placeholder="Sk8ter32"
              type="password"
              style={{ width: '100%', padding: 10, borderRadius: 10, border: '1px solid #d1d5db' }}
            />
            <div style={{ fontSize: 12, opacity: 0.7, marginTop: 6 }}>
              This is the value you set in Vercel env vars as APP_KEY.
            </div>
          </label>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 12, alignItems: 'center' }}>
          <button onClick={handleTestConnection} style={{ padding: '10px 14px', borderRadius: 10, border: '1px solid #111827', background: '#111827', color: '#fff', cursor: 'pointer' }}>
            Test Connection
          </button>
          <div style={{ fontSize: 13, opacity: status.state === 'error' ? 1 : 0.8, color: status.state === 'error' ? '#b91c1c' : '#111827' }}>
            {status.message}
          </div>
        </div>
      </div>

      <div style={{ border: '1px solid #e5e7eb', borderRadius: 12, padding: 14 }}>
        <div style={{ fontWeight: 700, marginBottom: 10 }}>Generate</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr', gap: 12, marginBottom: 12 }}>
          <label>
            <div style={{ fontSize: 12, marginBottom: 6 }}>Brand</div>
            <select value={brand} onChange={(e) => setBrand(e.target.value)} style={{ width: '100%', padding: 10, borderRadius: 10, border: '1px solid #d1d5db' }}>
              {BRAND_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </label>
          <label>
            <div style={{ fontSize: 12, marginBottom: 6 }}>Format</div>
            <select value={format} onChange={(e) => setFormat(Number(e.target.value))} style={{ width: '100%', padding: 10, borderRadius: 10, border: '1px solid #d1d5db' }}>
              {FORMAT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </label>
          <label>
            <div style={{ fontSize: 12, marginBottom: 6 }}>Topic</div>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., 7 editing mistakes killing your short-form retention"
              style={{ width: '100%', padding: 10, borderRadius: 10, border: '1px solid #d1d5db' }}
            />
          </label>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button
            onClick={handleGenerate}
            disabled={!canGenerate}
            style={{
              padding: '10px 14px',
              borderRadius: 10,
              border: '1px solid #111827',
              background: canGenerate ? '#111827' : '#9ca3af',
              color: '#fff',
              cursor: canGenerate ? 'pointer' : 'not-allowed',
            }}
          >
            Generate ZIP
          </button>

          {zipBlobUrl ? (
            <a
              href={zipBlobUrl}
              download={zipFilename}
              style={{ padding: '10px 14px', borderRadius: 10, border: '1px solid #111827', textDecoration: 'none', color: '#111827' }}
            >
              Download ZIP
            </a>
          ) : null}
        </div>

        <div style={{ fontSize: 12, opacity: 0.7, marginTop: 10 }}>
          Notes: generation requires an OPENAI_API_KEY set on the server in Vercel env vars. The browser never sees your OpenAI key.
        </div>
      </div>
    </div>
  )
}
