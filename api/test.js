import { cors, json, requireAppKey } from "./_util.js";

export default async function handler(req, res) {
  if (cors(req, res)) return;

  const auth = requireAppKey(req);
  if (!auth.ok) return json(res, auth.status, { ok: false, error: auth.error });

  json(res, 200, { ok: true, message: "Auth OK. API reachable." });
}
