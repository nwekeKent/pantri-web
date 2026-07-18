# Pantri — Convex Setup Plan

The canonical reference for wiring the Pantri backend on Convex. Build is
phased — each phase is independently reviewable before the next begins.

---

## Decisions

- **Auth platform:** Convex Auth (one vendor, no Clerk)
- **Phase 1 auth:** Anonymous auth only — one provider line, zero OAuth setup.
  Every query and mutation works identically to the final production setup.
- **Future auth:** Google OAuth + Email Magic Link (Resend or Convex email
  provider). Added in Phase 6, no refactor required.
- **Migration path:** Anonymous → authenticated via Convex account linking
  (built-in). Existing `householdId`, `pantryItems`, and all data follow the
  user when they sign in with Google for the first time.
- **Pre-auth UI:** Always signed-in demo state. No `/login` route, no sign-out
  affordance, no auth guard, until Phase 6.
- **Build sequencing:** Auth-last. Features are built end-to-end against a real
  anonymous user before any OAuth surface ships.

---

## Why Convex (vs alternatives)

Pantri's defining need is real-time multi-user sync — one household member
ticks an item, everyone sees it instantly. That requirement drives the choice.

| Need | Convex | Supabase | Firebase |
|---|---|---|---|
| Real-time sync (multi-user) | Built-in, automatic | Manual realtime subscriptions | Built-in but NoSQL |
| Google OAuth | Convex Auth (one platform) | Supabase Auth | Firebase Auth |
| Schema (8 relational tables) | Documents + indexes (clean fit) | Postgres (perfect) | Firestore (NoSQL — awkward) |
| File storage (future recipe images) | Built-in | Storage bucket | Storage bucket |
| Full-stack in TS single repo | Yes | Need server layer | Need Cloud Functions |

**Verdict: Convex.** Real-time sync is automatic, the schema splits cleanly
across documents with indexes, and the entire stack stays in TypeScript
with one vendor. Supabase is the runner-up if you wanted Postgres control
or self-hosting — but you'd write more glue code and lose the frictionless
real-time subscriptions.

---

## What Changes vs the Original Plan

The original `pantri-web-plan.md` sequenced auth first (Stage 1). We invert
that — features build against anonymous auth, real auth lands last.

| Stage | Original | Revised |
|---|---|---|
| Phase 1 (Foundation) | Google OAuth + `/login` + `/join` + households | Anonymous auth only, no auth UI, household auto-created on first mutation |
| Phase 2-5 (Features) | Features use `getCurrentUser`/`getCurrentHousehold` | Same — these queries work identically with anonymous auth |
| Phase 6 (Auth-last) | N/A | NEW: Add Google + Magic Link providers, build `/login` + `/join`, add auth guard, enable account linking |
| Build sequencing | Auth-first | Auth-last (features built end-to-end with anonymous user in place) |

---

## Anonymous Auth Specifics

### Provider setup (one line)

```ts
// convex/auth.ts
import { Anonymous } from "@convex-dev/auth/providers/Anonymous"

export const auth = auth({ providers: [Anonymous] })
```

### Auto-onboarding

On the first mutation call from an anonymous user, `getOrCreateUser` checks
whether a `users` row exists for the `userIdentity`. If not, it atomically:

1. Creates a `users` row (name "Anonymous", empty avatar)
2. Creates a `households` row (named "My household", ownerId = user)
3. Creates a `householdMembers` row (role: "owner")
4. Inserts the 9 default `categories` (Grains, Proteins, Dairy, Produce,
   Condiments, Snacks, Beverages, Cleaning, Personal Care — with emoji + hex
   color per the seed list in `pantri-web-plan.md`)
5. Creates the household's restock list (`shoppingLists` row with
   `type: "restock"`, `archivedAt: null`) — the always-live restock
   queue per `schema-review.md` § Restock list semantics

Subsequent calls skip this. The same mutation handles the future Google flow
unchanged — `getAuthUserId(ctx)` from `@convex-dev/auth/server` returns the user's `_id` directly.

### Client side

```ts
import { useAuthActions } from "@convex-dev/auth/react"

// On app boot, in __root.tsx or AppLayout:
const { signIn } = useAuthActions()
useEffect(() => {
  // Convex Auth persists the session to localStorage, so this is a no-op
  // on subsequent loads unless the session expired or was cleared.
  signIn("anonymous")
}, [])
```

