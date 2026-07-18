# Pantri — Web App Implementation Plan

A household pantry inventory and shopping list web app. Real-time sync across devices, household collaboration, recipe-to-list conversion. Built with React + Convex + Bricolage Grotesk wordmark.

## Problem

Households lose pantry visibility. Shopping lists scatter across texts, notes, and memory. Recipes require re-entering ingredients into lists each time. Pantri unifies all three in one real-time, collaborative space.

## Tech Stack

**Frontend**
- React 18 + Vite + TypeScript
- Tailwind CSS + NativeWind principles (utility-first, no custom components)
- react-hook-form + Zod (forms + validation)
- React Router v6 (routing)
- Framer Motion (animations, transitions)
- @hugeicons/react (icon system)
- Bricolage Grotesk + Plus Jakarta Sans (via Google Fonts)

**Backend**
- Convex (database, auth, server functions, real-time subscriptions)
- Convex Auth (Google OAuth via AuthSession, fully custom UI)

**Hosting & Auth**
- Vercel (frontend)
- Convex Cloud (backend) — free tier

---

## Data Model (Convex Schema)

Validate and refine with `npx convex codegen`.

```
users
  id: string (from Convex Auth)
  displayName: string
  avatar: string (URL or initials fallback)

households
  id: string (primary key)
  name: string
  ownerId: string (ref users.id)
  createdAt: number (timestamp)

householdMembers
  id: string (primary key)
  householdId: string (ref households.id)
  userId: string (ref users.id)
  role: "owner" | "editor" | "viewer"
  joinedAt: number (timestamp)

invites
  id: string (primary key)
  householdId: string (ref households.id)
  code: string (random alphanumeric, unique)
  role: "owner" | "editor" | "viewer"
  createdBy: string (userId)
  expiresAt: number (timestamp, default +7 days)
  usedBy: string | null (userId, null until claimed)

categories
  id: string (primary key)
  householdId: string (ref households.id)
  name: string
  emoji: string (emoji character, e.g. "🥛")
  color: string (hex, e.g. "#1D9E75")
  isDefault: boolean
  order: number (for sorting)

pantryItems
  id: string (primary key)
  householdId: string (ref households.id)
  name: string
  emoji: string (per-item emoji, e.g. "🧀")
  categoryId: string (ref categories.id)
  amount: number (current stock)
  unit: string | null (null → count, set → amount; "mL", "g", "kg", "oz", "lb", "tbsp", "tsp")
  threshold: number (minimum quantity before auto-adding to restock list)
  autoRestock: boolean (default true — gates auto-add to restock list when low)
  expiryDate: number | null (timestamp)
  addedAt: number (timestamp)
  addedBy: string (userId)

shoppingLists
  id: string (primary key)
  householdId: string (ref households.id)
  name: string
  type: "restock" | "custom"
  groupBy: "category" | "aisle"
  createdAt: number (timestamp)
  archivedAt: number | null (null if active — only set on custom lists; restock list never archives)

listItems
  id: string (primary key)
  listId: string (ref shoppingLists.id)
  name: string
  categoryId: string | null (ref categories.id)
  amount: number | null
  unit: string | null
  ticked: boolean
  tickedAt: number | null (timestamp when ticked — drives tick-to-bottom sort + re-low untick)
  origin: "auto" | "recipe" | "manual" (auto = from low-stock, recipe = pushed from recipe, manual = user-added)
  pantryItemId: string | null (ref pantryItems.id, links to pantry for stock sync + auto-remove)
  recipeId: string | null (links to source recipe)

recipes
  id: string (primary key)
  householdId: string (ref households.id)
  name: string
  baseServings: number
  createdAt: number (timestamp)
  createdBy: string (userId)

recipeIngredients
  id: string (primary key)
  recipeId: string (ref recipes.id)
  name: string
  amount: number | null
  unit: string | null
  categoryId: string | null (ref categories.id)
```

---

## Authentication Flow

### Login (Google-only)

1. User lands on `/login`
2. Taps "Continue with Google"
3. OAuth window → Google signs in
4. Convex Auth creates session
5. User is authenticated, redirect to `/pantry`

### Signup (first-time Google login)

