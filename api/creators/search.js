import { send, fail, GraphError } from "../../lib/graph.js";
import { getSession, activePage } from "../../lib/session.js";
import { searchCreators, searchParams, businessDiscovery, isTestCreator, ADVANCED, isNotFound } from "../../lib/discovery.js";

const PENDING = "Real creator search unlocks once Meta approves Advanced Access for creator discovery in App Review. Until then, look up any creator by handle, for example @rheamakes.";

export default async function handler(req, res) {
  const s = getSession(req), page = activePage(s);
  if (!page) return send(res, 401, { error: "not_connected", message: "Connect Instagram to search live creators." });
  const q = req.query || {};
  try {
    const p = searchParams(q);
    // "@handle": always real data through Business Discovery
    if (p.username) {
      try {
        const c = await businessDiscovery(page, p.username, s.ut);
        return send(res, 200, { source: "business_discovery", data: c ? [c] : [], after: null, hasMore: false, sent: p });
      } catch (e) {
        // Unknown or personal account: an empty result, not an error
        if (isNotFound(e)) return send(res, 200, { source: "business_discovery", data: [], after: null, hasMore: false, sent: p, message: "No Business or Creator account with that handle." });
        if (!ADVANCED) throw e;
      }
    }
    if (!ADVANCED) return send(res, 200, { source: "pending_review", pending: true, message: PENDING, data: [], after: null, hasMore: false, sent: p });
    const out = await searchCreators(page, q);
    out.data = out.data.filter((c) => !isTestCreator(c));
    res.setHeader("Cache-Control", "private, max-age=600");
    send(res, 200, { source: "creator_marketplace", ...out });
  } catch (e) {
    if (e instanceof GraphError && p_isMissingPerm(e)) return send(res, 403, { error: "reconnect", message: "Meta refused the lookup: " + (e.message || "missing permission") + ". Reconnect Instagram and allow every permission." });
    fail(res, e);
  }
}

function p_isMissingPerm(e) { return e.code === 10 || e.code === 200 || /permission/i.test(e.message || ""); }
