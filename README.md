# TIST brand home

The TIST brand dashboard (creator search, profiles, compare, campaigns) with live creator data from Meta's Creator Discovery API.

- **Not connected:** the app runs on built-in sample data, so it always demos.
- **Connected:** a brand clicks **Connect Instagram**, logs in with Facebook, and Search, creator profiles and Compare switch to live data from Meta's creator marketplace.

## How it fits together

```
public/            static site served by Vercel (index.html is built, images in img/)
src/app.html       the dashboard page (prototype UI)
src/live.js        live-data layer, inlined into the page at build time
scripts/build.mjs  builds public/index.html from the two files above
api/               Vercel serverless functions (Node 20+, no dependencies)
  auth/login.js      sends the brand to Facebook Login with the 5 permissions
  auth/callback.js   code -> long-lived token -> Page token + Instagram ID, stored in a sealed cookie
  me.js              who is connected; switch Page; disconnect
  creators/search.js   GET /{ig-user-id}/creator_marketplace_creators with filters
  creators/profile.js  one creator: insights, recent Reels, past partners, audience breakdowns
lib/               session sealing (AES-256-GCM), Graph API wrapper, Discovery API mapping
```

There is no database. Each brand's Page token lives only in an encrypted, HttpOnly cookie that only this server can open. Tokens never reach the browser's JavaScript.

## Setup

1. **Meta app** (developers.facebook.com): Business app, Instagram Creator Marketplace use case, Facebook Login added.
2. **Facebook Login settings → Valid OAuth Redirect URIs:** `https://<your-domain>/api/auth/callback`
3. **Vercel environment variables** (Project → Settings → Environment Variables):

| Name | Value |
| --- | --- |
| `META_APP_ID` | App ID from App settings → Basic |
| `META_APP_SECRET` | App secret from App settings → Basic |
| `SESSION_SECRET` | Any random string, 32+ characters |
| `META_DISCOVERY_ACCESS` | `standard` (default) or `advanced`. Set `advanced` once App Review approves creator discovery |
| `GRAPH_VERSION` | Optional, defaults to `v25.0` |
| `META_CONFIG_ID` | Optional, for Facebook Login for Business configurations |
| `APP_URL` | Optional, pins the OAuth redirect host |

4. Redeploy. The top bar shows **Connect Instagram** once the keys are set (it shows **Sample data** until then).

**Before App Review** (`META_DISCOVERY_ACCESS=standard`): Meta's creator search only returns test accounts, so the app hides them. Open searches show a waiting state, and `@handle` searches use the Business Discovery API for real public data (followers, bio, photo, recent posts with likes and comments) on any Instagram Business or Creator account.

**After App Review**: set `META_DISCOVERY_ACCESS=advanced` and redeploy. Open searches then return real creators from Meta's creator marketplace, with audience data and brand-fit ranking.

Until Meta approves **Advanced Access** for `instagram_creator_marketplace_discovery` in App Review, the API returns test data only.

## Filter mapping

| In the app | Sent to Meta |
| --- | --- |
| Category (Beauty, Fashion, Food & Drink…) | `creator_interests` |
| City | `creator_states` (state code, e.g. Mumbai → `IN-MH`) with `creator_countries=["IN"]` |
| Creator size | `creator_min_followers` / `creator_max_followers` (Meta's fixed steps) |
| Language | `creator_language` (ISO 639-1) |
| Creator gender, audience gender, audience age | `creator_gender`, `major_audience_gender`, `major_audience_age_bucket` |
| More like this | `similar_to_creators` |
| Other words in the search | `query` (keyword match) |
| No query | `recommendation_type=most_relevant_for_me` |

Tone, format, production quality and CPV filters only apply to sample data; Meta has no equivalent. Costs and CPV for live creators are estimated at ₹0.85 per view from the median of their recent Reel views until TIST has their rate card.

## Local development

```
npm run build
npx vercel dev
```