### When real auth lands (Phase 6)

1. Add Google + Magic Link providers to `convex/auth.ts`:
   ```ts
   import { Google } from "@convex-dev/auth/providers/Google"
   import { MagicLink } from "@convex-dev/auth/providers/MagicLink"
   export const auth = auth({
     providers: [Anonymous, Google, MagicLink],
   })
   ```
2. User taps "Continue with Google" → OAuth dance → Convex authenticates them
3. Convex's account linking automatically connects the existing anonymous
   session's `userId` to the new authenticated `userId`
4. Existing `householdId`, `pantryItems`, lists, and recipes stay attached to
   the user via `getAuthUserId`
5. Zero data migration, zero schema changes

### Sessions

- Convex Auth stores the anonymous session in localStorage. Clearing cookies
  or site data loses it — the user starts as a fresh anonymous user on next
  visit. This stops being an issue once real auth lands in Phase 6.
- For the demo phase this is acceptable. Test data is ephemeral by design.

---

## Installation & Initialization

```bash
pnpm add convex
npx convex dev
```

`npx convex dev`:
- Prompts for a project name (creates the Convex Cloud deployment)
- Generates `convex/_generated/` (auto-typed API — do not edit)
- Adds `CONVEX_DEPLOYMENT` + `VITE_CONVEX_URL` to `.env.local`
- Starts a dev loop watching `convex/**/*.ts` for changes

The `convex/` folder ships at the repo root, not under `src/` — per
`docs/Architecture.md`, `convex/` is a sibling to `src/`, not inside it.

---

## Schema Design (`convex/schema.ts`)

One file defines all tables. Each uses `defineTable()` with `v.object()`
fields and `.index()` chains.

### Tables + indexes

| Table | Indexes |
|---|---|
| `users` | by_token (Convex Auth integration) |
| `households` | by_owner |
| `householdMembers` | by_user, by_household |
| `invites` | by_code (unique), by_household |
| `categories` | by_household, by_household_order |
| `pantryItems` | by_household, by_household_category, by_pantryItem_id |
| `shoppingLists` | by_household, by_household_type |
| `listItems` | by_list, by_pantryItem |
| `recipes` | by_household, by_household_created |
| `recipeIngredients` | by_recipe |

### Schema refinements vs the original plan

The plan's schema is sound. Refinements during codegen — see
`docs/plans/schema-review.md` for the full audit:

- Add `emoji: string` to `categories` and `pantryItems` (plan said
  "tabler icon name" but we switched to emojis for visual representation)
- **Add `autoRestock: boolean` to `pantryItems`** (default true — gates which
  items auto-add to the restock list when low)
- **Rename `shoppingLists.type: "monthly" | "custom"` → `type: "restock" | "custom"`**
  (no monthly cron; the list is a live restock queue)
- Add `order: number` to `recipeIngredients` (needed for drag-reorder in the
  recipe form)
- Replace `id: string` with `v.id("<table>")` for all references (Convex's
  typed ID)
- Replace `listItems.autoAdded: boolean` with
  `origin: "auto" | "recipe" | "manual"` (three-way origin tag)
- Add `tickedAt: number | null` to `listItems` (drives tick-to-bottom sort + re-low untick)
- Add `archivedAt: number | null` to `shoppingLists` (custom lists only — restock never archives)
- `users.image` stores a profile photo URL (populated by Google auth later);
  for anonymous users it stays empty and the UI falls back to initials

See **Restock list semantics** in `schema-review.md` for the full behavior
of the restock list (auto-add/remove triggers, tick-to-bottom, re-low
untick, `clearTickedItems` mutation).

---

## Queries & Mutations (per feature)

Each file in `convex/` becomes an endpoint namespace accessed via
`api.<file>.<name>`.

### `convex/auth.ts` (auth + membership helpers)

- `getCurrentUser` (query) — returns the signed-in user document
- `getCurrentHousehold` (query) — returns the caller's household context
- `getOrCreateUser` (mutation) — onboarding, idempotent
- `requireRole(ctx, action)` (helper, not exported) — called at the top of
  every write mutation