1. User lands on `/` (redirect to `/login` if not authed)
2. Taps "Continue with Google" → OAuth
3. Convex Auth checks if user exists
4. If new: create user record + auto-create household + default categories + owner membership + restock list (always exists, never archives)
5. Redirect to `/pantry` (onboarded)

### Join Household (invite link)

1. Owner generates invite from `/settings/household` → Convex mutation creates `invites` row
2. Owner shares link: `https://pantri.app/join?invite=xk92p`
3. Invitee clicks link (landing page if not logged in, or direct join if logged in)
4. If not logged in: "Continue with Google" → lands on `/join?invite=xk92p`
5. If logged in: join screen validates code, previews household, "Confirm join" button
6. Convex mutation validates code, creates `householdMembers` row with invite's role, marks invite as used
7. Invitee lands in `/pantry` (now part of household)

---

## Role-Based Access Control

Implement via `requireRole()` helper in Convex mutations. Called at the top of every write operation.

```typescript
// convex/auth.ts
export const requireRole = (
  userRole: "owner" | "editor" | "viewer",
  action: "read" | "write" | "admin"
): boolean => {
  const permissions = {
    owner: ["read", "write", "admin"],
    editor: ["read", "write"],
    viewer: ["read"],
  }
  return permissions[userRole].includes(action)
}
```

**Permissions by role:**
- **Owner**: full read/write, manage members, manage household settings, delete household
- **Editor**: read/write pantry/lists/recipes, cannot manage members or settings
- **Viewer**: read-only, can tick shopping list items

UI hides controls for lower roles, but backend enforces all mutations.

---

## Module 1: Pantry (Inventory)

### Data Operations

**Query: getPantryItems(householdId)**
- Returns all pantry items for household, scoped to authenticated user's household
- Filters: by category, by search term, by low-stock status
- Includes derived fields: daysUntilExpiry, isExpired, isLowStock

**Mutation: addPantryItem(item)**
- Input: name, categoryId, emoji, amount, unit, threshold, autoRestock, expiryDate
- Creates pantry item record
- If `autoRestock === true` and `amount <= threshold`, auto-add to restock list (see "Restock list semantics" in `docs/plans/schema-review.md`)
- Role-check: editor+

**Mutation: editPantryItem(id, updates)**
- Updates item fields (including `autoRestock` toggle)
- Recomputes low-stock status — if stock crossed threshold in either direction, syncs the restock list (auto-add when newly low, auto-remove when recovered, only for unticked auto-added rows)
- Role-check: editor+

**Mutation: deletePantryItem(id)**
- Removes item and associated list items (auto-added rows in the restock list)
- Role-check: editor+

**Mutation: updateStock(id, newAmount)**
- Quick +/- stock update
- Auto-syncs the restock list per the rules in `schema-review.md` § Restock list semantics:
  - If newly low (`autoRestock && newAmount <= threshold && not already in restock list unticked`) → auto-add
  - If recovered (`origin: "auto" && unticked && newAmount >= threshold`) → auto-remove
- Role-check: editor+

**Mutation: addMultiplePantryItems(items)**
- Bulk add for grocery hauls (fieldarray form)
- Role-check: editor+

### Routes

**`/pantry`** (root tab)
- Dashboard: total items count, low stock count, expiring soon count
- Item list with inline +/- buttons, visual progress bar per item
- Category filter pills (via bottom sheet)
- Search input
- Top bar: Pantri logo left, search/bell/avatar right

**`/pantry/add`** (modal)
- Multi-item form (useFieldArray)
- Each item: name, emoji, category dropdown, stock input, unit input (optional), threshold input, "Auto-add to restock list when low" toggle (default on), expiry date picker
- "+ Add another item" button to append empty form
- "Cancel" and "Save all items" buttons

**`/pantry/:id/edit`** (modal)
- Pre-filled form (single item)
- All fields editable (including the autoRestock toggle)
- Delete button at bottom
- "Cancel" and "Save" buttons

### Components

- `PantryDashboard` — stats cards, empty state
- `PantryList` — virtualized list of items with actions
- `PantryItem` — single item card with +/- buttons, stock bar
- `AddPantryModal` — multi-item fieldarray form
- `EditPantryModal` — single item edit form

---

## Module 2: Shopping Lists

### Data Operations

