// Step 4: send the brand to Facebook Login with the five permissions.
import crypto from "node:crypto";
import { SCOPES, VERSION, origin, send } from "../../lib/graph.js";
import { cookie } from "../../lib/session.js";

export default function handler(req, res) {
  const appId = process.env.META_APP_ID;
  if (!appId) return send(res, 500, { error: "not_configured", message: "META_APP_ID is not set in Vercel." });
  const state = crypto.randomBytes(16).toString("hex");
  const url = new URL(`https://www.facebook.com/${VERSION}/dialog/oauth`);
  url.searchParams.set("client_id", appId);
  url.searchParams.set("redirect_uri", origin(req) + "/api/auth/callback");
  url.searchParams.set("state", state);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", SCOPES.join(","));
  if (process.env.META_CONFIG_ID) url.searchParams.set("config_id", process.env.META_CONFIG_ID);
  res.setHeader("Set-Cookie", cookie("tist_state", state, 600));
  res.statusCode = 302;
  res.setHeader("Location", url.toString());
  res.end();
}
