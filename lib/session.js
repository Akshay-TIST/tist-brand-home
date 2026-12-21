// Encrypted, HttpOnly cookie session. No database: each brand's browser holds
// its own sealed Page token, which only this server can open.
import crypto from "node:crypto";

const COOKIE = "tist_s";
const MAX_AGE = 60 * 60 * 24 * 60; // 60 days

function key() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set (32+ characters)");
  return crypto.createHash("sha256").update(s).digest();
}

export function seal(obj) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([c.update(JSON.stringify(obj), "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString("base64url");
}

export function unseal(str) {
  try {
    const buf = Buffer.from(str, "base64url");
    const d = crypto.createDecipheriv("aes-256-gcm", key(), buf.subarray(0, 12));
    d.setAuthTag(buf.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(buf.subarray(28)), d.final()]).toString("utf8"));
  } catch {
    return null;
  }
}

export function readCookies(req) {
  const out = {};
  (req.headers.cookie || "").split(";").forEach((p) => {
    const i = p.indexOf("=");
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}

export function cookie(name, value, maxAge) {
  return `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export function getSession(req) {
  const raw = readCookies(req)[COOKIE];
  const s = raw && unseal(raw);
  if (!s || !s.exp || s.exp < Date.now()) return null;
  return s;
}

export function setSession(res, s) {
  s.exp = Date.now() + MAX_AGE * 1000;
  res.setHeader("Set-Cookie", cookie(COOKIE, seal(s), MAX_AGE));
}

export function clearSession(res) {
  res.setHeader("Set-Cookie", cookie(COOKIE, "", 0));
}

// The Page the brand picked (with its Instagram account)
export function activePage(s) {
  if (!s || !s.pages || !s.pages.length) return null;
  return s.pages[s.sel || 0] || s.pages[0];
}