**Query: getShoppingLists(householdId)**
- Returns restock list (always exists, always active) + all custom lists, sorted by active/archived
- Includes item counts, progress % (ticked/total)

**Query: getListDetail(listId)**
- Returns list + all items, grouped by category or aisle per `groupBy` setting
- Includes item origin tags (auto/recipe/manual)
- Sorts unticked items first (addedAt desc), ticked items second (tickedAt desc) — see "Restock list semantics" in `docs/plans/schema-review.md`

**Mutation: createCustomList(name, groupBy)**
- Creates new list of type "custom"
- Role-check: editor+

**Mutation: addListItem(listId, item)**
- Input: name, categoryId?, amount?, unit?, pantryItemId? (if from pantry)
- Creates list item (origin: "manual")
- Role-check: editor+

**Mutation: addListItemsFromRecipe(listId, recipeId, servingMultiplier)**
- Fetches recipe ingredients, scales by multiplier, merges into list (if ingredient name exists, sum amounts)
- Tags each item with recipeId and origin: "recipe"
- Role-check: editor+

**Mutation: toggleListItem(itemId, ticked)**
- Tick → `ticked: true`, `tickedAt: <now>` — item slides to bottom (line-through + check + 60% opacity)
- Untick → `ticked: false`, `tickedAt: null` — item returns to top
- If ticked, `pantryItemId` is set, and the household preference "Auto-update pantry on tick" is on: increment pantry stock by the suggested restock qty
- If the item goes low again after being ticked (re-low), the existing ticked row is un-ticked and bumped to top — no duplicate row inserted
- Role-check: viewer+ (viewers can tick)

**Mutation: deleteListItem(itemId)**
- Role-check: editor+

**Mutation: archiveList(listId)**
- Sets archivedAt timestamp
- **Custom lists only** — the restock list cannot be archived
- Role-check: editor+

**Mutation: unarchiveList(listId)**
- Clears archivedAt
- Custom lists only
- Role-check: editor+

**Mutation: clearTickedItems(listId)**
- Deletes all rows where `ticked === true`
- Works on both restock and custom lists — quick cleanup without archiving
- Role-check: editor+

**No cron** — the restock list is self-maintaining via the auto-add / auto-remove rules wired into `updateStock` and `editPantryItem` (see `schema-review.md` § Restock list semantics). The list lives forever, never archives, reflects current pantry state in real time.

### Routes

**`/lists`** (root tab)
- Restock list card pinned at top (always visible, always active)
- Custom lists below (active first, archived collapsed)
- Each list card shows: name, item count, progress bar, grouped-by indicator
- "New list" button (top right)
- Top bar: Lists, search, + New button

**`/lists/:id`** (detail screen, stack)
- List name + groupBy setting (top)
- Items grouped by category or aisle
- Unticked items first (addedAt desc), ticked items second (tickedAt desc) with line-through + check + 60% opacity
- Each item: checkbox, name, amount/unit, origin tag (auto/recipe/manual)
- Item count + progress bar
- Inline "add item" input at bottom
- Three-dot menu (custom lists): rename, change groupBy, archive/unarchive, clear ticked, delete
- Three-dot menu (restock list): rename, change groupBy, clear ticked — no archive/delete (always lives)
- Back arrow nav

**New List Modal**
- Name input
- GroupBy toggle (category / aisle)
- "Create" button

### Components

- `ListsRoot` — grid/list of list cards
- `ListCard` — summary view with progress
- `ListDetail` — grouped items, tick-off, inline add
- `ListItemRow` — single item with checkbox + context menu

---

## Module 3: Recipes

### Data Operations

**Query: getRecipes(householdId)**
- Returns all recipes for household
- Includes ingredient counts

**Query: getRecipeDetail(recipeId)**
- Returns recipe + all ingredients

**Mutation: createRecipe(name, baseServings, ingredients)**
- Input: ingredients as { name, amount?, unit?, categoryId? }[]
- Role-check: editor+

**Mutation: editRecipe(recipeId, updates)**
- Updates name, baseServings, ingredients array
- Role-check: editor+

**Mutation: deleteRecipe(recipeId)**
- Role-check: editor+

**Mutation: duplicateRecipe(recipeId)**
- Clones recipe with " copy" suffix

