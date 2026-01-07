import JSZip from "jszip";
import { cors, json, requireAppKey, readJsonBody } from "./_util.js";

const ALLOWED_BRANDS = new Set(["ShortFormFactory", "PluggedFinds"]);

function buildPrompt({ brand, format, topic }) {
  const count = format === 9 ? 9 : 5;
  return [
    `You are generating text for a social media carousel.`,
    `Brand: ${brand}`,
    `Slides: ${count}`,
    `Topic: ${topic}`,
    ``,
    `Return ONLY valid JSON with this schema:`,
    `{`,
    `  "slides": [ { "headline": "string", "body": "string" } ... ],`,
    `  "pinCopy": { "title": "string", "description": "string" },`,
    `  "boards": ["string", ...],`,
    `  "keywords": ["string", ...]`,
    `}`,
    ``,
    `Rules:`,
    `- slides length must equal ${count}`,
    `- headlines <= 8 words`,
    `- bodies <= 22 words`,
    `- No hashtags.`,
  ].join("\n");
}

async function callOpenAI(prompt) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not set on the server");

  const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";

  const resp = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      input: prompt,
      temperature: 0.6,
      max_output_tokens: 1200
    })
  });

  if (!resp.ok) {
    const txt = await resp.text();
    throw new Error(`OpenAI error ${resp.status}: ${txt}`);
  }

  const data = await resp.json();

  // responses API returns output text in different places; handle common shapes
  let text = "";
  if (typeof data.output_text === "string") text = data.output_text;
  if (!text && Array.isArray(data.output)) {
    for (const item of data.output) {
      if (item?.type === "message" && Array.isArray(item.content)) {
        for (const c of item.content) {
          if (c?.type === "output_text" && typeof c.text === "string") text += c.text;
        }
      }
    }
  }

  if (!text) throw new Error("OpenAI returned no output text");
  return text;
}

export default async function handler(req, res) {
  if (cors(req, res)) return;

  if (req.method !== "POST") return json(res, 405, { ok: false, error: "POST only" });

  const auth = requireAppKey(req);
  if (!auth.ok) return json(res, auth.status, { ok: false, error: auth.error });

  let body;
  try {
    body = await readJsonBody(req);
  } catch (e) {
    return json(res, 400, { ok: false, error: e.message });
  }

  const brand = String(body.brand || "");
  const format = Number(body.format || body.slides || 5);
  const topic = String(body.topic || "").trim();

  if (!ALLOWED_BRANDS.has(brand)) return json(res, 400, { ok: false, error: "Invalid brand" });
  if (![5,9].includes(format)) return json(res, 400, { ok: false, error: "Invalid format; use 5 or 9" });
  if (!topic) return json(res, 400, { ok: false, error: "Missing topic" });

  try {
    const prompt = buildPrompt({ brand, format, topic });
    const raw = await callOpenAI(prompt);

    let plan;
    try {
      plan = JSON.parse(raw);
    } catch {
      // Attempt to extract JSON if the model wrapped it
      const m = raw.match(/\{[\s\S]*\}/);
      if (!m) throw new Error("Model did not return JSON");
      plan = JSON.parse(m[0]);
    }

    // Minimal validation
    if (!Array.isArray(plan.slides) || plan.slides.length !== format) {
      throw new Error("Invalid slides array from model");
    }

    const zip = new JSZip();
    zip.file("slides.json", JSON.stringify({ brand, format, topic, slides: plan.slides }, null, 2));
    zip.file("pin_copy.txt", `TITLE:\n${plan?.pinCopy?.title || ""}\n\nDESCRIPTION:\n${plan?.pinCopy?.description || ""}\n`);
    zip.file("boards.txt", (Array.isArray(plan.boards) ? plan.boards : []).join("\n") + "\n");
    zip.file("keywords.json", JSON.stringify({ brand, keywords: Array.isArray(plan.keywords) ? plan.keywords : [] }, null, 2));

    const zipBuf = await zip.generateAsync({ type: "nodebuffer" });

    res.statusCode = 200;
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename="pinforge_${brand}_${format}slides.zip"`);
    res.setHeader("Cache-Control", "no-store");
    res.end(zipBuf);
  } catch (e) {
    return json(res, 500, { ok: false, error: e.message });
  }
}
