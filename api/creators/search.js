import { send, fail } from "../../lib/graph.js";
import { getSession, activePage } from "../../lib/session.js";
import { searchCreators } from "../../lib/discovery.js";

export default async function handler(req, res) {
  const page = activePage(getSession(req));
  if (!page) return send(res, 401, { error: "not_connected", message: "Connect Instagram to search live creators." });
  try {
    const out = await searchCreators(page, req.query || {});
    res.setHeader("Cache-Control", "private, max-age=600"); // Step 10: cache repeat searches for 10 minutes
    send(res, 200, out);
  } catch (e) { fail(res, e); }
}
