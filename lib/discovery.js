// Step 6 and 7: the Creator Discovery API, with every input checked against Meta's allowed values.
import { graph } from "./graph.js";

export const FOLLOWER_MIN = [0, 10000, 25000, 50000, 75000, 100000, 250000, 1000000];
export const FOLLOWER_MAX = [10000, 25000, 50000, 75000, 100000, 250000, 1000000];
const AGE = ["18_to_24", "25_to_34", "35_to_44", "45_to_54", "55_to_64", "65_and_above"];
const INTERESTS = ["ANIMALS_AND_PETS", "BOOKS_AND_LITERATURE", "BUSINESS_FINANCE_AND_ECONOMICS", "EDUCATION_AND_LEARNING", "BEAUTY", "FASHION", "FITNESS_AND_WORKOUTS", "FOOD_AND_DRINK", "GAMES_PUZZLES_AND_PLAY", "HISTORY_AND_PHILOSOPHY", "HOLIDAYS_AND_CELEBRATIONS", "HOME_AND_GARDEN", "MUSIC_AND_AUDIO", "PERFORMING_ARTS", "SCIENCE_AND_TECH", "SPORTS", "TV_AND_MOVIES", "TRAVEL_AND_LEISURE_ACTIVITIES", "VEHICLES_AND_TRANSPORTATION", "VISUAL_ARTS_ARCHITECTURE_AND_CRAFTS"];
const RECS = ["most_relevant_for_me", "high_ad_performance", "most_ads_experience", "similar_brands", "similar_audience", "interested_in_collaboration"];
const ENGAGED_MIN = [0, 2000, 10000, 50000, 100000];
const ACTIVITY = ["last_7_days", "last_30_days", "last_90_days"];
const GROWTH = ["top_10_percent", "top_30_percent", "top_50_percent"];

const list = (v) => (v == null || v === "" ? [] : Array.isArray(v) ? v : String(v).split(",")).map((x) => String(x).trim()).filter(Boolean);
const oneOf = (v, allowed) => (allowed.includes(v) ? v : undefined);
const num = (v, allowed) => { const n = Number(v); return allowed.includes(n) ? n : undefined; };
const bool = (v) => (v === "true" || v === true ? "true" : v === "false" || v === false ? "false" : undefined);

export const SEARCH_FIELDS = "id,username,biography,country,gender,age_bucket,profile_picture_url,badges,email,category,onboarded_status,is_account_verified,portfolio_url";

// Turn the app's query string into Meta's parameters. Unknown keys are dropped.
export function searchParams(q) {
  const p = {};
  const countries = list(q.countries).filter((c) => /^[A-Z]{2}$/.test(c)).slice(0, 10);
  if (countries.length) p.creator_countries = countries;
  const states = list(q.states).filter((s) => /^[A-Z0-9-]{2,8}$/.test(s)).slice(0, 10);
  if (states.length && countries.length === 1) p.creator_states = states;
  p.creator_min_followers = num(q.min_followers, FOLLOWER_MIN);
  p.creator_max_followers = num(q.max_followers, FOLLOWER_MAX);
  if (p.creator_min_followers != null && p.creator_max_followers != null && p.creator_min_followers >= p.creator_max_followers) delete p.creator_max_followers;
  const interests = list(q.interests).filter((i) => INTERESTS.includes(i)).slice(0, 5);
  if (interests.length) p.creator_interests = interests;
  p.creator_gender = oneOf(q.gender, ["male", "female"]);
  p.creator_age_bucket = oneOf(q.age, AGE);
  const langs = list(q.languages).filter((l) => /^[a-z]{2}$/.test(l)).slice(0, 10);
  if (langs.length) p.creator_language = langs;
  p.major_audience_gender = oneOf(q.audience_gender, ["male", "female"]);
  p.major_audience_age_bucket = oneOf(q.audience_age, AGE);
  const ac = list(q.audience_countries).filter((c) => /^[A-Z]{2}$/.test(c)).slice(0, 10);
  if (ac.length) p.major_audience_countries = ac;
  p.creator_min_engaged_accounts = num(q.min_engaged, ENGAGED_MIN);
  p.creator_latest_post_activity = oneOf(q.active, ACTIVITY);
  p.creator_follower_growth = oneOf(q.growth, GROWTH);
  p.has_public_contact_email = bool(q.has_email);
  p.verified_account = bool(q.verified);
  p.recommendation_type = oneOf(q.rec, RECS);

  // "@handle" searches look that one account up directly
  const handle = String(q.query || "").trim().match(/^@([\w.]{1,30})$/);
  if (handle) return { username: handle[1] };
  const similar = list(q.similar).map((u) => u.replace(/^@/, "")).filter((u) => /^[\w.]{1,30}$/.test(u)).slice(0, 5);
  const query = String(q.query || "").replace(/[^\p{L}\p{N}@._ -]/gu, " ").trim().slice(0, 100);
  if (similar.length) p.similar_to_creators = similar; // can't be combined with query
  else if (query) p.query = query;
  return p;
}