- `acceptInvite` (mutation) — Phase 6 / invite flow
- `generateInvite` (mutation) — Phase 6
- `changeMemberRole`, `removeMember`, `leaveHousehold` — Phase 6

### `convex/pantry.ts`

- `getPantryItems` (query — by household, optional category/search filters)
- `addPantryItem` (mutation — auto-add to restock list if `autoRestock && amount <= threshold`)
- `addMultiplePantryItems` (mutation — bulk)
- `editPantryItem` (mutation)
- `deletePantryItem` (mutation — cascades to list items)
- `updateStock` (mutation — recomputes low-stock, auto-adds to / auto-removes from restock list per the rules in `schema-review.md` § Restock list semantics)

### `convex/lists.ts`

- `getShoppingLists` (query — summary counts + progress)
- `getListDetail` (query — items grouped by category/aisle)
- `createCustomList` (mutation)
- `addListItem`, `deleteListItem` (mutations)
- `addListItemsFromRecipe` (mutation — scales + merges ingredients)
- `toggleListItem` (mutation — tick-to-bottom / untick-to-top, optional pantry increment when "Auto-update pantry on tick" preference is on)
- `archiveList`, `unarchiveList` (mutations — **custom lists only**; restock list never archives)
- `reorderListItems` (mutation)
- `clearTickedItems` (mutation — deletes all ticked rows from a list; quick cleanup)

See **Restock list semantics** in `docs/plans/schema-review.md` for the
rules behind `toggleListItem` and the auto-add/auto-remove behavior wired
into `convex/pantry.ts`.

### `convex/recipes.ts`

- `getRecipes` (query — summaries)
- `getRecipeDetail` (query — recipe + ingredients)
- `createRecipe` (mutation)
- `editRecipe` (mutation — patches recipe + replaces ingredients)
- `deleteRecipe` (mutation)
- `duplicateRecipe` (mutation)

### `convex/settings.ts`

- `editProfile` (mutation)
- `editHousehold` (mutation)
- `addCategory`, `editCategory`, `deleteCategory` (mutations — delete
  cascades to null refs on items/lists/ingredients)
- `reorderCategories` (mutation — batch updates order field)
- `getHouseholdMembers`, `getHouseholdCategories` (queries)

---

## Client Integration Pattern

### Wrap the app with Convex + Auth providers

`src/main.tsx` becomes:

```tsx
<ConvexProvider client={convex}>
  <ConvexAuthProvider client={convex}>
    <ThemeProvider ...>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  </ConvexAuthProvider>
</ConvexProvider>
```

### Global auth hooks (in `src/hooks/`)

Per `docs/Architecture.md`, two global hooks live at the root:

```ts
// src/hooks/use-current-user.ts
export function useCurrentUser() {
  const { isAuthenticated, isLoading } = useConvexAuth()
  const user = useQuery(api.auth.getCurrentUser, isAuthenticated ? {} : "skip")
  return { isAuthenticated, isLoading, user }
}

// src/hooks/use-household.ts
export function useHousehold() {
  const { user } = useCurrentUser()
  return useQuery(api.auth.getCurrentHousehold, user ? { userId: user._id } : "skip")
}
```

### Feature hook migration (mock → Convex)

Each feature's `hooks/*.ts` swaps from `../data` to `@/convex/_generated/api`.
Example:

```ts
// src/features/pantry/hooks/use-pantry-items.ts (BEFORE)
import { getRecipes } from "../data"
export function useRecipes() { return { recipes: getRecipes() } }

// AFTER
import { useQuery, useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { useHousehold } from "@/hooks/use-household"

export function usePantryItems(categoryId?: string) {
  const household = useHousehold()
  return useQuery(api.pantry.getPantryItems,
    household ? { householdId: household._id, categoryId } : "skip")
}
```

Mock `data.ts` files stay in place per feature until that feature's phase
begins. They are deleted once their hooks are wired to Convex. The `types.ts`
files stay — they hold UI-side types (derived from Convex's `_generated`
where possible).

---

## File Storage (Deferred)

Per earlier discussion, recipe images are deferred. When the time comes:

- Use `convex/storage` — `ctx.storage.store()` on upload, `getUrl()` for
  retrieval
