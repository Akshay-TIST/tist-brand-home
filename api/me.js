// Who is connected. Never returns tokens.
import { send } from "../lib/graph.js";
import { getSession, setSession, clearSession, activePage } from "../lib/session.js";

export default function handler(req, res) {
  const configured = !!(process.env.META_APP_ID && process.env.META_APP_SECRET && process.env.SESSION_SECRET);
  let s;
  try { s = getSession(req); } catch { s = null; }

  if (req.method === "POST") {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
    if (body.action === "logout") { clearSession(res); return send(res, 200, { connected: false, configured }); }
    if (body.action === "select" && s && Number.isInteger(body.index) && s.pages[body.index]) {
      s.sel = body.index; setSession(res, s);
    }
  }

  const p = activePage(s);
  send(res, 200, {
    configured,
    connected: !!p,
    page: p ? { name: p.name, ig: p.ig } : null,
    pages: s ? s.pages.map((x, i) => ({ index: i, name: x.name, ig: x.ig })) : [],
    selected: s ? s.sel || 0 : 0,
    granted: s ? s.granted || null : null,
  });
}
