# Pantri

A shared household pantry, shopping list and recipe app. Track what's in stock,
get low items added to a restock list automatically, push recipe ingredients to
a list, and restock the pantry when you finish shopping. Works as an
installable PWA, including ticking and adding list items offline.

## Features

- **Pantry**: items grouped by category with amounts, units and a low-stock
  threshold. Items with auto-restock land on the restock list when they run low.
- **Shopping lists**: one restock list plus custom lists, grouped by
  category. Tick, add, edit and remove items; **Done shopping** adds what you
  bought back into the pantry.
- **Recipes**: ingredients with base servings; scale and push to a list,
  skipping what's already in the pantry.
- **Households**: owner, editor and viewer roles, with expiring invite links.
- **Offline**: cached data for reading; list changes queue and sync on reconnect.

## Stack

React 19, TypeScript, Vite, TanStack Router, Tailwind v4 + shadcn/Radix,
Convex (backend and auth via email codes with Resend), Zustand, sonner,
vite-plugin-pwa.

## Getting started

Requires Node and pnpm.

```bash
pnpm install
```

Start the Convex dev deployment (creates `.env.local` with `VITE_CONVEX_URL`
on first run):

```bash
npx convex dev
```

In another terminal, start the app:

```bash
pnpm dev
```

Email sign-in needs a Resend API key on the Convex deployment:

```bash
npx convex env set AUTH_RESEND_KEY <your-resend-key>
```

Optionally set `EMAIL_FROM` and `EMAIL_LOGO_URL` too (see `convex/ResendOTP.ts`).
Convex Auth also needs its usual `JWT_PRIVATE_KEY` / `JWKS` / `SITE_URL`
setup; see the Convex Auth docs.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Vite dev server |
| `pnpm build` | Type-check and production build |
| `pnpm check` | Type-check the app and `convex/`, then lint |
| `pnpm test` | Run unit tests (Vitest; Convex functions via `convex-test`) |
| `pnpm preview` | Serve the production build |

## Tests and CI

Backend tests live next to the code in `convex/*.test.ts` and run against an
in-memory Convex backend (`convex-test`), so they need no deployment or
secrets. Shared fixtures are in `convex/test.setup.ts`. The Convex bundler
skips files with more than one dot in the name, so none of this is deployed.

GitHub Actions (`.github/workflows/ci.yml`) runs `pnpm check`, `pnpm test`
and `pnpm build` on every pull request and on pushes to `main`.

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
2. **Convex dashboard → Project settings → default environment variables
   for preview deployments**: add everything auth needs (`AUTH_RESEND_KEY`,
   `JWT_PRIVATE_KEY`, `JWKS`, `SITE_URL`, optional `EMAIL_FROM` /
   `EMAIL_LOGO_URL`, copied from dev). Also add `PANTRI_SAMPLE_DATA=true`.
3. **Vercel → Settings → Environment Variables**: add `CONVEX_DEPLOY_KEY`
   twice:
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

## Docs

- [`docs/Architecture.md`](docs/Architecture.md): folder layout, layers,
  routing, state and offline design
- `docs/plans/`: design notes for individual features
- `CLAUDE.md` / `AGENTS.md`: guidance for AI coding agents
