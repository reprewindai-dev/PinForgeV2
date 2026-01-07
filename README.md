# PinForge V2 (API-only)

This repo deploys a simple API on Vercel for the SteerCode PinForge mobile app.

## Required Environment Variables (Vercel)
- OPENAI_API_KEY = your OpenAI API key
- APP_KEY = shared secret used by the mobile app as "API Access Key"
- NODE_ENV = production
- OPENAI_MODEL = gpt-4.1-mini (optional; defaults to gpt-4.1-mini)

## Endpoints
- GET /api/health
- POST /api/test
- POST /api/generate  (returns a .zip file)

### Auth
Send header: `x-app-key: <APP_KEY>`

### Generate body
```json
{
  "brand": "ShortFormFactory" | "PluggedFinds",
  "format": 5 | 9,
  "topic": "string"
}
```
