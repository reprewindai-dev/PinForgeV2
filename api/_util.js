export function json(res, status, body, extraHeaders = {}) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders
  };
  res.statusCode = status;
  for (const [k,v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(body));
}

export function cors(req, res) {
  // Adjust if you want to restrict origins later.
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,x-app-key,Authorization");
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return true;
  }
  return false;
}

export function requireAppKey(req) {
  const expected = process.env.APP_KEY;
  if (!expected) return { ok: false, status: 500, error: "APP_KEY is not set on the server" };

  const provided = req.headers["x-app-key"] || req.headers["X-App-Key"];
  if (!provided) return { ok: false, status: 401, error: "Missing x-app-key header" };
  if (provided !== expected) return { ok: false, status: 401, error: "Invalid API Access Key" };
  return { ok: true };
}

export async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf-8");
  if (!raw) return {};
  try { return JSON.parse(raw); }
  catch { throw new Error("Invalid JSON body"); }
}
