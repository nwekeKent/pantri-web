# Pantri

[![CI](https://github.com/nwekeKent/pantri-web/actions/workflows/ci.yml/badge.svg)](https://github.com/nwekeKent/pantri-web/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

A shared household pantry, shopping list and recipe app. Track what's in stock,
get low items added to a restock list automatically, push recipe ingredients to
a list, and restock the pantry when you finish shopping. It's an installable
PWA, and ticking and adding list items works offline.

**Live app:** [pantri.tochinweke.xyz](https://pantri.tochinweke.xyz)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="src/assets/pantri-mockups/hero-collage.webp">
  <img alt="Pantri on three phones: a category with low and empty items, the pantry dashboard, and household invites" src="src/assets/pantri-mockups/hero-collage-light.webp">
</picture>

## Features

- **Pantry**: items grouped by category, with amounts, units and a low-stock
  threshold. Items with auto-restock go onto the restock list when they run low.
- **Shopping lists**: one restock list plus custom lists. Tick, add, edit and
  remove items. **Done shopping** adds what you bought back into the pantry.
- **Recipes**: ingredients with base servings. Scale them and push them to a
  list, skipping what's already in the pantry.
- **Households**: owner, editor and viewer roles, with single-use, expiring
  invite links.
- **Offline**: data is cached for reading, and list changes queue and sync when
  you reconnect.

## Tech stack

| Area | Tools |
|---|---|
| Frontend | React 19, TypeScript, Vite, TanStack Router (file-based routes) |
| UI | Tailwind CSS v4, shadcn/ui + Radix, Motion, sonner |
| State and forms | Convex React hooks, Zustand, react-hook-form + Zod |
| Backend | [Convex](https://convex.dev) (database, queries/mutations, real-time sync) |
| Auth | Convex Auth with email one-time codes sent through [Resend](https://resend.com) |
| Offline / PWA | vite-plugin-pwa (Workbox), a localStorage query cache and list-change queue |
| Testing and CI | Vitest, `convex-test`, GitHub Actions |
| Hosting | Vercel (frontend) + Convex Cloud (backend) |

Highlights:
- **Roles are enforced on the server.** Every Convex mutation calls
  `requireRole` (`convex/helpers/requireRole.ts`). Viewers can tick list items
  but can't edit anything.
- **There's one path for stock changes.** `applyStockChange`
  (`convex/helpers/stock.ts`) keeps the restock list in sync whenever an amount
  changes.
- **List changes work offline.** Ticks, adds and removals are written to a
  per-user queue (`src/lib/offline-queue.ts`), shown immediately, and replayed
  on reconnect.

More detail is in [`docs/Architecture.md`](docs/Architecture.md).

## Getting started

### Prerequisites

- Node.js 22 (the version CI uses) and [pnpm](https://pnpm.io) 10
- A free [Convex](https://convex.dev) account
- A [Resend](https://resend.com) API key, so sign-in codes can be emailed

### 1. Install

```bash
git clone https://github.com/nwekeKent/pantri-web.git
```
```bash
cd pantri-web && pnpm install
```

### 2. Create a Convex dev deployment

```bash
npx convex dev
```

On first run, this logs you in, creates a dev deployment, writes
`VITE_CONVEX_URL` to `.env.local` and pushes the functions in `convex/`. Leave
it running: it re-pushes the functions every time you save.

### 3. Configure auth (one time, in a second terminal)

```bash
npx @convex-dev/auth
```

This generates `JWT_PRIVATE_KEY` and `JWKS` and sets them, along with
`SITE_URL`, on your dev deployment. The auth code already exists in this repo.
For the manual steps, see the
[Convex Auth setup guide](https://labs.convex.dev/auth/setup/manual).

Then add your Resend key and a sender address on a domain you've verified in
Resend:

```bash
npx convex env set AUTH_RESEND_KEY <your-resend-api-key>
```
```bash
npx convex env set EMAIL_FROM "Pantri <login@your-domain.com>"
```

### 4. Run the app

```bash
pnpm dev
```

Open http://localhost:5001 and sign in with your email. Your first sign-in
creates a household with default categories and an empty restock list.

### Environment variables

| Variable | Where it lives | Required | Purpose |
|---|---|---|---|
| `VITE_CONVEX_URL` | `.env.local` (written by `npx convex dev`) | Yes | Convex deployment URL the frontend connects to |
| `JWT_PRIVATE_KEY`, `JWKS`, `SITE_URL` | Convex deployment | Yes | Convex Auth signing keys and site URL (set by `npx @convex-dev/auth`) |
| `AUTH_RESEND_KEY` | Convex deployment | Yes | Sends the sign-in code emails |
| `EMAIL_FROM` | Convex deployment | Recommended | Sender address. It defaults to the original author's domain, which will fail for you |
| `EMAIL_LOGO_URL` | Convex deployment | No | Logo shown in the sign-in email |
| `PANTRI_SAMPLE_DATA` | Convex **preview** deployments only | No | `true` seeds demo data for the first household (see [Preview data](#preview-data)) |
| `CONVEX_DEPLOY_KEY` | Vercel | For deploys | Lets the Vercel build deploy the Convex functions (see [Deploying](#deploying)) |

Server-side secrets live only on the Convex deployment (`npx convex env set`)
or in Vercel's settings. **Never commit them.** `.gitignore` excludes every
`.env*` file except `.env.local.example`.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Vite dev server on port 5001 |
| `pnpm build` | Type-check and production build |
| `pnpm check` | Type-check the app and `convex/`, then lint |
| `pnpm test` | Run the unit tests (Vitest; Convex functions via `convex-test`) |
| `pnpm preview` | Serve the production build |

## Tests and CI

Backend tests live next to the code in `convex/*.test.ts` and run against an
in-memory Convex backend (`convex-test`), so they need no deployment or
secrets. Shared fixtures are in `convex/test.setup.ts`. The Convex bundler
skips files with more than one dot in the name, so none of this gets deployed.

GitHub Actions (`.github/workflows/ci.yml`) runs `pnpm check`, `pnpm test`
and `pnpm build` on every pull request and on every push to `main`.

## Project structure

```
convex/              Backend: schema, queries/mutations, auth, tests
  helpers/           requireRole, stock/restock logic, household bootstrap
src/
  routes/            File-based routes (TanStack Router)
  features/          pantry, lists, recipes, settings: pages, components, hooks
  components/        Shared UI primitives, motion components, app layout
  lib/               Offline cache and queue, utilities, validation
docs/                Architecture notes and feature design docs
```

## Deploying

Vercel deploys the Convex functions and the frontend together, using the
`buildCommand` in `vercel.json`:

- If `CONVEX_DEPLOY_KEY` is set, the build runs `npx convex deploy --cmd
  'pnpm build'`. It pushes `convex/` to the deployment that key belongs to,
  sets `VITE_CONVEX_URL` to that deployment, then builds the app.
- If it isn't set, it runs a plain `pnpm build` against whatever
  `VITE_CONVEX_URL` is configured.

| Vercel environment | `CONVEX_DEPLOY_KEY` | Result |
|---|---|---|
| Production (merges to `main`) | Convex **production** deploy key | Functions deployed to prod with every release |
| Preview (PR branches) | Convex **preview** deploy key | A fresh, isolated Convex preview deployment per branch |

### One-time setup

1. **Convex dashboard**:
   - **Production deployment → Settings**: generate a production deploy key.
   - **Project Settings**: generate a preview deploy key.
2. **Convex dashboard → Project Settings → default environment variables for
   preview deployments**: add everything auth needs (`AUTH_RESEND_KEY`,
   `JWT_PRIVATE_KEY`, `JWKS`, `SITE_URL`, optional `EMAIL_FROM` and
   `EMAIL_LOGO_URL`, copied from dev). Also add `PANTRI_SAMPLE_DATA=true`.
3. **Vercel → Settings → Environment Variables**: add `CONVEX_DEPLOY_KEY`
   twice, as type **Secret**:
   - the production key, ticked **Production** only
   - the preview key, ticked **Preview** only
4. Leave Vercel's build command setting on its default, because
   `vercel.json` overrides it.

### Preview data

Preview deployments start empty. With `PANTRI_SAMPLE_DATA=true`, the
**first** account to sign in to a preview gets a demo household: pantry items
(some low, so the restock list is populated) and a sample list. Later sign-ups
get a normal empty household, so they can still accept an invite from the
first account. Never set this variable on dev or prod.

### Deploying by hand

Run `pnpm install` first, so the local tooling matches the lockfile. Then:

- `npx convex dev --once` pushes to your dev deployment
- `npx convex deploy` pushes to production

### If you fork this

A few values point at the original live site. Change them for your own
deployment:
- the canonical and Open Graph URLs in `index.html`
- the sitemap URL in `public/robots.txt`
- the `EMAIL_FROM` and `EMAIL_LOGO_URL` fallbacks in `convex/ResendOTP.ts`
  (or set those variables)

## Docs

- [`docs/Architecture.md`](docs/Architecture.md): folder layout, layers,
  routing, state and the offline design
- `docs/plans/`: design notes for individual features
- `CLAUDE.md` / `AGENTS.md`: guidance for AI coding agents working in this repo

## License

The code is released under the [MIT License](LICENSE).

The **Cera Round Pro** font files in `src/assets/fonts/cera-round/` belong to
[TypeMates](https://www.typemates.com) and are **not** covered by the MIT
license. If you reuse this project, replace them with a font you're licensed to
use.