### Routes

**`/recipes`** (root tab)
- Recipe cards in grid (2-column on desktop, 1 on mobile)
- Each card: name, ingredient count, "Push to list" button
- Search input
- "New recipe" button (top right)
- Top bar: Recipes, search, + New button

**`/recipes/new`** (modal)
- Name input
- Base servings number input
- Ingredient list builder (fieldarray)
  - Each ingredient: name, amount, unit dropdown, category dropdown
  - Drag to reorder (via dnd-kit or react-beautiful-dnd)
  - "Remove ingredient" button
- "+ Add ingredient" button
- "Cancel" and "Save recipe" buttons

**`/recipes/:id/edit`** (modal)
- Same form as create, pre-filled
- Delete button at bottom

**`/recipes/:id/push`** (modal, 3-step flow)
1. **Adjust servings**: number input, live scaled preview below
   - Shows original quantities struck through, new quantities bold
   - "Next" button
2. **Choose list**: dropdown of existing lists or "Create new list"
   - If new: inline name input
   - "Next" button
3. **Confirm**: summary of ingredients to be added
   - Callout any duplicates that will merge
   - "Confirm" button (close modal, show success toast)

### Components

- `RecipeCards` — grid view
- `RecipeCard` — summary view with actions
- `RecipeForm` — create/edit form with fieldarray + drag reorder
- `PushFlow` — 3-step modal with step indicator

---

## Module 4: Settings & Household

### Data Operations

**Query: getUserProfile(userId)**
- Returns user displayName, avatar

**Query: getHouseholdProfile(householdId)**
- Returns household name, owner info, member count, creation date

**Query: getHouseholdMembers(householdId)**
- Returns all members with roles
- Role-check: household member

**Query: getHouseholdCategories(householdId)**
- Returns all categories sorted by order, with isDefault flag

**Mutation: editProfile(displayName, avatar)**
- Updates user record
- No role check (self)

**Mutation: editHouseholder(householdId, name)**
- Updates household name
- Role-check: owner

**Mutation: changeMemberRole(householdId, userId, newRole)**
- Role-check: owner

**Mutation: removeMember(householdId, userId)**
- Deletes householdMembers record
- Role-check: owner (cannot remove self)

**Mutation: generateInvite(householdId, role, expiryDays)**
- Creates invites record with random code
- Returns invite URL
- Role-check: owner

**Mutation: addCategory(householdId, name, emoji, color)**
- Creates category record
- Role-check: owner

**Mutation: editCategory(categoryId, name, emoji, color)**
- Updates category
- Role-check: owner

**Mutation: deleteCategory(categoryId)**
- Deletes category, resets all items/lists that reference it to null/default
- Role-check: owner

**Mutation: reorderCategories(categoryIds)**
- Updates order field for array of categories
- Role-check: owner

**Mutation: leaveHousehold(householdId, userId)**
- Removes user from household (self-action)
- Prevents owner from leaving without transferring ownership

### Routes

**`/settings`** (root tab)
- Profile section: avatar, name, email, "Edit profile" link
- Household section: household name, member count, "Manage household" link
- Preferences (household-level):
  - "Auto-update pantry on tick" toggle (default off) — when on, ticking a list item with a linked `pantryItemId` increments pantry stock by the suggested restock qty
  - Notifications toggle (post-MVP)
- Danger zone: "Leave household" button
- Top bar: Settings, clean header

**`/settings/profile`** (modal)
- Editable: displayName input
- Avatar picker (placeholder with initials fallback, or upload via gravatar/placeholder service)
- "Cancel" and "Save" buttons

**`/settings/household`** (stack screen)
- Household name + edit pencil icon (inline edit modal)
- Member list: name, role, role dropdown (owner only), remove button (owner only)
- Invite section: role selector, "Generate invite" button, copy link button
- Invite expiry countdown
- Danger zone: "Delete household" (owner only, with confirmation)
- Back arrow nav

**`/settings/categories`** (stack screen)
- Category list (drag to reorder)
- Each category: emoji, name, color swatch, edit/delete buttons (owner only)
- "+ Add category" button (owner only)
- Back arrow nav

