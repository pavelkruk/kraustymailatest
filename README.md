# Kraustymo Landing — Next.js + Sanity CMS

A marketing landing page for **Kraustymo Agentai** built with Next.js 16 + React 19 and powered by a Sanity CMS.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Requirements

- Node.js **≥ 22.12** (declared in `package.json` `engines`). `sanity@^6.2.0` requires it.
- Sanity account (https://sanity.io) — project `7no4cnkr` is the default but you can swap it.

## CMS Setup (Sanity)

The app is wired to Sanity by default. The marketing site runs without env vars — it falls back to hard-coded copy when Sanity is unreachable. To edit content via the embedded Studio and run a one-shot seed:

1. **Create an API token** with **Editor** or **Admin** role at [sanity.io/manage](https://sanity.io/manage) → API → Tokens.
2. **Add it to `.env.local`** alongside the public vars already present. Either copy from the public Sanity env or override via the migration-only vars:

   ```bash
   NEXT_PUBLIC_SANITY_PROJECT_ID=7no4cnkr
   NEXT_PUBLIC_SANITY_DATASET=production
   SANITY_PROJECT_ID=7no4cnkr            # optional; falls back to NEXT_PUBLIC_
   SANITY_DATASET=production              # optional; falls back to NEXT_PUBLIC_
   SANITY_API_TOKEN=<your-token-here>     # required for sanity:seed; do not commit
   ```

   `sanity:seed` reads the project from env (preferred) and refuses to run when the value falls back to the literal placeholder string.

3. **(Optional) seed the dataset** — uploads 3 images and creates 11 singleton documents:

   ```bash
   npm run sanity:seed
   ```

   The seed is **destructive** — it uses `createOrReplace` on every singleton, so any content edited directly in Studio since the last seed will be lost. The script:
   - Prints `Target: projectId=…, dataset=…` so you can verify before continuing.
   - Asks for a `yes` confirmation (skip with `SANITY_SEED_FORCE=yes` for CI/non-interactive runs).
   - Re-uses previously-uploaded assets by SHA-256 hash.

4. **Open the embedded Studio** at [http://localhost:3000/studio](http://localhost:3000/studio) — or run the standalone Studio on `:3333`:

   ```bash
   npm run sanity:dev
   ```

   Both mounts talk to the same Sanity dataset; you only need one. If env vars are missing, the embedded route renders a placeholder card with instructions (the marketing build does NOT require env to succeed).

### CORS — required for the embedded Studio

The Studio UI runs in the browser but speaks to `https://{projectId}.api.sanity.io` cross-origin. Allowlist both your dev and production origins:

```bash
cd sanity
sanity cors add http://localhost:3000 --credentials
sanity cors add https://kraustymoagentai.lt --credentials     # your production origin
```

This is a **required** step for normal operation, not a recovery step.

### Theme behavior

The `theme` document in Sanity drives three CSS custom properties on `:root`:

- `--color-primary` — drives `--brand-500` and `--brand-600` (the buttons, hero accents, badges). Drops `#3b82f6` by default.
- `--color-secondary` — currently a documented slot, not painted.
- `--color-accent` — currently a documented slot, not painted.

The layout's hard-coded fallback values match the current Tailwind brand palette, so no visual regression is introduced when Sanity is unconfigured. Editing `theme.primaryColor` in Studio updates the entire site's blue accent immediately.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Next.js dev server on `:3000` |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run sanity:dev` | Standalone Sanity Studio on `:3333` |
| `npm run sanity:seed` | One-shot seed (requires `SANITY_API_TOKEN`) |

## Deployment

The repo ships a `netlify.toml` (no `vercel.json` is required):

- `[build]` runs `npm run build` and publishes from `.next`.
- `[build.environment]` pins `NODE_VERSION = "22"` to match the `engines.node >=22.12` declared in `package.json`. `sanity@^6.2.0` requires it.
- `[[plugins]] package = "@netlify/plugin-nextjs"` auto-generates the Netlify Functions that serve the SSR routes from `.next/server/` and rewrites `/_next/**` to the deployment's static asset URLs. Without it, the deploy publishes the `.next` artefacts but exposes no SSR function and no static chunks — every URL falls through to Netlify's `404.html`.
- No rewrites, headers, or redirects declared in `netlify.toml` — the App Router catch-all at `src/app/studio/[[...tool]]` serves `/studio/*` natively, and security headers are deferred until the production hostname is confirmed.

### GitHub push + Netlify continuous deploy

1. Push the repo to a fresh private remote (e.g. `pavelkruk/kraustymoagentai`).
2. In Netlify → Site configuration → Build & deploy → Continuous deployment → Link a Git repository, point at the repo.
3. In Netlify → Site configuration → Environment variables, copy every variable from the **CMS Setup** block above (it lists exactly which ones to expose). The marketing build tolerates an empty env; the seeded `SANITY_API_TOKEN` is only needed for `npm run sanity:seed`.

## Project layout

- `src/app/` — App Router routes (marketing + embedded Studio at `src/app/studio/[[...tool]]/`)
- `src/lib/` — server-only Sanity glue: `cms.ts`, `sanityClient.ts`, `queries.ts`, `seedData.ts`, `safeHref.ts`, `safeImageUrl.ts`, `brand.ts`
- `src/components/` — UI sections, all server-rendered unless marked `'use client'`
- `sanity/` — Studio config, schema types, and the `migrate.ts` seed script
