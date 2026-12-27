# Marina Tower — Interactive Real Estate Experience

An architectural storytelling and apartment exploration experience built with React, Vite, strict TypeScript, HTML5 Canvas, SVG overlays, GSAP, Sharp, and Zod.

## Quick Start

```bash
npm install
npm run dev
```

- Main experience: `http://localhost:5173/`
- Manual floor calibration tool: `http://localhost:5173/mark-floors.html`

## Media Processing Scripts

Original source assets (`apartmentjpg-frames/` and root PNGs) remain untouched and excluded from Git and the production build.

```bash
npm run frames:convert       # Convert source frames & rooms to WebP + copy self-hosted fonts
npm run frames:validate      # Verify dimensions and integrity of all processed frames
npm run frames:contact-sheet # Generate a processed frame contact sheet
```

## Floor Calibration (`/mark-floors.html`)

1. Open `/mark-floors.html`.
2. Mark floor boundary lines from **top to bottom** on the untouched original `tower.jpg` (`1280×720`).
3. Press **Enter** to finish each line. Every two consecutive lines define one floor.
4. Click **Download JSON** and save the exported file to `public/floors.json`.

Demo floor metadata (home types, prices, availability) lives in a single file: `src/config/floors.ts` (`FLOOR_CONFIGURATION`). All demo values are illustrative only.

## Environment Variables

Copy `.env.example` to `.env` for local development or configure in your production host:

| Variable | Required in Production | Purpose |
| --- | --- | --- |
| `UPSTASH_REDIS_REST_URL` | Yes | Atomic Redis REST endpoint |
| `UPSTASH_REDIS_REST_TOKEN` | Yes | Upstash Redis bearer token |
| `TURNSTILE_SECRET_KEY` | Yes | Server-side Cloudflare Turnstile secret |
| `VITE_TURNSTILE_SITE_KEY` | Yes | Public Turnstile site key |
| `ALLOWED_ORIGINS` | Yes | Comma-separated exact origin allowlist |
| `NODE_ENV` | Yes (`production`) | Enforces fail-closed security |

## Redis Key Structure

- **Floor registration:** `marina:reg:floor:<level>` — JSON payload stored with atomic `SET ... NX EX 2592000` (30-day TTL).
- **Rate limiting:** `marina:rl:ip:<sha256-prefix>` — integer counter with 15-minute (`900` s) TTL (`8` attempts max).

### Deleting a Registration

Using the Upstash Redis CLI / REST API:

```text
DEL marina:reg:floor:<level>
```

## Privacy Notice

Submitted names, email addresses, and optional phone numbers are stored solely to record an expression of interest for a specific residential level, automatically expire after 30 days, and are never logged or returned by public endpoints. Public status requests only expose `"Registered"` without personal details.

Registering interest does **not** constitute a property booking, reservation, allotment, or purchase.

## Production Verification

```bash
npm run typecheck
npx tsc -p tsconfig.node.json --noEmit
npm run build
npm audit
```


## CI/CD & Production Deployment (GitHub Actions + Vercel)

Workflow file: `.github/workflows/ci-cd.yml`

- **Pull requests to `main`:** Runs `npm ci`, frontend & server TypeScript checks, `npm run test:security`, `npm run build`, and `npm audit --audit-level=high`. Production secrets are never exposed to PRs.
- **Pushes / merges to `main`:** Runs all verification checks first. Only if all pass does it deploy to Vercel production using repository secrets:
  - `VERCEL_TOKEN`
  - `VERCEL_ORG_ID`
  - `VERCEL_PROJECT_ID`
- **Checking deployment status:** Open the **Actions** tab on GitHub and the **Deployments** tab in your Vercel dashboard.
- **Rollback procedure:** In Vercel → **Deployments**, select the previous verified production deployment → click **⋯** → **Promote to Production** (or revert the commit on `main` and push so CI/CD redeploys safely).
