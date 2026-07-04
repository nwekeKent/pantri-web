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
- @tabler/icons-react (icon system)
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
  icon: string (tabler icon name)
  color: string (hex, e.g. "#1D9E75")
  isDefault: boolean
  order: number (for sorting)

pantryItems
  id: string (primary key)
  householdId: string (ref households.id)
  name: string
  categoryId: string (ref categories.id)
  qtyType: "count" | "amount"
  amount: number (current stock)
  unit: string | null (if amount: "mL", "g", "kg", "oz", "lb", "tbsp", "tsp")
  threshold: number (minimum quantity before auto-adding to restock list)
  expiryDate: number | null (timestamp)
  addedAt: number (timestamp)
  addedBy: string (userId)

shoppingLists
  id: string (primary key)
  householdId: string (ref households.id)
  name: string
  type: "monthly" | "custom"
  groupBy: "category" | "aisle"
  createdAt: number (timestamp)
  archivedAt: number | null (null if active)

listItems
  id: string (primary key)
  listId: string (ref shoppingLists.id)
  name: string
  categoryId: string | null (ref categories.id)
  amount: number | null
  unit: string | null
  ticked: boolean
  autoAdded: boolean (true if from low-stock, false if manual or from recipe)
  pantryItemId: string | null (ref pantryItems.id, links to pantry for stock sync)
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
4. If new: create user record + auto-create household + default categories + owner membership
5. Redirect to `/pantry` (onboarded)

### Join Household (invite link)

1. Owner generates invite from `/settings/household` → Convex mutation creates `invites` row
2. Owner shares link: `https://pantri.app/join?code=xk92p`
3. Invitee clicks link (landing page if not logged in, or direct join if logged in)
4. If not logged in: "Continue with Google" → lands on `/join?code=xk92p`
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
- Input: name, categoryId, qtyType, amount, unit, threshold, expiryDate
- Creates pantry item record
- If amount ≤ threshold, auto-add to monthly restock list
- Role-check: editor+

**Mutation: editPantryItem(id, updates)**
- Updates item fields
- Recomputes low-stock status
- Role-check: editor+

**Mutation: deletePantryItem(id)**
- Removes item and associated list items
- Role-check: editor+

**Mutation: updateStock(id, newAmount)**
- Quick +/- stock update
- If newAmount ≤ threshold and not already in list, auto-add to restock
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
- Each item: name, category dropdown, qty type toggle, stock input, threshold input, expiry date picker
- "+ Add another item" button to append empty form
- "Cancel" and "Save all items" buttons

**`/pantry/:id/edit`** (modal)
- Pre-filled form (single item)
- All fields editable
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
- Returns monthly list (always exists) + all custom lists, sorted by active/archived
- Includes item counts, progress % (ticked/total)

**Query: getListDetail(listId)**
- Returns list + all items, grouped by category or aisle per `groupBy` setting
- Includes item origin tags (auto/recipe/manual)

**Mutation: createCustomList(name, groupBy)**
- Creates new list of type "custom"
- Role-check: editor+

**Mutation: addListItem(listId, item)**
- Input: name, categoryId?, amount?, unit?, pantryItemId? (if from pantry)
- Creates list item
- Role-check: editor+

**Mutation: addListItemsFromRecipe(listId, recipeId, servingMultiplier)**
- Fetches recipe ingredients, scales by multiplier, merges into list (if ingredient name exists, sum amounts)
- Tags each item with recipeId
- Role-check: editor+

**Mutation: toggleListItem(itemId, ticked)**
- Marks item as ticked/unticked
- If ticked and pantryItemId exists and user setting allows auto-update pantry: decrement pantry stock
- Role-check: viewer+

**Mutation: deleteListItem(itemId)**
- Role-check: editor+

**Mutation: archiveList(listId)**
- Sets archivedAt timestamp
- Role-check: editor+

**Mutation: unarchiveList(listId)**
- Clears archivedAt
- Role-check: editor+

**Cron: resetMonthlyList (runs monthly, e.g. 1st of month)**
- Archives current monthly list if exists
- Creates new monthly list
- Finds all pantry items with stock ≤ threshold and adds to new monthly list

### Routes

**`/lists`** (root tab)
- Monthly list card pinned at top (always visible)
- Custom lists below (active first, archived collapsed)
- Each list card shows: name, item count, progress bar, grouped-by indicator
- "New list" button (top right)
- Top bar: Lists, search, + New button

