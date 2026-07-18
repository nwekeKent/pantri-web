# Pantri — Architecture

## Overview

Pantri uses a feature-based architecture. Code is organised by product domain (pantry, lists, recipes, settings) rather than by technical role (components, hooks, utils). Each feature is self-contained — it owns its pages, components, hooks, and types. Features do not import from each other except through explicitly shared surfaces.

---

## Folder Structure

```
src/
├── main.tsx
├── app.tsx                        # Central router — all routes defined here
│
├── components/
│   ├── ui/                        # Stateless, reusable UI primitives
│   │   └── index.ts               # Barrel — re-exports all UI primitives
│   └── layouts/                   # App-level layout shells
│       └── index.ts
│
├── features/
│   ├── auth/
│   │   └── index.ts
│   ├── pantry/
│   │   └── index.ts
│   ├── lists/
│   │   └── index.ts
│   ├── recipes/
│   │   └── index.ts
│   └── settings/
│       └── index.ts
│
├── store/                         # Zustand stores — global UI state
│   ├── sheet-store.ts             # Controls which sheet/modal is open
│   ├── toast-store.ts             # Toast notification queue
│   └── index.ts
│
├── convex/                        # Backend — queries, mutations, schema
├── hooks/                         # Global hooks used across features
│   └── index.ts
├── lib/                           # Utilities, constants, shared validation
│   └── index.ts
└── types/                         # Global TypeScript types
    └── index.ts
```

---

## Barrel Files (index.ts)

Every folder has an `index.ts` that re-exports its contents. This keeps import paths short and consistent regardless of internal file structure.

```ts
// components/ui/index.ts
export { Button } from './button'
export { Input } from './input'
export { Sheet } from './sheet'
export { Badge } from './badge'
export { ProgressBar } from './progress-bar'
export { Avatar } from './avatar'
export { Toast } from './toast'
export { Spinner } from './spinner'
```

```ts
// features/pantry/index.ts
export { PantryPage } from './pages/pantry-page'
export { CategoryPage } from './pages/category-page'
// Only export what other parts of the app legitimately need.
// Internal components and hooks are not exported from the feature barrel.
```

Imports always go through the barrel:

```ts
// Good
import { Button, Input, Sheet } from '@/components/ui'
import { PantryPage } from '@/features/pantry'

// Avoid — reaches into internals, brittle
import { Button } from '@/components/ui/button'
```

---

## File Naming

All files use lowercase with words separated by hyphens. The named export inside the file remains PascalCase for components and camelCase for hooks.

| File | Export |
|---|---|
| `category-card.tsx` | `export function CategoryCard()` |
| `use-pantry-items.ts` | `export function usePantryItems()` |
| `pantry-page.tsx` | `export function PantryPage()` |
| `sheet-store.ts` | `export const useSheetStore` |
| `types.ts` | various types |
| `index.ts` | barrel re-exports |

---

## Layer Definitions

### `components/ui/`

Pure presentational components. No data fetching, no Convex queries, no business logic. They receive props and render UI. Completely reusable across any feature.

**Rules**
- No imports from `features/`
- No imports from `convex/`
- No imports from `store/`
- No state beyond local UI state
- Props-driven only
- **Must be used everywhere** — `features/`, `pages/`, and `components/layouts/` must import `Input`, `Select`, `Button`, `Textarea`, etc. from `components/ui/` rather than writing raw `<input>`, `<select>`, `<button>`, or `<textarea>` elements directly. This ensures consistent styling, accessibility, focus rings, and disabled states across the app.

**Contents**
```
ui/
├── button.tsx
├── input.tsx
├── select.tsx
├── sheet.tsx          # Single component — handles dialogs and bottom sheets
├── badge.tsx
├── progress-bar.tsx
├── avatar.tsx
├── toast.tsx
├── spinner.tsx
├── divider.tsx
└── index.ts
```

**Sheet component**

One component handles all overlay surfaces via a `variant` prop:

