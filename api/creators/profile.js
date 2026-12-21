import { send, fail } from "../../lib/graph.js";
import { getSession, activePage } from "../../lib/session.js";
import { getCreator } from "../../lib/discovery.js";

export default async function handler(req, res) {
  const page = activePage(getSession(req));
  if (!page) return send(res, 401, { error: "not_connected", message: "Connect Instagram to see live creator data." });
  const username = String(req.query.username || "").replace(/^@/, "");
  if (!/^[\w.]{1,30}$/.test(username)) return send(res, 400, { error: "invalid_username", message: "That doesn't look like an Instagram username." });
  try {
    const c = await getCreator(page, username);
    if (!c) return send(res, 404, { error: "username_not_found", message: "We couldn't find that Instagram username." });
    res.setHeader("Cache-Control", "private, max-age=1800");
    send(res, 200, c);
  } catch (e) { fail(res, e); }
}