**`/lists/:id`** (detail screen, stack)
- List name + groupBy setting (top)
- Items grouped by category or aisle
- Each item: checkbox, name, amount/unit, origin tag (auto/recipe/manual)
- Item count + progress bar
- Inline "add item" input at bottom
- Three-dot menu: rename, change groupBy, archive/unarchive, delete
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

**Mutation: addCategory(householdId, name, icon, color)**
- Creates category record
- Role-check: owner

**Mutation: editCategory(categoryId, name, icon, color)**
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
- Preferences: toggles for notifications, auto-update pantry on tick, etc.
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
- Each category: icon, name, color swatch, edit/delete buttons (owner only)
- "+ Add category" button (owner only)
- Back arrow nav

**Add/Edit Category Modal**
- Name input
- Icon picker (dropdown of tabler icons)
- Color picker (9-color palette)
- "Cancel" and "Save" buttons

### Components

- `SettingsRoot` — profile + household + preferences cards
- `ProfileForm` — name edit + avatar
- `HouseholdProfile` — info + members list + invite generator
- `MemberRow` — member name + role dropdown (owner only) + remove
- `CategoryList` — drag-reorder list with actions
- `CategoryForm` — name, icon, color pickers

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
- `/join?code=...` — invite acceptance flow

---

## Implementation Stages

### Stage 0 — Project Foundation
1. Initialize Vite + React + TypeScript + Tailwind
2. Set up project structure (components, hooks, pages, utils, types)
3. Install and configure dependencies:
   - react-router-v6, react-hook-form, zod
   - @tabler/icons-react, framer-motion
   - Convex SDK
4. Set up Convex project (`npx convex dev`)
5. Configure Google OAuth in Convex Auth
6. Create root layout with auth check + tab navigation skeleton

### Stage 1 — Auth & Households
7. Implement Convex Auth mutation + Convex Auth Query
8. Build `/login` screen (Google OAuth button)
9. Implement signup logic (auto-create household + default categories)
10. Define Convex schema: users, households, householdMembers, categories, invites
11. Build `/settings/household` screen (household info, member list, invite generator)
12. Implement `/join?code=...` flow (validate code, create membership)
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
25. Implement Convex mutations: createCustomList, addListItem, toggleListItem, archiveList, etc.
26. Implement cron: resetMonthlyList (auto-create new list on 1st of month)
27. Build `/lists` root screen (monthly list card + custom list grid)
28. Build `ListCard` component (summary with progress bar)
29. Build `/lists/:id` detail screen (grouped items, tick-off, inline add)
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
  categoryId: z.string(),
  qtyType: z.enum(['count', 'amount']),
  amount: z.number().positive(),
  unit: z.string().optional(),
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

### Auto Low-Stock

When stock is updated, check if it now ≤ threshold and add to monthly list:

```typescript
export const updateStock = mutation({
  handler: async (ctx, args) => {
    const item = await ctx.db.get(args.id)
    const newAmount = args.newAmount
    
    // Update stock
    await ctx.db.patch(args.id, { amount: newAmount })
    
    // Check if low stock
    if (newAmount <= item.threshold) {
      const monthlyList = await ctx.db
        .query('shoppingLists')
        .filter(q => q.and(
          q.eq(q.field('householdId'), item.householdId),
          q.eq(q.field('type'), 'monthly'),
          q.eq(q.field('archivedAt'), null)
        ))
        .first()
      
      // If not already in list, add it
      const exists = await ctx.db
        .query('listItems')
        .filter(q => q.eq(q.field('pantryItemId'), item.id))
        .first()
      
      if (!exists) {
        await ctx.db.insert('listItems', {
          listId: monthlyList._id,
          name: item.name,
          categoryId: item.categoryId,
          amount: item.threshold - newAmount, // suggest buying to threshold
          unit: item.unit,
          ticked: false,
          autoAdded: true,
          pantryItemId: item.id,
        })
      }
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
          autoAdded: false,
          recipeId: args.recipeId,
          pantryItemId: null,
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
Grains (icon: ti-grain, color: #D2B48C)
Proteins (icon: ti-meat, color: #C85432)
Dairy (icon: ti-milk, color: #E8F4F8)
Produce (icon: ti-leaf, color: #7CB342)
Condiments (icon: ti-bottle, color: #8D6E63)
Snacks (icon: ti-cookie, color: #FFB74D)
Beverages (icon: ti-glass-full, color: #42A5F5)
Cleaning (icon: ti-soap, color: #90CAF9)
Personal Care (icon: ti-bath, color: #CE93D8)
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
