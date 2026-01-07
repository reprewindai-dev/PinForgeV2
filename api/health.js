import { cors, json, requireAppKey } from "./_util.js";

export default async function handler(req, res) {
  if (cors(req, res)) return;

  // Health should be callable without auth so the user can verify URL wiring.
  json(res, 200, {
    ok: true,
    service: "pinforge-api",
    hasOpenAIKey: Boolean(process.env.OPENAI_API_KEY),
    hasAppKey: Boolean(process.env.APP_KEY),
    model: process.env.OPENAI_MODEL || "gpt-4.1-mini"
  });
}