- `variant="sheet"` — slides up from bottom, drag handle, swipe to dismiss. Used for forms, pickers, multi-step flows.
- `variant="dialog"` — small centered overlay, no drag handle, backdrop click to dismiss. Used for confirmation dialogs only.

Both variants share the same open/onClose API. The sheet component itself is a dumb primitive — it does not know which sheet is open. That is managed by the sheet store.

---

### `components/layouts/`

App-level structural wrappers. Know about routing and auth state. Do not know about any feature's data or business logic.

**Contents**
```
layouts/
├── root-layout.tsx    # Auth check — redirects unauthenticated users to /login
├── tab-layout.tsx     # Bottom tab navigation + shared header shell
├── logo-header.tsx    # Header for root tab screens — Pantri logo + contextual actions
├── stack-header.tsx   # Header for child screens — back arrow + title + action
└── index.ts
```

---

### `store/`

Zustand stores for global UI state. Not for server state (that lives in Convex subscriptions) and not for form state (that lives in React Hook Form). Only for UI state that needs to be read or written from multiple disconnected parts of the tree.

**`sheet-store.ts`**

Controls which sheet or dialog is currently open. Any component or hook anywhere in the app can open a sheet without prop drilling.

```ts
type SheetName =
  | 'add-items'
  | 'new-list'
  | 'add-to-list'
  | 'push-to-list'
  | 'new-recipe'
  | 'edit-recipe'
  | 'edit-profile'
  | 'add-category'
  | 'invite-member'
  | 'category-filter'
  | 'move-category'
  | 'confirm-delete'
  | 'confirm-leave'
  | 'confirm-remove-member'
  | null

interface SheetStore {
  activeSheet: SheetName
  sheetProps: Record<string, unknown>   // data passed to the active sheet
  open: (sheet: SheetName, props?: Record<string, unknown>) => void
  close: () => void
}

export const useSheetStore = create<SheetStore>((set) => ({
  activeSheet: null,
  sheetProps: {},
  open: (sheet, props = {}) => set({ activeSheet: sheet, sheetProps: props }),
  close: () => set({ activeSheet: null, sheetProps: {} }),
}))
```

A `<SheetManager />` component in the root layout listens to `activeSheet` and renders the correct sheet component. This means sheets are never mounted in the component tree of the feature that triggers them — they live at the root, always available.

```ts
// Open from anywhere — a hook, a component, a mutation callback
const { open } = useSheetStore()
open('add-items', { categoryId: 'abc123' })
open('confirm-delete', { itemId: 'xyz', itemName: 'Cheddar cheese' })
```

**`toast-store.ts`**

Queue of toast notifications. Triggered from mutation callbacks, not from component render.

```ts
interface Toast {
  id: string
  message: string
  variant: 'success' | 'error' | 'info'
}

interface ToastStore {
  toasts: Toast[]
  add: (message: string, variant?: Toast['variant']) => void
  remove: (id: string) => void
}
```

**`index.ts`** — barrel re-exports both stores.

---

### `features/`

Each feature folder follows the same internal structure:

```
features/[feature]/
├── pages/             # Route-level components — one per route
│   └── index.ts
├── components/        # UI components scoped to this feature
│   └── index.ts
├── api/               # Backend hooks — Convex queries, mutations, computed stats
│   └── index.ts
├── hooks/             # Form hooks — react-hook-form, local UI state
│   └── index.ts
├── types.ts           # TypeScript types owned by this feature
└── index.ts           # Public barrel — only exports what other layers need
```

**Rules**
- A feature imports from `components/ui/`, `store/`, `lib/`, `hooks/`, `types/`, and `convex/`
- A feature does not import from another feature's internals
- Cross-feature shared components (e.g. `add-to-list-sheet` used by pantry and recipes) live in the feature that conceptually owns the concept — lists owns it, other features import it via the lists barrel
- Pages are thin — they compose components and pass data down, they do not contain logic
- `api/` owns all data fetching and mutation calls (backend layer)
- `hooks/` owns form state and UI-only logic (frontend layer)
- Sheets are opened via `useSheetStore`, not via local `useState` passed as props