**Add/Edit Category Modal**
- Name input
- Emoji picker (curated grid, searchable — see `docs/plans/schema-review.md` § [DECISION 1])
- Color picker (9-color palette)
- "Cancel" and "Save" buttons

### Components

- `SettingsRoot` — profile + household + preferences cards
- `ProfileForm` — name edit + avatar
- `HouseholdProfile` — info + members list + invite generator
- `MemberRow` — member name + role dropdown (owner only) + remove
- `CategoryList` — drag-reorder list with actions
- `CategoryForm` — name, emoji, color pickers

---

## Navigation Architecture

**Root Layout**
- Auth check: if no user, redirect to `/login`
- If user exists but no household membership, redirect to `/onboard` or household selector (future)
- Otherwise render tabbed layout

**Tab Layout** (`/(tabs)`)
- Bottom tab bar (or top tab nav on desktop): Pantry, Lists, Recipes, Settings
- Shared header with logo + contextual actions
- Active tab renders its screen stack

**Per-Tab Stacks**
- Pantry: `/pantry` (root) → `/pantry/add`, `/pantry/:id/edit` (modals)
- Lists: `/lists` (root) → `/lists/:id` (stack) → new list modal
- Recipes: `/recipes` (root) → `/recipes/new`, `/recipes/:id/edit`, `/recipes/:id/push` (modals)
- Settings: `/settings` (root) → `/settings/profile`, `/settings/household`, `/settings/categories` (stacks)

**Auth Routes** (outside tabs)
- `/login` — Google OAuth button
- `/join?invite=...` — invite acceptance flow

---

## Implementation Stages

### Stage 0 — Project Foundation
1. Initialize Vite + React + TypeScript + Tailwind
2. Set up project structure (components, hooks, pages, utils, types)
3. Install and configure dependencies:
   - react-hook-form, zod, @hookform/resolvers
   - @hugeicons/react, motion
   - convex, @convex-dev/auth
4. Set up Convex project (`npx convex dev`)
5. Configure Google OAuth in Convex Auth
6. Create root layout with auth check + tab navigation skeleton

### Stage 1 — Auth & Households
7. Implement Convex Auth mutation + Convex Auth Query
8. Build `/login` screen (Google OAuth button)
9. Implement signup logic (auto-create household + default categories)
10. Define Convex schema: users, households, householdMembers, categories, invites
11. Build `/settings/household` screen (household info, member list, invite generator)
12. Implement `/join?invite=...` flow (validate invite, create membership)
13. Build `/settings/profile` screen (name/avatar edit)
14. Add sign out button to settings

### Stage 2 — Pantry Module
15. Define Convex schema: pantryItems
16. Implement Convex queries: getPantryItems (with filters/search)
17. Implement Convex mutations: addPantryItem, editPantryItem, deletePantryItem, updateStock, addMultiplePantryItems
18. Build `/pantry` root screen (dashboard stats + item list + search/filter)
19. Build `PantryItem` component (card with +/- stock, progress bar, expiry indicator)
20. Build `/pantry/add` modal (multi-item fieldarray form with React Hook Form)
21. Build `/pantry/:id/edit` modal (single-item form)
22. Implement auto low-stock detection (mutation checks stock vs threshold, auto-adds to restock list)
23. Polish: expiry warnings (3-day, expired states), empty state, animations

### Stage 3 — Lists Module
24. Define Convex schema: shoppingLists, listItems
25. Implement Convex mutations: createCustomList, addListItem, toggleListItem, archiveList (custom only), clearTickedItems
26. No cron — the restock list self-maintains via pantry mutations (see `docs/plans/schema-review.md` § Restock list semantics)
27. Build `/lists` root screen (restock list card + custom list grid)
28. Build `ListCard` component (summary with progress bar)
29. Build `/lists/:id` detail screen (grouped items, tick-to-bottom sort, inline add)
30. Implement grouping: by category or by aisle (UI dropdown to change)
31. Build "new list" modal
32. Polish: tick animations, progress bar animations, empty state