export async function searchCreators(page, q) {
  const params = searchParams(q);
  const base = { ...params, limit: Math.min(Number(q.limit) || 24, 50), after: q.after, access_token: page.token };
  const path = `/${page.ig.id}/creator_marketplace_creators`;
  let r;
  try {
    r = await graph(path, { ...base, fields: SEARCH_FIELDS + ",insights.metrics(total_followers,reels_interaction_rate)" });
  } catch (e) {
    if (e.code !== 100) throw e;
    r = await graph(path, { ...base, fields: SEARCH_FIELDS }); // some insights only come back on single lookups
  }
  return { sent: params, data: (r.data || []).map(normalize), after: r.paging?.cursors?.after || null, hasMore: !!r.paging?.next };
}

const MEDIA = "recent_media.limit(12){id,product_type,media_type,permalink,thumbnail_url,caption,creation_time,tagged_brand,insights.metrics(views,likes,comments,shares)}";

export async function getCreator(page, username) {
  const path = `/${page.ig.id}/creator_marketplace_creators`;
  const t = page.token;
  const main = await graph(path, {
    username,
    fields: [SEARCH_FIELDS, "has_brand_partnership_experience", "past_brand_partnership_partners",
      "insights.metrics(total_followers,reels_interaction_rate,reels_hook_rate)", MEDIA].join(","),
    access_token: t,
  });
  const row = (main.data || [])[0];
  if (!row) return null;
  const c = normalize(row);

  // Audience breakdowns are separate calls; any that fail are left out rather than failing the profile.
  const audience = async (breakdown) => {
    try {
      const r = await graph(path, {
        username,
        fields: `insights.metrics(creator_engaged_accounts).period(overall).time_range(this_month).breakdown(${breakdown})`,
        access_token: t,
      });
      return breakdownOf(r.data?.[0]?.insights?.data?.[0]);
    } catch { return null; }
  };
  const reach = async () => {
    try {
      const r = await graph(path, { username, fields: "insights.metrics(creator_reach).period(overall).time_range(this_month)", access_token: t });
      return r.data?.[0]?.insights?.data?.[0]?.total_value?.value ?? null;
    } catch { return null; }
  };
  const [cities, ages, genders, monthlyReach] = await Promise.all([audience("top_cities"), audience("age"), audience("gender"), reach()]);
  c.audience = { cities, ages, genders };
  c.reach30 = monthlyReach;
  return c;
}

function metric(ins, name) {
  const m = (ins?.data || []).find((x) => x.name === name);
  return m?.total_value?.value ?? m?.values?.[0]?.value ?? null;
}

function breakdownOf(m) {
  const results = m?.total_value?.breakdowns?.[0]?.results;
  if (!results) return null;
  const rows = results.map((r) => ({ key: (r.dimension_values || []).join(" "), value: r.value }));
  const total = rows.reduce((a, r) => a + (r.value || 0), 0) || 1;
  return rows.map((r) => ({ ...r, pct: Math.round((r.value / total) * 100) })).sort((a, b) => b.value - a.value);
}

export function normalize(r) {
  const media = (r.recent_media?.data || []).map((m) => ({
    id: m.id, type: m.product_type || m.media_type, permalink: m.permalink, thumb: m.thumbnail_url,
    caption: m.caption, at: m.creation_time, brand: m.tagged_brand,
    views: metric(m.insights, "views"), likes: metric(m.insights, "likes"),
    comments: metric(m.insights, "comments"), shares: metric(m.insights, "shares"),
  }));
  const views = media.map((m) => m.views).filter((v) => v > 0).sort((a, b) => a - b);
  return {
    id: r.id, username: r.username, bio: r.biography || "", country: r.country, gender: r.gender, age: r.age_bucket,
    pic: r.profile_picture_url, badges: r.badges || [], email: r.email || null, category: r.category || null,
    onboarded: r.onboarded_status, verified: !!r.is_account_verified, portfolio: r.portfolio_url || null,
    followers: metric(r.insights, "total_followers"),
    interaction: metric(r.insights, "reels_interaction_rate"),
    hook: metric(r.insights, "reels_hook_rate"),
    partners: (r.past_brand_partnership_partners || []).map((b) => (typeof b === "string" ? b : b.name || b.username)).filter(Boolean),
    hasPartnerships: r.has_brand_partnership_experience ?? null,
    media,
    medianViews: views.length ? views[Math.floor(views.length / 2)] : null,
  };
}

