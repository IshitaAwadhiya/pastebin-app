# Pastebin-like Application

A small pastebin service: create a text paste, get a shareable link, and optionally set time-to-live (TTL) or a view-count limit. Pastes become unavailable when either constraint is triggered.

## Tech Stack

- **Next.js 14** (App Router)
- **Upstash Redis** for persistence (serverless-friendly; survives across requests on Vercel)

## How to Run Locally

1. **Clone and install**

   ```bash
   git clone <your-repo-url>
   cd <repo-name>
   npm install
   ```

2. **Set up Redis (Upstash)**

   Create a Redis database at [Upstash](https://upstash.com/) (free tier). Then create a `.env.local` file in the project root:

   ```
   UPSTASH_REDIS_REST_URL=https://your-redis-url.upstash.io
   UPSTASH_REDIS_REST_TOKEN=your-token
   ```

   On Vercel, add these same variables in the project’s Environment Variables (or connect Upstash from the Vercel Marketplace so they’re injected automatically).

3. **Run the app**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). Create a paste from the home page; use the returned link to view it.

4. **Build and production run**

   ```bash
   npm run build
   npm start
   ```

## Deploy on Vercel

The app is at the **repository root**, so you can import the repo in Vercel without setting a root directory. Add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (or link Upstash from the Marketplace). Optional: set `TEST_MODE=1` for grader tests.

## Persistence Layer

**Upstash Redis** is used as the persistence layer. Pastes are stored as JSON under keys `paste:<id>`; view counts are stored under `paste:views:<id>` and incremented atomically. This works on serverless (e.g. Vercel) because Upstash is HTTP-based and does not rely on long-lived connections or in-memory state.

## Design Decisions

- **Increment-then-validate for views:** The API increments the view count first (atomic in Redis), then loads the paste and checks expiry and `max_views`. This avoids serving a paste beyond its view limit under concurrent requests.
- **Deterministic expiry (TEST_MODE):** When `TEST_MODE=1` is set, the `x-test-now-ms` request header is used as the “current time” for TTL checks only, so automated tests can assert expiry without waiting.
- **No hardcoded URLs:** The shareable URL is built from the request’s `host` and `x-forwarded-proto` so it works on any domain (localhost, Vercel preview, production).
- **Safe HTML:** Paste content on `/p/:id` is rendered as text inside a `<pre>`; React escapes it, so there is no script execution.

## API Summary

| Route | Method | Description |
|-------|--------|-------------|
| `/api/healthz` | GET | Health check; returns `{ "ok": true }` when Redis is reachable |
| `/api/pastes` | POST | Create paste; body: `{ "content", "ttl_seconds?", "max_views?" }` |
| `/api/pastes/:id` | GET | Fetch paste (counts as one view); returns content, `remaining_views`, `expires_at` |
| `/p/:id` | GET | HTML page showing the paste (also counts as one view) |

Invalid input returns 4xx with a JSON error body; missing/expired/view-limited pastes return 404 with JSON (API) or 404 page (HTML).