### Stage 4 — Recipes Module
33. Define Convex schema: recipes, recipeIngredients
34. Implement Convex queries: getRecipes, getRecipeDetail
35. Implement Convex mutations: createRecipe, editRecipe, deleteRecipe, duplicateRecipe
36. Build `/recipes` root screen (recipe cards grid)
37. Build `/recipes/new` modal (form + fieldarray for ingredients + drag reorder via dnd-kit)
38. Build `/recipes/:id/edit` modal (same form, pre-filled)
39. Build `/recipes/:id/push` modal (3-step flow: servings → list choice → confirm)
40. Implement ingredient merging logic (if ingredient exists in target list, sum amounts)
41. Polish: empty state, ingredient drag animations

### Stage 5 — Settings & Household Management
42. Build `/settings/categories` screen (drag-reorder list with add/edit/delete)
43. Build category add/edit modal (name, icon picker, color picker)
44. Implement role management (owner can change/remove members)
45. Implement permission checks: UI hides editor/viewer controls, backend enforces
46. Build danger zone: delete household (owner only, with confirmation)
47. Build "leave household" button (non-owner)

### Stage 6 — Polish & UX
48. Empty states for all modules (empty pantry, empty lists, empty recipes)
49. Toast notifications for actions (item added, list archived, etc.)
50. Confirm dialogs for destructive actions (delete, leave household)
51. Loading states on async operations
52. Animations: page transitions, list reordering, tick-off, progress fills
53. Responsive design: tablet/desktop layout adjustments
54. Dark mode toggle (CSS variables already support it)
55. Accessibility: ARIA labels, keyboard nav, focus management

### Stage 7 — Deploy
56. Build for production (`npm run build`)
57. Deploy frontend to Vercel (connect GitHub repo, auto-deploy on push)
58. Verify Convex is deployed (free tier covers household use)
59. Test entire flow: auth, add items, invite member, sync across tabs/windows
60. Set up error tracking (Sentry, LogRocket, or similar — optional)

---

## Key Implementation Details

### Real-time Sync

Use Convex subscriptions in React hooks:

```typescript
const items = useQuery(api.pantry.getPantryItems, { householdId })
```

This automatically updates when data changes on the backend. No polling, no manual refetching.

### Forms & Validation

React Hook Form + Zod for all forms:

```typescript
const schema = z.object({
  name: z.string().min(1, 'Item name required'),
  emoji: z.string().optional(),
  categoryId: z.string(),
  amount: z.number().min(0),
  unit: z.string().nullable().optional(), // null → count, set → amount
  threshold: z.number().min(0),
  autoRestock: z.boolean().default(true),
  expiryDate: z.string().nullable().optional(),
})

const { register, handleSubmit, watch } = useForm({
  resolver: zodResolver(schema),
})
```

### Fieldarray (Multi-item Add)

React Hook Form's `useFieldArray`:

```typescript
const { fields, append, remove } = useFieldArray({
  control,
  name: 'items',
})

// Map over fields, each can be independently removed
```

### Drag Reorder

Use `dnd-kit` for ingredient reorder in recipe form:

```typescript
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'

// Wrap ingredient list in DndContext, use useSortable hook per item
```

### Role Enforcement

Every mutation validates user role server-side:

```typescript
export const editPantryItem = mutation({
  args: { id: v.id('pantryItems'), updates: v.object({...}) },
  handler: async (ctx, args) => {
    const user = await ctx.auth.getUserIdentity()
    const member = await ctx.db
      .query('householdMembers')
      .withIndex('by_user', q => q.eq('userId', user.sub))
      .first()
    
    if (!requireRole(member.role, 'write')) {
      throw new Error('Unauthorized')
    }
    
    // proceed with mutation
  }
})
```

### Auto Low-Stock → Restock List

When stock is updated, sync the restock list per the rules in
`docs/plans/schema-review.md` § Restock list semantics:

