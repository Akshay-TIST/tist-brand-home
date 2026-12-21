import { send, fail } from "../../lib/graph.js";
import { getSession, activePage } from "../../lib/session.js";
import { getCreator, businessDiscovery, ownAudience, isTestCreator, ADVANCED, isNotFound } from "../../lib/discovery.js";

export default async function handler(req, res) {
  const s = getSession(req), page = activePage(s);
  if (!page) return send(res, 401, { error: "not_connected", message: "Connect Instagram to see live creator data." });
  const username = String(req.query.username || "").replace(/^@/, "");
  if (!/^[\w.]{1,30}$/.test(username)) return send(res, 400, { error: "invalid_username", message: "That doesn't look like an Instagram username." });
  try {
    let c = null;
    if (ADVANCED) {
      try { c = await getCreator(page, username); } catch (e) { if (![10, 100, 210].includes(e.code)) throw e; }
      if (c && isTestCreator(c)) c = null;
    }
    // Real public data for any professional account; fills in when the marketplace can't
    if (!c) c = await businessDiscovery(page, username, s.ut);
    if (!c) return send(res, 404, { error: "username_not_found", message: "We couldn't find that Instagram username." });
    // Your own account: Meta shares its real follower demographics
    if (username.toLowerCase() === String(page.ig.username).toLowerCase()) {
      const a = await ownAudience(page, s.ut);
      if (a.cities || a.ages || a.genders) { c.audience = a; c.ownAudience = true; }
    }
    res.setHeader("Cache-Control", "private, max-age=1800");
    send(res, 200, c);
  } catch (e) {
    if (isNotFound(e)) return send(res, 404, { error: "username_not_found", message: "We couldn't find @" + username + ". It may be a personal account; only Business and Creator accounts can be looked up." });
    fail(res, e);
  }
}