---

### Feature: `auth`

Handles sign in and household invite acceptance.

```
auth/
├── pages/
│   ├── login-page.tsx         # "Continue with Google" screen
│   ├── join-page.tsx          # Invite code acceptance — /join?invite=...
│   └── index.ts
├── components/
│   ├── google-sign-in-button.tsx
│   └── index.ts
├── hooks/
│   ├── use-auth.ts            # Current session, sign in, sign out
│   └── index.ts
├── types.ts
└── index.ts
```

---

### Feature: `pantry`

Household inventory. Category card grid on root, item list on category detail, inline item editing.

```
pantry/
├── pages/
│   ├── pantry-page.tsx        # Root — dashboard stats + category cards
│   ├── category-page.tsx      # Category detail — filtered item list
│   └── index.ts
├── components/
│   ├── dashboard-stats.tsx    # Total items / running low / out of stock counts
│   ├── category-card.tsx      # Card shown on pantry-page — preview + progress bar
│   ├── pantry-item.tsx        # Collapsed item row — name, qty, +/- buttons
│   ├── pantry-item-expanded.tsx # Inline edit state — expands in place
│   ├── add-items-sheet.tsx    # Multi-item add form (useFieldArray)
│   ├── stock-bar.tsx          # Visual stock level indicator
│   └── index.ts
├── api/                       # Backend hooks — Convex queries + mutations
│   ├── use-pantry-items.ts    # Query — all items + computed stats
│   ├── use-pantry-categories.ts # Query — category list
│   ├── use-add-items.ts       # Mutation — bulk add
│   ├── use-update-stock.ts    # Mutation — quick +/-
│   ├── use-edit-item.ts       # Mutation — update item fields
│   ├── use-delete-item.ts     # Mutation — delete + cleanup
│   ├── use-custom-units.ts    # Query + mutation — unit management
│   └── index.ts
├── hooks/                     # Form hooks — react-hook-form + local state
│   ├── use-add-items-form.ts  # Multi-item form state (useFieldArray)
│   ├── use-edit-item-form.ts  # Inline edit form state
│   └── index.ts
├── types.ts
└── index.ts
```

**Inline edit pattern**

Items do not open a modal to edit. Tapping the edit action on a `pantry-item` swaps it for `pantry-item-expanded` in place. The card grows downward to reveal all editable fields. Only one item can be in edit state at a time — tracked via local state in `category-page`. Saving or cancelling collapses back to `pantry-item`. The add sheet (`add-items-sheet`) is only for creating new items, opened via `useSheetStore().open('add-items')`.

---

### Feature: `lists`

Shopping lists. Monthly restock list auto-populated from pantry low stock. Custom lists created manually.

```
lists/
├── pages/
│   ├── lists-page.tsx         # Root — monthly list pinned + custom lists
│   ├── list-detail-page.tsx   # Single list — grouped items, tick-off
│   └── index.ts
├── components/
│   ├── list-card.tsx          # Summary card — name, progress, item count
│   ├── list-item.tsx          # Single list item row — checkbox, name, qty, origin tag
│   ├── new-list-sheet.tsx     # Create list — name + groupBy picker
│   ├── add-to-list-sheet.tsx  # List picker — exported, used by pantry + recipes
│   └── index.ts
├── hooks/
│   ├── use-lists.ts           # Query — all lists for household
│   ├── use-list-detail.ts     # Query — single list + items
│   ├── use-create-list.ts     # Mutation — create custom list
│   ├── use-toggle-item.ts     # Mutation — tick/untick, optional pantry stock sync
│   ├── use-archive-list.ts    # Mutation — archive completed list
│   └── index.ts
├── types.ts
└── index.ts
```

**Item origin tags**

Every list item carries an origin indicator visible in the UI:
- `auto` — added automatically from pantry low-stock detection
- `recipe` — pushed from a recipe via the push-to-list flow
- No tag — manually added by a user

---

### Feature: `recipes`

Ingredient lists with serving sizes. No cooking steps, no method, no photos.

