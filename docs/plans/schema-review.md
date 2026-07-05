# Pantri — Schema Review

Audit the **planned** schema (`pantri-web-plan.md` § Data Model) against the
**actual** feature types under `src/features/*/types.ts`. Surface decisions
and recommend a locked schema for `convex/schema.ts`.

The goal: get every open question answered before `convex/schema.ts` is
written. Schema refactors after features are wired are expensive.

---

## How to read this doc

Each section covers one table:

- **Plan** — what `pantri-web-plan.md` says
- **Actual** — what the feature types in code say today
- **Divergence** — the delta, if any
- **Decision needed** — explicit question for you to answer
- **Recommendation** — my default if you don't override

Decisions are tagged `[DECISION N]` so we can resolve them as a checklist.

---

## Cross-cutting decisions

These decisions affect multiple tables.

### [DECISION 1] Emoji vs icon for visual representation

- **Plan:** categories use `icon: string` (tabler icon name) + `color: string`
- **Actual:** categories use `emoji: string` + `color: string`; pantry items
  use `emoji: string` for per-item visuals
- **Context:** We already decided to use emojis (more alive, no HugeIcons
  free-tier coverage gaps). The plan doc still references "tabler icon name"
  as the field but we want emojis.
- **Recommendation:** Replace `icon` with `emoji` on `categories`. Add
  `emoji` to `pantryItems` so each item gets its own emoji (🥛 for milk, 🧀
  for cheese). Remove the `icon: string` field entirely.

### [DECISION 2] Timestamps (number) vs ISO date strings

- **Plan:** `expiryDate: number | null` (timestamp), `createdAt: number`
- **Actual:** `expiryDate: string | null` (ISO date like "2025-01-20"),
  `createdAt: string`
- **Context:** Convex's native timestamp type is `v.number()` (epoch ms). ISO
  strings work but lose Convex's range-query efficiency (can't easily query
  "expiring in 3 days" with string comparison).
- **Recommendation:** Use `v.number()` for all timestamps. Frontend formats
  via a `formatDate()` util in `lib/utils.ts`. The current `string` types in
  the feature files will be updated during Phase 2 migration — they're mock
  types, not the source of truth.

### [DECISION 3] Denormalization — cache category fields on items?

- **Plan:** `listItems` reference `categoryId: string | null` only; no cached
  name/color.
- **Actual:** `listItems` cache `categoryName`, `categoryColor`,
  `recipeName`. `recipeIngredients` also cache `categoryName`,
  `categoryColor` (see `new-recipe-sheet.tsx:27-38`).
- **Context:** The form sheet pre-populates these caches. Caching means a
  category rename doesn't auto-propagate to old list items. Not caching means
  every list query joins to `categories` to render colors.
