// Step 5: code -> short token -> long-lived token -> Pages with their Instagram accounts.
import { graph, origin } from "../../lib/graph.js";
import { readCookies, cookie, seal } from "../../lib/session.js";

function back(res, base, qs, extraCookies = []) {
  res.statusCode = 302;
  res.setHeader("Set-Cookie", [cookie("tist_state", "", 0), ...extraCookies]);
  res.setHeader("Location", `${base}/?${qs}`);
  res.end();
}

export default async function handler(req, res) {
  const base = origin(req);
  const { code, state, error, error_description } = req.query;
  if (error) return back(res, base, "connect=cancelled&reason=" + encodeURIComponent(error_description || error));
  if (!code || !state || readCookies(req).tist_state !== state) return back(res, base, "connect=failed&reason=state");

  try {
    const redirect_uri = base + "/api/auth/callback";
    const client_id = process.env.META_APP_ID, client_secret = process.env.META_APP_SECRET;

    const short = await graph("/oauth/access_token", { client_id, client_secret, redirect_uri, code });
    const long = await graph("/oauth/access_token", {
      grant_type: "fb_exchange_token", client_id, client_secret, fb_exchange_token: short.access_token,
    });

    const acc = await graph("/me/accounts", {
      fields: "id,name,access_token,instagram_business_account{id,username,name,profile_picture_url}",
      limit: 50,
      access_token: long.access_token,
    });

    const pages = (acc.data || [])
      .filter((p) => p.instagram_business_account)
      .slice(0, 6) // keeps the sealed cookie under 4 KB
      .map((p) => ({
        id: p.id,
        name: p.name,
        token: p.access_token, // Page token from a long-lived user token does not expire
        ig: {
          id: p.instagram_business_account.id,
          username: p.instagram_business_account.username,
          name: p.instagram_business_account.name,
          pic: p.instagram_business_account.profile_picture_url,
        },
      }));

    if (!pages.length) return back(res, base, "connect=failed&reason=no_instagram");

    // Which permissions the brand actually granted (the dialog lets them untick some)
    let granted = [];
    try { const pr = await graph("/me/permissions", { access_token: long.access_token }); granted = (pr.data || []).filter((x) => x.status === "granted").map((x) => x.permission); } catch {}
    console.log("connect", JSON.stringify({ pages: pages.length, granted }));
    const value = seal({ pages, sel: 0, ut: long.access_token, granted, exp: Date.now() + 60 * 864e5 });
    res.statusCode = 302;
    res.setHeader("Set-Cookie", [cookie("tist_state", "", 0), cookie("tist_s", value, 60 * 86400)]);
    res.setHeader("Location", `${base}/?connect=ok${pages.length > 1 ? "&pick=1" : ""}`);
    res.end();
  } catch (e) {
    console.error("callback", e.message, e.code);
    return back(res, base, "connect=failed&reason=" + encodeURIComponent(e.message || "token"));
  }
}

