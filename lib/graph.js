// Thin wrapper over Meta's Graph API.
export const VERSION = process.env.GRAPH_VERSION || "v25.0";
export const GRAPH = (process.env.GRAPH_BASE || "https://graph.facebook.com") + "/" + VERSION;

export const SCOPES = [
  "instagram_creator_marketplace_discovery",
  "instagram_basic",
  "pages_show_list",
  "pages_manage_metadata",
  "business_management",
  // Business Discovery (real public data for any professional account)
  "pages_read_engagement",
  "instagram_manage_insights",
  "ads_read", // needed when the Page role comes through Business Manager
];

export class GraphError extends Error {
  constructor(e, status) {
    super(e?.message || "Graph API error");
    this.code = e?.code;
    this.subcode = e?.error_subcode;
    this.status = status;
    this.type = e?.type;
    this.fbtrace = e?.fbtrace_id;
  }
}

export async function graph(path, params = {}) {
  const url = new URL(path.startsWith("http") ? path : GRAPH + path);
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    url.searchParams.set(k, Array.isArray(v) ? JSON.stringify(v) : String(v));
  }
  const r = await fetch(url, { headers: { Accept: "application/json" } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) {
    const e = j.error || {};
    console.warn("graph_error", JSON.stringify({ path: url.pathname, fields: (url.searchParams.get("fields") || "").slice(0, 80), code: e.code, subcode: e.error_subcode, type: e.type, message: e.message, trace: e.fbtrace_id }));
    throw new GraphError(j.error, r.status);
  }
  return j;
}

// Plain-language messages for the errors Meta's docs list
export function explain(e) {
  if (e.code === 10) return { status: 403, error: "not_eligible", message: "Creator search isn't available for this Instagram account yet. The brand must be eligible for Instagram's creator marketplace, and the app needs the discovery permission." };
  if (e.code === 210 && e.subcode === 1349253) return { status: 404, error: "creator_unavailable", message: "This creator can't be shown right now." };
  if (e.code === 210 && e.subcode === 3961033) return { status: 404, error: "username_not_found", message: "We couldn't find that Instagram username." };
  if (e.code === 190) return { status: 401, error: "token_expired", message: "Your Instagram connection has expired. Please reconnect." };
  if (e.code === 4 || e.code === 17 || e.code === 32 || e.code === 613) return { status: 429, error: "rate_limited", message: "Too many requests to Meta. Try again in a few minutes." };
  if (e.code === 100) return { status: 400, error: "invalid_parameter", message: e.message };
  return { status: 502, error: "graph_error", message: e.message };
}

export function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

export function fail(res, e) {
  if (e instanceof GraphError) {
    const x = explain(e);
    return send(res, x.status, { error: x.error, message: x.message, code: e.code, subcode: e.subcode });
  }
  console.error(e);
  return send(res, 500, { error: "server_error", message: e.message || "Something went wrong" });
}

export function origin(req) {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const proto = req.headers["x-forwarded-proto"] || "https";
  return `${proto}://${host}`;
}