- Frontend: a file input + `useUpload()` hook from `convex/react`
- Schema addition: `recipes.imageUrl: v.string() | null` (stores the storage URL)
- No external service needed (Cloudinary/S3) — Convex storage covers it

---

## Environment Setup

`.env.local` (gitignored, created by `npx convex dev`):
```
VITE_CONVEX_URL=https://<your-deployment>.convex.cloud
```

Convex dashboard env vars (set on the deployment, not in `.env.local`):
```
AUTH_GOOGLE_ID=<oauth-client-id>           # Phase 6
AUTH_GOOGLE_SECRET=<oauth-client-secret>    # Phase 6
RESEND_API_KEY=<resend-key>                 # Phase 6, for magic links
```

For Phase 1 (anonymous auth), no env vars are needed on the Convex deployment.

`src/convex.ts` (created by `npx convex dev`):
```ts
import { ConvexReactClient } from "convex/react"
export const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL)
```

---

## Deployment

### Convex

```bash
npx convex deploy
```

Pushes `convex/` to Convex Cloud. The dashboard shows function logs, schema
migrations, cron runs. The free tier covers it (1M function calls/month,
plenty for a household app).

### Vercel

1. Connect the GitHub repo
2. Set `VITE_CONVEX_URL` env var to the production Convex deployment URL
3. Build command: `pnpm build`
4. Output: `dist/`

For Google OAuth to work in production (Phase 6), add the production
`https://pantri.vercel.app` and the Convex auth callback URL
(`https://<deployment>.convex.site/api/auth/callback/google`) to the Google
OAuth client's authorized redirect URIs in Google Cloud Console.

---

## `convex/` Folder Structure

```
convex/
├── auth.ts          # Anonymous provider now; Google + MagicLink added in Phase 6
├── lists.ts         # Shopping list queries + mutations + clearTickedItems
├── pantry.ts        # Pantry item queries + mutations + restock auto-add/remove
├── recipes.ts       # Recipe queries + mutations + duplicate
├── schema.ts        # All tables in one file
├── settings.ts      # Profile, household, members, categories, invites
├── helpers/
│   └── requireRole.ts  # Shared role-check helper
└── _generated/      # Auto-generated by Convex (do not edit)
```

No `crons.ts` — the restock list is self-maintaining (see `schema-review.md`
§ Restock list semantics). No scheduled jobs.

Per `docs/Architecture.md`, no `index.ts` in `convex/` — clients import via
`@/convex/_generated/api` directly.

---

## Phased Build Order

Each phase is independently reviewable. **Stop after every phase and review
before starting the next.**

### Phase 1 — Foundation (no auth UI)

Goal: Convex installed, schema live, anonymous auth working, global hooks in
place — no feature code touched.

1. `pnpm add convex`, `npx convex dev`, configure anonymous provider
2. Write `convex/schema.ts` with all 8 tables
3. Implement `convex/auth.ts`:
   - Anonymous provider
   - `getOrCreateUser` mutation (auto-onboarding: user + household + 9 default categories)
   - `getCurrentUser` query
   - `getCurrentHousehold` query
   - `requireRole(ctx, action)` helper
4. Wire `ConvexProvider` + `ConvexAuthProvider` in `src/main.tsx`
5. Auto-sign-in anonymous on app boot (in `__root.tsx` — calls
   `signIn("anonymous")` once on mount if not authenticated)
6. Add `src/hooks/use-current-user.ts` + `src/hooks/use-household.ts`
7. Add `src/hooks/index.ts` barrel
8. Verify: app boots, anonymous user is created in Convex dashboard, default
   household + categories appear in the dashboard's data browser

**Stop and review. No feature migration in this phase.**

### Phase 2 — Pantry

9. Implement `convex/pantry.ts` (all 5 queries/mutations + low-stock auto-add)
10. Replace `src/features/pantry/data.ts` with hooks wired to `api.pantry.*`
11. Add `usePantryItems`, `useAddItems`, `useUpdateStock`, `useEditItem`,
    `useDeleteItem` hooks (in `src/features/pantry/hooks/`)
12. Verify the existing PantryPage works against real data
13. Wire the `add-items` sheet to `useAddItems` mutation (currently console.logs)

**Stop and review.**

### Phase 3 — Lists