```typescript
export const updateStock = mutation({
  handler: async (ctx, args) => {
    const item = await ctx.db.get(args.id)
    const newAmount = args.newAmount
    
    // Update stock
    await ctx.db.patch(args.id, { amount: newAmount })

    // Find the household's active restock list
    const restockList = await ctx.db
      .query('shoppingLists')
      .filter(q => q.and(
        q.eq(q.field('householdId'), item.householdId),
        q.eq(q.field('type'), 'restock'),
        q.eq(q.field('archivedAt'), null)
      ))
      .first()
    
    // Find any existing unticked auto-added row for this pantry item
    const existing = await ctx.db
      .query('listItems')
      .filter(q => q.and(
        q.eq(q.field('listId'), restockList._id),
        q.eq(q.field('pantryItemId'), item.id),
        q.eq(q.field('origin'), 'auto'),
      ))
      .first()

    // Auto-add when newly low (and autoRestock enabled, and not already on the list unticked)
    if (item.autoRestock && newAmount <= item.threshold && !existing) {
      await ctx.db.insert('listItems', {
        listId: restockList._id,
        name: item.name,
        categoryId: item.categoryId,
        amount: item.threshold - newAmount + 1, // buy enough to clear threshold + 1 unit buffer
        unit: item.unit,
        ticked: false,
        tickedAt: null,
        origin: 'auto',
        pantryItemId: item.id,
        recipeId: null,
        addedAt: Date.now(),
      })
    }

    // Auto-remove when recovered (only the unticked auto-added row — ticked rows are historical)
    if (existing && existing.ticked === false && newAmount >= item.threshold) {
      await ctx.db.delete(existing._id)
    }

    // Re-low after tick: un-tick the existing ticked row and bump to top (no duplicate)
    if (item.autoRestock && newAmount <= item.threshold && existing && existing.ticked === true) {
      await ctx.db.patch(existing._id, { ticked: false, tickedAt: null })
    }
  }
})
```

### Ingredient Merging (Recipe → List)

When pushing recipe to list, merge ingredient quantities:

```typescript
export const addListItemsFromRecipe = mutation({
  handler: async (ctx, args) => {
    const recipe = await ctx.db.get(args.recipeId)
    const ingredients = await ctx.db
      .query('recipeIngredients')
      .filter(q => q.eq(q.field('recipeId'), args.recipeId))
      .collect()
    
    for (const ingredient of ingredients) {
      const scaledAmount = ingredient.amount * args.servingMultiplier
      
      // Check if ingredient name already exists in list
      const existing = await ctx.db
        .query('listItems')
        .filter(q => q.and(
          q.eq(q.field('listId'), args.listId),
          q.eq(q.field('name'), ingredient.name)
        ))
        .first()
      
      if (existing) {
        // Merge: sum quantities
        await ctx.db.patch(existing._id, {
          amount: (existing.amount || 0) + scaledAmount,
        })
      } else {
        // Add new item
        await ctx.db.insert('listItems', {
          listId: args.listId,
          name: ingredient.name,
          categoryId: ingredient.categoryId,
          amount: scaledAmount,
          unit: ingredient.unit,
          ticked: false,
          tickedAt: null,
          origin: 'recipe',
          recipeId: args.recipeId,
          pantryItemId: null,
          addedAt: Date.now(),
        })
      }
    }
  }
})
```

---

## Default Categories (Seed Data)

On household creation, auto-insert:

```
Grains (emoji: 🌾, color: #D2B48C)
Proteins (emoji: 🥩, color: #C85432)
Dairy (emoji: 🥛, color: #E8F4F8)
Produce (emoji: 🥬, color: #7CB342)
Condiments (emoji: 🍶, color: #8D6E63)
Snacks (emoji: 🍪, color: #FFB74D)
Beverages (emoji: ☕, color: #42A5F5)
Cleaning (emoji: 🧼, color: #90CAF9)
Personal Care (emoji: 🧴, color: #CE93D8)
```

---

## Error Handling & Validation

- Zod validates all form inputs client-side
- Convex mutations validate server-side (role checks, data validation)
- Toast notifications for errors, success, and info states
- Graceful fallbacks for failed queries (empty lists, disabled buttons)

---

## Accessibility

- ARIA labels on buttons and form fields
- Keyboard navigation (Tab, Enter, Escape)
- Focus rings on interactive elements
- Semantic HTML (form, fieldset, label)
- Color contrast meets WCAG AA (verified in dark/light modes)

---

## Future (Post-MVP)

- Push notifications (low stock, expiry reminders)
- Multi-household support per user
- Barcode scanning for add-to-pantry
- Expense tracking (cost per item, household budget)
- Meal planning (select recipes, auto-generate shopping list)
- Recipe ratings & favorites
- Activity feed (who added what, when)
- Dark mode toggle
- Offline mode (Convex client already supports)