// Standard Access returns Meta's test creators; set META_DISCOVERY_ACCESS=advanced once App Review approves.
export const ADVANCED = (process.env.META_DISCOVERY_ACCESS || "standard").toLowerCase() === "advanced";

// Business Discovery: real public data for one Instagram professional account, by username.
// Works for people with a role on the Meta app before App Review.
const BD_MEDIA = "media.limit(24){id,caption,like_count,comments_count,view_count,media_type,media_product_type,permalink,timestamp,thumbnail_url,media_url}";
export async function businessDiscovery(page, username, userToken) {
  const r = await graph(`/${page.ig.id}`, {
    fields: `business_discovery.username(${username}){id,username,name,biography,website,followers_count,follows_count,media_count,profile_picture_url,${BD_MEDIA}}`,
    access_token: userToken || page.token, // Meta documents a user token for this call
  });
  const b = r.business_discovery;
  if (!b) return null;
  const media = (b.media?.data || []).map((m) => ({
    id: m.id, type: m.media_product_type || m.media_type, permalink: m.permalink,
    thumb: m.thumbnail_url || (m.media_type === "IMAGE" || m.media_type === "CAROUSEL_ALBUM" ? m.media_url : null),
    caption: m.caption, at: m.timestamp, brand: null, views: m.view_count ?? null,
    likes: m.like_count ?? null, comments: m.comments_count ?? null, shares: null,
  }));
  const reels = media.filter((m) => m.views != null && m.views > 0);
  const rv = reels.map((m) => m.views).sort((a, b) => a - b);
  const times = media.map((m) => Date.parse(m.at)).filter(Boolean).sort((a, b) => b - a);
  const spanDays = times.length > 1 ? (times[0] - times[times.length - 1]) / 864e5 : null;
  const perWeek = spanDays ? Math.round(((times.length - 1) / spanDays) * 7 * 10) / 10 : null;
  const lastDays = times.length ? Math.max(0, Math.round((Date.now() - times[0]) / 864e5)) : null;
  // Brands named in posts marked as ads or collabs (Meta gives no partnership data here)
  const AD = /#(ad|ads|sponsored|collab|partner|partnership|paidpartnership|gifted|pr)\b|paid partnership|in (collab|collaboration|partnership) with/i;
  const partners = [...new Set(media.filter((m) => AD.test(m.caption || "")).flatMap((m) => (m.caption.match(/@[\w.]{2,30}/g) || []).map((x) => x.slice(1).replace(/\.$/, ""))).filter((u) => u.toLowerCase() !== String(b.username).toLowerCase()))].slice(0, 8);
  const eng = media.filter((m) => m.likes != null).map((m) => (m.likes || 0) + (m.comments || 0));
  const avg = eng.length ? eng.reduce((a, x) => a + x, 0) / eng.length : null;
  return {
    id: b.id, username: b.username, name: b.name || null, bio: b.biography || "", country: null, gender: null, age: null,
    pic: b.profile_picture_url || null, badges: [], email: null, category: null, onboarded: null, verified: false,
    portfolio: b.website || null, followers: b.followers_count ?? null,
    interaction: avg != null && b.followers_count ? avg / b.followers_count : null, // engagement rate as a fraction
    hook: null, partners, hasPartnerships: partners.length ? true : null, media, medianViews: rv.length ? rv[Math.floor(rv.length / 2)] : null,
    posts: b.media_count ?? null, avgEngagement: avg != null ? Math.round(avg) : null, perWeek, lastDays, reelsCount: reels.length,
    audience: { cities: null, ages: null, genders: null }, source: "business_discovery",
  };
}

export const isTestCreator = (c) => /^mocked_/i.test(c?.username || "");

// Meta's "no such account" errors, told apart from permission errors that also use code 100
export const isNotFound = (e) => e && (e.code === 110 || e.subcode === 2207013 || (e.code === 100 && /cannot be found|not found|does not exist|invalid user/i.test(e.message || "")));

// The connected brand's own follower demographics (needs instagram_manage_insights on its own account)
export async function ownAudience(page, userToken) {
  const one = async (breakdown) => {
    try {
      const r = await graph(`/${page.ig.id}/insights`, {
        metric: "follower_demographics", period: "lifetime", metric_type: "total_value", breakdown,
        access_token: userToken || page.token,
      });
      return breakdownOf(r.data?.[0]);
    } catch { return null; }
  };
  const [cities, ages, genders] = await Promise.all([one("city"), one("age"), one("gender")]);
  return { cities, ages, genders };
}