```
recipes/
├── pages/
│   ├── recipes-page.tsx       # Root — recipe cards grid
│   └── index.ts
├── components/
│   ├── recipe-card.tsx        # Summary — name, ingredient count, push button
│   ├── recipe-form.tsx        # Shared form for create and edit
│   ├── ingredient-row.tsx     # Single draggable ingredient in form
│   ├── push-to-list-flow.tsx  # 3-step sheet: servings → list → confirm
│   └── index.ts
├── hooks/
│   ├── use-recipes.ts         # Query — all recipes for household
│   ├── use-recipe-detail.ts   # Query — single recipe + ingredients
│   ├── use-save-recipe.ts     # Mutation — create or update
│   ├── use-delete-recipe.ts   # Mutation — delete
│   ├── use-duplicate-recipe.ts # Mutation — clone with name suffix
│   ├── use-push-to-list.ts    # Mutation — scale + merge ingredients into list
│   └── index.ts
├── types.ts
└── index.ts
```

**Push to list flow**

Three steps inside a single sheet, opened via `useSheetStore().open('push-to-list', { recipeId })`:

1. Adjust servings — number input, quantities scale proportionally, originals struck through
2. Choose list — existing lists or create new inline
3. Confirm — summary of ingredients, duplicate merges called out explicitly

Ingredient merging: if an ingredient name already exists in the target list, quantities are summed rather than duplicated.

---

### Feature: `settings`

User profile, household management, member roles, categories, invite links.

```
settings/
├── pages/
│   ├── settings-page.tsx      # Root — profile card, household row, preferences
│   ├── household-page.tsx     # Household info, members list, invite generator
│   ├── categories-page.tsx    # Drag-reorder category list
│   └── index.ts
├── components/
│   ├── profile-form.tsx       # Inline edit — display name, avatar
│   ├── member-row.tsx         # Member name + role dropdown + remove button
│   ├── invite-generator.tsx   # Generate link, copy, expiry countdown
│   ├── category-list.tsx      # Drag-reorder list with edit/delete per item
│   ├── category-form.tsx      # Add/edit category — name, icon, color
│   └── index.ts
├── hooks/
│   ├── use-profile.ts         # Query + mutation — current user profile
│   ├── use-household.ts       # Query — household info
│   ├── use-members.ts         # Query + mutations — members, roles, remove
│   ├── use-invites.ts         # Mutation — generate invite, track expiry
│   ├── use-categories.ts      # Query + mutations — CRUD + reorder
│   └── index.ts
├── types.ts
└── index.ts
```

---

### `convex/`

All backend logic. Convex queries and mutations live here, not inside features. Features import from `convex/` — the dependency flows one way.

```
convex/
├── schema.ts              # Full database schema — all tables defined here
├── auth.ts                # Convex Auth config — Google OAuth provider
├── households.ts          # Household creation, invite generation, join flow
├── pantry.ts              # Pantry item queries and mutations
├── lists.ts               # Shopping list queries, mutations, monthly cron
├── recipes.ts             # Recipe queries and mutations
├── settings.ts            # Profile, member, category mutations
└── _generated/            # Auto-generated by Convex — do not edit
```

**Rules**
- Every mutation validates the caller's household membership and role before executing
- A shared `requireRole` helper is called at the top of every write mutation
- Queries are scoped to the caller's household — no query returns cross-household data
- The schema is the single source of truth — types flow from `convex/_generated/` into the app

Note: `convex/` does not have an `index.ts` barrel. Imports from Convex use the generated API object directly: `import { api } from '@/convex/_generated/api'`.

---

### `hooks/`

Hooks that are genuinely global — needed by multiple features or by layouts.

```
hooks/
├── use-current-user.ts    # Authenticated user identity + household membership
├── use-household.ts       # Current household context (id, name, role)
└── index.ts
```

Note: `use-toast` is not here — toast is triggered via `useToastStore` from `store/`.

---

### `lib/`

Pure utilities. No React, no Convex, no components.