- **Recommendation:** **Don't cache.** Reference `categoryId: Id<"categories">
  | null` only. The `categories` query runs alongside `listItems` in the
  lists page and a tiny in-memory map joins them. This keeps renames atomic
  and shrinks the list item payload. The current UI cached these to avoid
  plumbing — that goes away with proper hooks.

### [DECISION 4] `autoAdded: boolean` vs `origin: "auto" | "recipe" | "manual"`

- **Plan:** `listItems.autoAdded: boolean` (true if from low-stock, false if
  manual or from recipe)
- **Actual:** `listItems.origin: "auto" | "recipe" | "manual"` — see
  `list-item-row.tsx:14-24`. The UI needs three-way origin tags ("Auto",
  "Recipe" badges, no badge for manual). A boolean can't distinguish "from
  recipe" from "from manual".
- **Recommendation:** **Use `origin: "auto" | "recipe" | "manual"`.**
  Replace the bool. The UI already needs the three-way distinction.

### [DECISION 5] `qtyType: "count" | "amount"` on pantry items

- **Plan:** `pantryItems.qtyType: "count" | "amount"` — toggles the form
  between unit-less count and unit-bearing amount.
- **Actual:** No such field. `PantryItem.amount: number` + `unit: string |
  null`. If `unit` is null, the row renders as a count; if it's set, it's an
  amount.
- **Context:** The `qtyType` toggle complicates the form for marginal value
  — the unit field being null already encodes "count".
- **Recommendation:** **Drop `qtyType`.** Derive it from `unit`: null → count,
  set → amount. Simpler schema, simpler form, identical UX.

### [DECISION 6] Added-by audit fields

- **Plan:** `pantryItems.addedBy: string` (userId), `recipes.createdBy:
  string` (userId)
- **Actual:** No audit fields in the mock types.
- **Context:** Future "activity feed" feature (post-MVP) needs to attribute
  adds/edits to users. If we don't capture this from day one, we lose it for
  everything created before the activity feed ships.
- **Recommendation:** **Keep `addedBy` on pantry items and `createdBy` on
  recipes.** Cheap to capture (we have the userId from `requireRole`), expensive
  to backfill. Also add `updatedBy` and `updatedAt` on pantry items for the
  activity feed? My vote: just `addedBy` for now; add `updatedBy` when the
  activity feed lands. — **[DECISION 6b: just `addedBy`, or also `updatedBy`?**

### [DECISION 7] Restock list as a `type` (was: "monthly")

- **Plan:** `shoppingLists.type: "monthly" | "custom"` — one table, the
  monthly list is just a row with `type: "monthly"`.
- **Actual:** Same — `ShoppingList.type: "monthly" | "custom"`.
- **Context:** We dropped the monthly cron entirely (per [DECISION 15]).
  The list is no longer tied to a monthly cycle — it's a live, self-
  maintaining restock queue. The "monthly" name is misleading because
  households shop weekly, biweekly, or as-needed.
- **Recommendation:** **Rename `"monthly"` → `"restock"`.** One table, one
  type field — `type: "restock" | "custom"`. The restock list always exists,
  never archives. Custom lists keep archive. See **Restock list semantics**
  section for the full behavior.

### [DECISION 8] `groupBy: "category" | "aisle"`

- **Plan and Actual:** Agreed — both have it.
- **Context:** "Aisle" is a grouping mode we never built. Currently the code
  only groups by `categoryName` (see the deleted `_groupBy` param on
  `groupItems`). Aisle would require each category to have an `aisle: string`
  field so categories can be bucketed into aisles (e.g. "Produce", "Dairy"
  both → "Fresh" aisle).
- **Recommendation:** **Keep `groupBy: "category" | "aisle"` on
  `shoppingLists`** (forward-compatible) but **don't add an `aisle` field to
  `categories` yet**. Group-by-aisle becomes a post-MVP feature that we'll add
  to the schema when we ship the UI. For now, if `groupBy === "aisle"`,
  group by category — they look identical until aisle exists.

---

## Per-table audit

The cross-cutting decisions above inform these recommendations.

### `users`

- **Plan:** `id`, `displayName`, `avatar` (URL or initials fallback)
- **Actual:** Not in feature types yet (no settings feature built)
- **Divergence:** None
- **Recommendation:**
  ```ts
  users: defineTable({
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
  })
    .index("email", ["email"])
    .index("phone", ["phone"])
  ```
  The `users` table must include all `authTables` fields to satisfy Convex
  Auth. Application code looks up users via `getAuthUserId(ctx)` (returns
  `_id`), so `tokenIdentifier` is no longer needed. The `name` field is
  optional per Convex Auth but always populated by the Anonymous provider
  profile callback (`"Anonymous"`).

### `households`

- **Plan:** `id`, `name`, `ownerId`, `createdAt`
- **Actual:** Not in feature types
- **Divergence:** None
- **Recommendation:**
  ```ts
  households: defineTable({
    name: v.string(),
    ownerId: v.id("users"),
    createdAt: v.number(),
  }).index("by_owner", ["ownerId"])
  ```
- **Open:** None — straightforward.

### `householdMembers`

- **Plan:** `id`, `householdId`, `userId`, `role`, `joinedAt`
- **Actual:** Not in feature types
- **Divergence:** None
- **Recommendation:**
  ```ts
  householdMembers: defineTable({
    householdId: v.id("households"),
    userId: v.id("users"),
    role: v.union(
      v.literal("owner"),
      v.literal("editor"),
      v.literal("viewer"),
    ),
    joinedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_household", ["householdId"])
  ```
- **Open:** None.

### `invites`

- **Plan:** `id`, `householdId`, `code`, `role`, `createdBy`, `expiresAt`,
  `usedBy`
- **Actual:** Not in feature types
- **Divergence:** None
- **Recommendation:**
  ```ts
  invites: defineTable({
    householdId: v.id("households"),
    code: v.string(),                              // 16-char alphanumeric, unique
    role: v.union(
      v.literal("editor"),
      v.literal("viewer"),                        // never "owner" via invite
    ),
    createdBy: v.id("users"),
    createdAt: v.number(),
    expiresAt: v.number(),                         // default +7 days, mutation enforces
    usedBy: v.optional(v.id("users")),            // null until claimed
    usedAt: v.optional(v.number()),                // audit
  })
    .index("by_code", ["code"])
    .index("by_household", ["householdId"])
  ```
- **Open:** [DECISION 10] Add `usedAt`? My vote: yes — cheap audit, helps
  debug "why is this invite marked used?".

### `categories`

- **Plan:** `id`, `householdId`, `name`, `icon` (tabler name), `color`,
  `isDefault`, `order`
- **Actual:** `PantryCategory { id, name, emoji, color, items[] }` — no
  `householdId`, no `isDefault`, no `order` (mock data, household implicit)
- **Divergence:** Decided in [DECISION 1] — `emoji` replaces `icon`. The
  mock lacks household-scoping fields because mock data is single-household.
- **Recommendation:**
  ```ts
  categories: defineTable({
    householdId: v.id("households"),
    name: v.string(),
    emoji: v.string(),                  // replaces "icon: tabler name" per DECISION 1
    color: v.string(),                   // hex, e.g. "#1D9E75"
    isDefault: v.boolean(),              // seed-time flag, prevents deletion
    order: v.number(),
  })
    .index("by_household", ["householdId"])
    .index("by_household_order", ["householdId", "order"])
  ```
- **Open:** None — covered by [DECISION 1].

### `pantryItems`

- **Plan:** `id`, `householdId`, `name`, `categoryId`, `qtyType`, `amount`,
  `unit`, `threshold`, `expiryDate`, `addedAt`, `addedBy`
- **Actual:** `PantryItem { id, name, amount, unit, threshold, expiryDate
  (string), emoji }`
- **Divergence:** Multiple — see cross-cutting decisions. Also need a new
  `autoRestock` field to gate which items auto-add to the restock list (per
  the **Restock list semantics** section below).
- **Recommendation:**
  ```ts
  pantryItems: defineTable({
    householdId: v.id("households"),
    name: v.string(),
    emoji: v.optional(v.string()),       // DECISION 1: per-item emoji
    categoryId: v.id("categories"),
    // DECISION 5: drop qtyType — derive from unit being null
    amount: v.number(),
    unit: v.optional(v.string()),        // null → count, set → amount
    threshold: v.number(),
    autoRestock: v.boolean(),            // NEW — gate for auto-add to restock list (default true)
    expiryDate: v.optional(v.number()),  // DECISION 2: epoch ms, not ISO string
    addedAt: v.number(),
    addedBy: v.id("users"),              // DECISION 6: audit
  })
    .index("by_household", ["householdId"])
    .index("by_household_category", ["householdId", "categoryId"])
  ```
- **Open:** [DECISION 6b] — add `updatedAt` / `updatedBy`? My vote: defer to
  activity feed.

### `shoppingLists`

- **Plan:** `id`, `householdId`, `name`, `type`, `groupBy`, `createdAt`,
  `archivedAt`
- **Actual:** `ShoppingList { id, name, type, groupBy, createdAt (string),
  archivedAt (string|null), items[] }`
- **Divergence:** Mock uses string timestamps (covered by [DECISION 2]).
  Type renamed per [DECISION 7] / [DECISION 16].
- **Recommendation:**
  ```ts
  shoppingLists: defineTable({
    householdId: v.id("households"),
    name: v.string(),
    type: v.union(v.literal("restock"), v.literal("custom")),  // DECISION 16: "monthly" → "restock"
    groupBy: v.union(
      v.literal("category"),
      v.literal("aisle"),
    ),                                    // DECISION 8: keep, ignore "aisle" until built
    createdAt: v.number(),
    archivedAt: v.optional(v.number()),    // only set on custom lists; restock list never archives (DECISION 15)
  })
    .index("by_household", ["householdId"])
    .index("by_household_type", ["householdId", "type"])
  ```
- **Open:** None.

### `listItems`

- **Plan:** `id`, `listId`, `name`, `categoryId`, `amount`, `unit`,
  `ticked`, `autoAdded`, `pantryItemId`, `recipeId`
- **Actual:** `ListItem { id, name, categoryId, categoryName (cache),
  categoryColor (cache), amount, unit, ticked, origin, recipeName? (cache) }`
- **Divergence:** Plan uses `autoAdded: boolean`; actual uses
  `origin: "auto"|"recipe"|"manual"`. Plan doesn't have the cached fields;
  actual has them.
- **Recommendation:**
  ```ts
  listItems: defineTable({
    listId: v.id("shoppingLists"),
    name: v.string(),
    categoryId: v.optional(v.id("categories")),  // DECISION 3: don't cache name/color
    amount: v.optional(v.number()),
    unit: v.optional(v.string()),
    ticked: v.boolean(),
    tickedAt: v.optional(v.number()),            // DECISION 11 — drives tick-to-bottom sort + re-low untick
    origin: v.union(                              // DECISION 4: replace autoAdded bool
      v.literal("auto"),
      v.literal("recipe"),
      v.literal("manual"),
    ),
    pantryItemId: v.optional(v.id("pantryItems")),  // for stock sync on tick + restock auto-remove
    recipeId: v.optional(v.id("recipes")),          // origin: "recipe" trail
    addedAt: v.number(),                            // audit
    addedBy: v.optional(v.id("users")),             // audit (DECISION 12)
  })
    .index("by_list", ["listId"])
    .index("by_pantryItem", ["pantryItemId"])        // for "is this pantry item already in any list?"
  ```
- **Open:** All resolved — see Restock list semantics section below for how
  `ticked`, `tickedAt`, and `origin` drive list behavior.

### `recipes`

- **Plan:** `id`, `householdId`, `name`, `baseServings`, `createdAt`,
  `createdBy`
- **Actual:** `Recipe { id, name, baseServings, ingredients[], createdAt }`
- **Divergence:** No `imageUrl` field (we deferred recipe images). Mock
  doesn't have household scoping.
- **Recommendation:**
  ```ts
  recipes: defineTable({
    householdId: v.id("households"),
    name: v.string(),
    baseServings: v.number(),
    // imageUrl: v.optional(v.string()),  // DEFERRED — add when recipe images ship
    createdAt: v.number(),
    createdBy: v.id("users"),
  })
    .index("by_household", ["householdId"])
    .index("by_household_created", ["householdId", "createdAt"])
  ```
- **Open:** None — confirming recipe images stay deferred.

### `recipeIngredients`

- **Plan:** `id`, `recipeId`, `name`, `amount`, `unit`, `categoryId`
- **Actual:** `RecipeIngredient { id, name, amount, unit, categoryId,
  categoryName (cache), categoryColor (cache), order }`
- **Divergence:** Need `order` field for drag-reorder (the form already uses
  it — see `new-recipe-sheet.tsx:36`). Don't cache category fields (per
  [DECISION 3]).
- **Recommendation:**
  ```ts
  recipeIngredients: defineTable({
    recipeId: v.id("recipes"),
    name: v.string(),
    amount: v.optional(v.number()),
    unit: v.optional(v.string()),
    categoryId: v.optional(v.id("categories")),
    order: v.number(),                            // NEW — drag reorder
  }).index("by_recipe", ["recipeId"])
  ```

---

## Summary of decisions to confirm

| # | Decision | Default |
|---|---|---|
| 1 | Replace `icon` with `emoji` on categories; add `emoji` to pantry items | yes |
| 2 | Use `v.number()` for all timestamps, not ISO strings | yes |
| 3 | Don't cache `categoryName`/`categoryColor` on items — join at render time | yes |
| 4 | Replace `autoAdded: boolean` with `origin: "auto"\|"recipe"\|"manual"` | yes |
| 5 | Drop `qtyType` — derive from `unit` being null | yes |
| 6 | Keep `addedBy` on pantryItems, `createdBy` on recipes | yes |
| 6b | Add `updatedBy`/`updatedAt` on pantryItems now? | defer to activity feed |
| 7 | Restock list as a `type` on shoppingLists (renamed from "monthly") | yes |
| 8 | Keep `groupBy: "category"\|"aisle"` but don't build aisle grouping yet | yes |
| 9 | Rename `users.displayName` → `users.name` | yes |
| 10 | Add `invites.usedAt` audit field | yes |
| 11 | Add `listItems.tickedAt` | yes |
| 12 | Add `listItems.addedBy` per-row audit | yes (cheap, helps activity feed) |
| 13 | Restock list = "Restock Queue" model (tick-to-bottom, auto-add/remove by stock) | approved |
| 14 | "Auto-update pantry on tick" = household preference toggle, default off | approved |
| 15 | Drop monthly cron entirely; restock list is always-live, never archived | approved |
| 16 | Rename `type: "monthly" \| "custom"` → `type: "restock" \| "custom"` | approved |
| 17 | Custom lists keep archive/unarchive; restock list does not | approved |

Decisions 1-12 confirmed earlier. Decisions 13-17 confirmed via the
Restock list semantics discussion. The schema below reflects all 17.

---

## Restock list semantics

The restock list (formerly "monthly list") is a **live, self-maintaining
restock queue**. It always exists, never archives, and reflects the current
state of the pantry. This section locks the behavior so the mutations in
Phase 2/3 are unambiguous.

### Lifecycle

- **Auto-created on signup** — `getOrCreateUser` creates exactly one
  restock list per household (type: `"restock"`, archivedAt: null).
- **Always exists** — there is exactly one active restock list per
  household at any time. It never archives (per [DECISION 15]).
- **Never archived** — the restock list has no archive mutation. Custom
  lists keep archive/unarchive (per [DECISION 17]).

### Auto-add trigger (`updateStock` / `addPantryItem` mutations)

An item is auto-added to the restock list when **all** are true:

1. `pantryItem.autoRestock === true`
2. `pantryItem.amount <= pantryItem.threshold`
3. The item is **not already** in the restock list as an unticked row with
   `origin: "auto"` and matching `pantryItemId` (no duplicates)

Auto-add inserts a `listItem` with:
- `origin: "auto"`
- `pantryItemId` set to the pantry item
- `ticked: false`, `tickedAt: null`
- Suggested amount: `threshold - amount + 1` (buy enough to clear threshold
  plus one unit of buffer — mutation finalizes the exact formula)

### Auto-remove trigger (`updateStock` mutation)

An auto-added row is **removed** from the restock list when **all** are true:

1. `listItem.origin === "auto"`
2. `listItem.ticked === false` (still on the list, not yet bought)
3. `pantryItem.amount >= pantryItem.threshold` (stock recovered — someone
   gave you milk, you bought it out-of-band, etc.)

Ticked auto-added rows are **never auto-removed** — "you bought it" is a
historical fact for the cycle. They stay until `clearTickedItems` or manual
delete.

### Tick behavior ("tick-to-bottom")

When a user ticks an item:

- `listItem.ticked: true`, `listItem.tickedAt: <now>`
- Visually slides to the bottom of the list. Style: line-through, check
  icon, 60% opacity.
- If the household preference "Auto-update pantry on tick" is **on** (per
  [DECISION 14], default off), and `listItem.pantryItemId` is set, the
  mutation increments pantry stock by the suggested restock qty.

### Untick behavior ("untick-to-top")

When a user unticks an item:

- `listItem.ticked: false`, `listItem.tickedAt: null`
- Returns to the top of the list.

### Re-low after tick (no duplicate rule)

When an item goes low again **after** the user already ticked it this cycle:

- Find the existing ticked row with `origin: "auto"` and matching
  `pantryItemId` in the active restock list.
- Un-tick it (set `ticked: false`, clear `tickedAt`) and bump to top.
- Do **not** insert a duplicate row.
- The `tickedAt` history is overwritten — we accept this for the magic
  feel. Activity feed (post-MVP) can capture tick events separately if
  needed.

### Manual and recipe items

- `origin: "manual"` rows: stay in the list until ticked + cleared, or
  manually deleted. Stock changes do **not** auto-remove them.
- `origin: "recipe"` rows: same — stay until ticked + cleared or deleted.
  Pantry stock is irrelevant.

### Sort order

The query returns items; the page sorts client-side:

```
[unticked items, sorted by addedAt descending — newest first]
[ticked items, sorted by tickedAt descending — most recently bought first]
```

No new index needed — the existing `by_list` index covers it.

### `clearTickedItems(listId)` mutation

A separate mutation (available on both restock and custom lists) that
deletes all rows where `ticked === true`. Quick cleanup without archiving
the list. Wired to a "Clear ticked items" entry in the list detail menu.

### Cron

**None.** The monthly cron is dropped entirely (per [DECISION 15]). The
restock list self-maintains via the add/remove/tick rules above.

---

## Final locked schema (pending approval)

This is what I'll write to `convex/schema.ts` once you approve the
decisions above. Compact reference.

```ts
// convex/schema.ts

export default defineSchema({
  ...authTables,
  users: defineTable({
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
  })
    .index("email", ["email"])
    .index("phone", ["phone"]),

  households: defineTable({
    name: v.string(),
    ownerId: v.id("users"),
    createdAt: v.number(),
  }).index("by_owner", ["ownerId"]),

  householdMembers: defineTable({
    householdId: v.id("households"),
    userId: v.id("users"),
    role: v.union(
      v.literal("owner"),
      v.literal("editor"),
      v.literal("viewer"),
    ),
    joinedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_household", ["householdId"]),

  invites: defineTable({
    householdId: v.id("households"),
    code: v.string(),
    role: v.union(v.literal("editor"), v.literal("viewer")),
    createdBy: v.id("users"),
    createdAt: v.number(),
    expiresAt: v.number(),
    usedBy: v.optional(v.id("users")),
    usedAt: v.optional(v.number()),
  })
    .index("by_code", ["code"])
    .index("by_household", ["householdId"]),

  categories: defineTable({
    householdId: v.id("households"),
    name: v.string(),
    emoji: v.string(),
    color: v.string(),
    isDefault: v.boolean(),
    order: v.number(),
  })
    .index("by_household", ["householdId"])
    .index("by_household_order", ["householdId", "order"]),

  pantryItems: defineTable({
    householdId: v.id("households"),
    name: v.string(),
    emoji: v.optional(v.string()),
    categoryId: v.id("categories"),
    amount: v.number(),
    unit: v.optional(v.string()),
    threshold: v.number(),
    autoRestock: v.boolean(),            // NEW — gate for auto-add to restock list (default true)
    expiryDate: v.optional(v.number()),
    addedAt: v.number(),
    addedBy: v.id("users"),
  })
    .index("by_household", ["householdId"])
    .index("by_household_category", ["householdId", "categoryId"]),

  shoppingLists: defineTable({
    householdId: v.id("households"),
    name: v.string(),
    type: v.union(v.literal("restock"), v.literal("custom")),  // RENAMED from "monthly"
    groupBy: v.union(v.literal("category"), v.literal("aisle")),
    createdAt: v.number(),
    archivedAt: v.optional(v.number()),     // only set on custom lists; restock never archives
  })
    .index("by_household", ["householdId"])
    .index("by_household_type", ["householdId", "type"]),

  listItems: defineTable({
    listId: v.id("shoppingLists"),
    name: v.string(),
    categoryId: v.optional(v.id("categories")),
    amount: v.optional(v.number()),
    unit: v.optional(v.string()),
    ticked: v.boolean(),
    tickedAt: v.optional(v.number()),
    origin: v.union(v.literal("auto"), v.literal("recipe"), v.literal("manual")),
    pantryItemId: v.optional(v.id("pantryItems")),
    recipeId: v.optional(v.id("recipes")),
    addedAt: v.number(),
    addedBy: v.optional(v.id("users")),
  })
    .index("by_list", ["listId"])
    .index("by_pantryItem", ["pantryItemId"]),

  recipes: defineTable({
    householdId: v.id("households"),
    name: v.string(),
    baseServings: v.number(),
    createdAt: v.number(),
    createdBy: v.id("users"),
  })
    .index("by_household", ["householdId"])
    .index("by_household_created", ["householdId", "createdAt"]),

  recipeIngredients: defineTable({
    recipeId: v.id("recipes"),
    name: v.string(),
    amount: v.optional(v.number()),
    unit: v.optional(v.string()),
    categoryId: v.optional(v.id("categories")),
    order: v.number(),
  }).index("by_recipe", ["recipeId"]),
})
```

---

## What happens after approval

1. I update `docs/plans/convex-setup.md` to reference this exact schema (the
   "Schema refinements" section) and drop the cron + monthly reset sections.
2. I update `pantri-web-plan.md` § Data Model to match the locked schema
   (replace `icon` → `emoji`, drop `qtyType`, `autoAdded` → `origin`,
   `type: "monthly"` → `type: "restock"`, add `autoRestock`, drop cron,
   add `clearTickedItems` mutation).
3. Phase 1 of `convex-setup.md` proceeds — install Convex, write this
   schema to `convex/schema.ts`, ship anonymous auth.
4. The feature `types.ts` files get updated during their respective phase
   migrations (Phase 2 pantry, etc.) — they're mock types and will inherit
   from `convex/_generated` where possible.

The household preferences table ("Auto-update pantry on tick" toggle, per
[DECISION 14]) will be added when Phase 5 (Settings) lands. Phase 1's
schema locks the core 8 tables; preferences ship as a small addition in a
later phase.