14. Implement `convex/lists.ts` (all queries/mutations + `clearTickedItems`)
15. Replace `src/features/lists/data.ts` with hooks wired to `api.lists.*`
16. Verify the existing ListsPage works against real data
17. Wire the `new-list` sheet to `createCustomList` mutation
18. Wire the push-to-list flow to `addListItemsFromRecipe` mutation
19. Verify the restock list is auto-created on signup (no cron — it lives
    forever, auto-maintains via the rules in `schema-review.md`)

**Stop and review.**

### Phase 4 — Recipes

20. Implement `convex/recipes.ts` (all 5 queries/mutations)
21. Replace `src/features/recipes/data.ts` with hooks wired to `api.recipes.*`
22. Verify the existing RecipesPage works against real data
23. Wire `new-recipe` and `edit-recipe` sheets to `createRecipe` / `editRecipe`
24. Wire duplicate and delete options

**Stop and review.**

### Phase 5 — Settings

25. Implement `convex/settings.ts` (profile, household, members, categories)
26. Build Settings page / routes (currently missing — still mocked)
27. Wire category CRUD to mutations
28. Wire member management to mutations
29. Wire invite generation + sharing (UI exists, mutation called)

**Stop and review.**

### Phase 6 — Auth (last)

30. Add Google + Magic Link providers to `convex/auth.ts`
31. Set `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `RESEND_API_KEY` env vars on the Convex deployment
32. Build `/login` route — Google button + magic link email input
33. Build `/join?invite=...` route — invite acceptance flow
34. Add `acceptInvite` and `generateInvite` mutations (logic stubbed in Phase 5)
35. Add auth guard to `AppLayout` — redirect to `/login` if not authenticated
36. Enable account linking — anonymous → authenticated (Convex handles this automatically)
37. Add "sign out" affordance to Settings
38. Test the migration: anonymous user signs in with Google → household +
    pantry + lists + recipes all follow the user

**Stop and review.**

### Phase 7 — Deploy

39. Production Vercel + Convex deploy
40. Add production OAuth redirect URIs to Google Cloud Console
41. Verify Resend integration sends magic link emails
42. End-to-end test: OAuth, invite, add items, tick list across two devices

---

## Considerations & Caveats

- **Magic link email provider:** Convex Auth needs an email sender for magic
  links. Resend (free tier 3k/month) is the recommended choice. Deferred to
  Phase 6 — anonymous auth in Phase 1 needs no email.
- **Demo data cleanup:** When real auth lands, you can either (a) keep all
  anonymous data and let it migrate to the authenticated user via account
  linking, or (b) clear the dev deployment and start fresh. Recommended: keep
  + migrate to exercise the linking flow.
- **Sessions persist across refreshes:** Convex Auth stores the anonymous
  session in localStorage. Clearing cookies/site data loses it. The user
  starts as a fresh anonymous user on next visit. Once Google auth lands in
  Phase 6, this stops being an issue.
- **`requireRole` works from day one:** Anonymous users get the "owner" role
  automatically when their household is created in `getOrCreateUser`. The
  permission helper enforces correctly without any auth UI.
- **No env vars needed for Phase 1:** Anonymous auth needs no OAuth credentials.
  First env var setup happens in Phase 6.

---

## Verification Checklist (Phase 1 End)

Before moving to Phase 2:

- [ ] `pnpm add convex` ran, `convex/` folder created at repo root
- [ ] `.env.local` has `VITE_CONVEX_URL`
- [ ] `convex/schema.ts` defines all 8 tables with indexes
- [ ] `convex/_generated/api.ts` regenerates on file save
- [ ] `src/main.tsx` wraps app with `ConvexProvider` + `ConvexAuthProvider`
- [ ] App boots with no auth UI — anonymous sign-in happens silently
- [ ] Convex dashboard shows a `users` row after first app load
- [ ] Convex dashboard shows a `households` row linked to that user
- [ ] Convex dashboard shows 9 `categories` rows for that household
- [ ] Convex dashboard shows a `householdMembers` row (role: "owner")
- [ ] `useCurrentUser()` returns the user document
- [ ] `useHousehold()` returns the household document
- [ ] `pnpm check:fix` passes
- [ ] `pnpm build` passes