```
lib/
├── utils.ts               # cn() for class merging, format-date(), format-qty()
├── constants.ts           # Unit options, default category definitions, role list
├── validations.ts         # Shared Zod schemas used across multiple features
└── index.ts
```

---

### `types/`

Global TypeScript types that do not belong to a single feature.

```
types/
├── index.ts               # Role enum, shared utility types, re-exports from convex/_generated
```

---

## Routing

All routes are defined in `app.tsx`. Pages are imported from their feature barrels.

```
/                          → redirect to /pantry if authed, /login if not
/login                     → auth — login-page
/join                      → auth — join-page

/pantry                    → pantry — pantry-page           (tab root)
/pantry/:categoryId        → pantry — category-page         (stack)

/lists                     → lists — lists-page             (tab root)
/lists/:listId             → lists — list-detail-page       (stack)

/recipes                   → recipes — recipes-page         (tab root)

/settings                  → settings — settings-page       (tab root)
/settings/household        → settings — household-page      (stack)
/settings/categories       → settings — categories-page     (stack)
```

Sheets and dialogs are not routes. They are opened via `useSheetStore` and rendered by `<SheetManager />` in the root layout.

---

## Data Flow

```
Convex Cloud
     │
     ▼
convex/*.ts  ─────────────────────── schema, queries, mutations
     │
     ▼
features/*/hooks/*.ts  ──────────── wrap queries/mutations, call useSheetStore/useToastStore
     │
     ▼
features/*/pages/*.ts  ──────────── compose components, pass data as props
     │
     ▼
features/*/components/*.ts  ──────── receive props, render UI, call useSheetStore to open sheets
     │
     ▼
components/ui/*.ts  ──────────────── receive props, render primitives

store/*.ts  ──────────────────────── read/written by any layer except convex/ and components/ui/
```

---

## State Management

| State type | Where it lives |
|---|---|
| Server state | Convex `useQuery` subscriptions — real-time, auto-updates |
| Form state | React Hook Form — local to each form component |
| Sheet / dialog open state | `useSheetStore` (Zustand) |
| Toast notifications | `useToastStore` (Zustand) |
| Which item is in inline edit | `useState` in the parent page component |
| Active filter pill | `useState` local to the list/page |
| Auth + household identity | Convex Auth hooks (`useConvexAuth`, `useQuery`) |

No other global state. If something doesn't fit these buckets, question whether it needs to be global at all.

---

## Naming Conventions

| Thing | Convention | Example |
|---|---|---|
| All files | kebab-case | `category-card.tsx` |
| Component exports | PascalCase | `export function CategoryCard()` |
| Hook files + exports | kebab-case file, camelCase export | `use-pantry-items.ts` → `usePantryItems` |
| Store files | kebab-case with `-store` suffix | `sheet-store.ts` |
| Convex files | kebab-case by domain | `pantry.ts` |
| Page files | kebab-case with `-page` suffix | `pantry-page.tsx` |
| Type files | `types.ts` per feature | `pantry/types.ts` |
| Constants | SCREAMING_SNAKE_CASE | `DEFAULT_CATEGORIES` |
| Barrel files | always `index.ts` | `index.ts` |
| CSS | Tailwind utility classes only — no custom class names |

---

## Key Constraints

- **No cross-feature imports into internals** — features import from each other's public barrel (`index.ts`) only, never from internal paths like `features/lists/components/add-to-list-sheet`
- **No logic in pages** — pages compose and pass props. Business logic belongs in hooks
- **No Convex calls in components** — only hooks call Convex. Components receive data as props
- **No sheets as routes** — all overlay surfaces are managed by `useSheetStore`, rendered by `<SheetManager />`
- **One Sheet component** — `components/ui/sheet.tsx` handles dialogs and bottom sheets via `variant` prop
- **Inline edit, not modal edit** — editing existing records happens inline. Sheets are for creating new records only
- **No local open/close state for sheets** — never `const [isOpen, setIsOpen] = useState(false)` for a sheet. Always `useSheetStore().open(...)` and `useSheetStore().close()`
