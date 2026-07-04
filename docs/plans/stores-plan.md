# Pantri — Stores Plan

Zustand stores manage global UI state only. They do not manage server state
(that is Convex), form state (that is React Hook Form), or local component
state (that is useState).

Install Zustand before starting:

```bash
pnpm install zustand
```

---

## Libraries

Pantri uses three separate libraries for overlay UI — each owns a distinct
surface type:

| Library | Surface | Used for |
|---|---|---|
| `@beui/bottom-sheet` | Slides up from bottom | All forms, pickers, multi-step flows |
| `shadcn <Dialog>` | Small centered overlay | Confirmation dialogs only |
| `@beui/animated-toast-stack` | Toast notifications | Mutation feedback, alerts |

Toasts are called directly — `toast.success()`, `toast.error()`,
`toast.promise()` — wherever they are needed. No store is required for toasts
because the library manages its own internal queue.

---

## Store Overview

Pantri has **one Zustand store**:

| Store | File | Purpose |
|---|---|---|
| Sheet store | `store/sheet-store.ts` | Controls which bottom sheet or dialog is open |

Do not create stores speculatively. If a second store becomes necessary during
feature development, add it then with the same documentation pattern.

---

## File Structure

```
src/store/
├── sheet-store.ts
└── index.ts           # Barrel — re-exports the store and its types
```

---

## Sheet Store

**File:** `src/store/sheet-store.ts`

Controls which sheet or dialog is currently open and what data it needs.
Any component or hook can open or close a sheet without prop drilling.

The store does not know or care which library renders the surface. That is
`SheetManager`'s job. The store only tracks a name and a props payload.

### Sheet names

Every sheet and dialog in the app is listed here as a union type. If a new
sheet is added during feature development, its name is added to this union
first, its props are documented below, and then it is registered in
`SheetManager`.

```ts
export type SheetName =
  // Pantry
  | 'add-items'              // Add multiple pantry items (fieldarray form)
  | 'confirm-delete-item'    // Confirm delete a pantry item

  // Lists
  | 'new-list'               // Create a custom shopping list
  | 'add-to-list'            // Pick a list to add an item to
  | 'category-filter'        // Filter pantry by category
  | 'confirm-archive-list'   // Confirm archive a list
  | 'confirm-delete-list'    // Confirm delete a list

  // Recipes
  | 'new-recipe'             // Create a new recipe
  | 'edit-recipe'            // Edit an existing recipe
  | 'push-to-list'           // 3-step push recipe to list flow
  | 'confirm-delete-recipe'  // Confirm delete a recipe

  // Settings
  | 'edit-profile'           // Edit display name and avatar
  | 'add-category'           // Add a new category
  | 'edit-category'          // Edit an existing category
  | 'invite-member'          // Generate household invite link
  | 'confirm-remove-member'  // Confirm remove a member
  | 'confirm-leave'          // Confirm leave household
  | 'confirm-delete-household' // Confirm delete household

  // Global
  | 'move-category'          // Reassign a pantry item to a different category
```

### Surface type per sheet name

`SheetManager` uses this mapping to decide whether to wrap a sheet name in
`@beui/bottom-sheet` or shadcn `<Dialog>`.

| Sheet name | Surface | Library |
|---|---|---|
| `add-items` | bottom sheet | `@beui/bottom-sheet` |
| `new-list` | bottom sheet | `@beui/bottom-sheet` |
| `add-to-list` | bottom sheet | `@beui/bottom-sheet` |
| `category-filter` | bottom sheet | `@beui/bottom-sheet` |
| `new-recipe` | bottom sheet | `@beui/bottom-sheet` |
| `edit-recipe` | bottom sheet | `@beui/bottom-sheet` |
| `push-to-list` | bottom sheet | `@beui/bottom-sheet` |
| `edit-profile` | bottom sheet | `@beui/bottom-sheet` |
| `add-category` | bottom sheet | `@beui/bottom-sheet` |
| `edit-category` | bottom sheet | `@beui/bottom-sheet` |
| `invite-member` | bottom sheet | `@beui/bottom-sheet` |
| `move-category` | bottom sheet | `@beui/bottom-sheet` |
| `confirm-delete-item` | dialog | shadcn `<Dialog>` |
| `confirm-delete-recipe` | dialog | shadcn `<Dialog>` |
| `confirm-archive-list` | dialog | shadcn `<Dialog>` |
| `confirm-delete-list` | dialog | shadcn `<Dialog>` |
| `confirm-remove-member` | dialog | shadcn `<Dialog>` |
| `confirm-leave` | dialog | shadcn `<Dialog>` |
| `confirm-delete-household` | dialog | shadcn `<Dialog>` |

### Props each sheet expects

When a sheet is opened, the caller passes a `props` object. The sheet
component reads its props from `useSheetStore().sheetProps`.

| Sheet | Props |
|---|---|
| `add-items` | `categoryId?: string` (pre-selects category in form) |
| `confirm-delete-item` | `itemId: string`, `itemName: string`, `onConfirm: () => void` |
| `new-list` | none |
| `add-to-list` | `itemName: string`, `amount?: number`, `unit?: string`, `pantryItemId?: string` |
| `category-filter` | none |
| `confirm-archive-list` | `listId: string`, `listName: string`, `onConfirm: () => void` |
| `confirm-delete-list` | `listId: string`, `listName: string`, `onConfirm: () => void` |
| `new-recipe` | none |
| `edit-recipe` | `recipeId: string` |
| `push-to-list` | `recipeId: string` |
| `confirm-delete-recipe` | `recipeId: string`, `recipeName: string`, `onConfirm: () => void` |
| `edit-profile` | none |
| `add-category` | none |
| `edit-category` | `categoryId: string` |
| `invite-member` | none |
| `confirm-remove-member` | `memberId: string`, `memberName: string`, `onConfirm: () => void` |
| `confirm-leave` | `onConfirm: () => void` |
| `confirm-delete-household` | `householdName: string`, `onConfirm: () => void` |
| `move-category` | `itemId: string`, `currentCategoryId: string` |

Destructive confirm dialogs always include an `onConfirm` callback in props.
This keeps the mutation call in the hook that triggered the dialog, not inside
`SheetManager`.

### Implementation

```ts
import { create } from 'zustand'

export type SheetName =
  | 'add-items'
  | 'confirm-delete-item'
  | 'new-list'
  | 'add-to-list'
  | 'category-filter'
  | 'confirm-archive-list'
  | 'confirm-delete-list'
  | 'new-recipe'
  | 'edit-recipe'
  | 'push-to-list'
  | 'confirm-delete-recipe'
  | 'edit-profile'
  | 'add-category'
  | 'edit-category'
  | 'invite-member'
  | 'confirm-remove-member'
  | 'confirm-leave'
  | 'confirm-delete-household'
  | 'move-category'

interface SheetStore {
  activeSheet: SheetName | null
  sheetProps: Record<string, unknown>
  open: (sheet: SheetName, props?: Record<string, unknown>) => void
  close: () => void
}

export const useSheetStore = create<SheetStore>((set) => ({
  activeSheet: null,
  sheetProps: {},
  open: (sheet, props = {}) =>
    set({ activeSheet: sheet, sheetProps: props }),
  close: () =>
    set({ activeSheet: null, sheetProps: {} }),
}))
```

### Usage

**Opening a sheet from a component or hook:**

```ts
const { open } = useSheetStore()

// Bottom sheet with no props
open('new-list')

// Bottom sheet with pre-selected category
open('add-items', { categoryId: 'abc123' })

// Confirm dialog with callback
open('confirm-delete-item', {
  itemId: item._id,
  itemName: item.name,
  onConfirm: () => deleteItem({ id: item._id }),
})
```

**Closing from inside a sheet component:**

```ts
const { close } = useSheetStore()
close()
```

---

## Toast Usage

No store needed. Call `@beui/animated-toast-stack` directly from hooks and
mutation callbacks.

```ts
import { toast } from '@beui/animated-toast-stack'

// Success
toast.success('Items added to pantry')

// Error
toast.error('Failed to save — try again')

// Info
toast.info('Invite link copied to clipboard')

// Promise — handles loading / success / error states automatically
toast.promise(saveItem(data), {
  loading: 'Saving...',
  success: 'Item saved',
  error: 'Failed to save item',
})
```

The toast library renders its own stack. Mount its provider once in the root
layout per the library's setup instructions — no further configuration needed.

---

## SheetManager Component

**File:** `src/components/layouts/sheet-manager.tsx`

The only place in the app that maps sheet names to components and decides
which library renders them. Bottom sheets use `@beui/bottom-sheet`. Dialogs
use shadcn `<Dialog>`.

```tsx
import { BottomSheet } from '@beui/bottom-sheet'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useSheetStore } from '@/store'

// Feature sheet components — registered here as they are built
import { AddItemsSheet } from '@/features/pantry'
import { NewListSheet, AddToListSheet, CategoryFilterSheet } from '@/features/lists'
import { NewRecipeSheet, EditRecipeSheet, PushToListFlow } from '@/features/recipes'
import {
  EditProfileSheet,
  AddCategorySheet,
  EditCategorySheet,
  InviteMemberSheet,
  MoveCategorySheet,
} from '@/features/settings'
import { ConfirmDialog } from '@/components/ui'

export function SheetManager() {
  const { activeSheet, sheetProps, close } = useSheetStore()

  const p = sheetProps  // shorthand

  return (
    <>
      {/* ── Bottom sheets ── */}

      <BottomSheet open={activeSheet === 'add-items'} onClose={close}>
        <AddItemsSheet categoryId={p.categoryId as string | undefined} onClose={close} />
      </BottomSheet>

      <BottomSheet open={activeSheet === 'new-list'} onClose={close}>
        <NewListSheet onClose={close} />
      </BottomSheet>

      <BottomSheet open={activeSheet === 'add-to-list'} onClose={close}>
        <AddToListSheet
          itemName={p.itemName as string}
          amount={p.amount as number | undefined}
          unit={p.unit as string | undefined}
          pantryItemId={p.pantryItemId as string | undefined}
          onClose={close}
        />
      </BottomSheet>

      <BottomSheet open={activeSheet === 'category-filter'} onClose={close}>
        <CategoryFilterSheet onClose={close} />
      </BottomSheet>

      <BottomSheet open={activeSheet === 'new-recipe'} onClose={close}>
        <NewRecipeSheet onClose={close} />
      </BottomSheet>

      <BottomSheet open={activeSheet === 'edit-recipe'} onClose={close}>
        <EditRecipeSheet recipeId={p.recipeId as string} onClose={close} />
      </BottomSheet>

      <BottomSheet open={activeSheet === 'push-to-list'} onClose={close}>
        <PushToListFlow recipeId={p.recipeId as string} onClose={close} />
      </BottomSheet>

      <BottomSheet open={activeSheet === 'edit-profile'} onClose={close}>
        <EditProfileSheet onClose={close} />
      </BottomSheet>

      <BottomSheet open={activeSheet === 'add-category'} onClose={close}>
        <AddCategorySheet onClose={close} />
      </BottomSheet>

      <BottomSheet open={activeSheet === 'edit-category'} onClose={close}>
        <EditCategorySheet categoryId={p.categoryId as string} onClose={close} />
      </BottomSheet>

      <BottomSheet open={activeSheet === 'invite-member'} onClose={close}>
        <InviteMemberSheet onClose={close} />
      </BottomSheet>

      <BottomSheet open={activeSheet === 'move-category'} onClose={close}>
        <MoveCategorySheet
          itemId={p.itemId as string}
          currentCategoryId={p.currentCategoryId as string}
          onClose={close}
        />
      </BottomSheet>

      {/* ── Confirm dialogs ── */}

      <Dialog open={activeSheet === 'confirm-delete-item'} onOpenChange={close}>
        <DialogContent>
          <ConfirmDialog
            title="Delete item?"
            description={`${p.itemName as string} will be permanently removed from your pantry.`}
            confirmLabel="Delete"
            variant="danger"
            onConfirm={() => { (p.onConfirm as () => void)?.(); close() }}
            onCancel={close}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={activeSheet === 'confirm-delete-recipe'} onOpenChange={close}>
        <DialogContent>
          <ConfirmDialog
            title="Delete recipe?"
            description={`${p.recipeName as string} will be permanently deleted.`}
            confirmLabel="Delete"
            variant="danger"
            onConfirm={() => { (p.onConfirm as () => void)?.(); close() }}
            onCancel={close}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={activeSheet === 'confirm-archive-list'} onOpenChange={close}>
        <DialogContent>
          <ConfirmDialog
            title="Archive list?"
            description={`${p.listName as string} will be moved to your archived lists.`}
            confirmLabel="Archive"
            variant="default"
            onConfirm={() => { (p.onConfirm as () => void)?.(); close() }}
            onCancel={close}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={activeSheet === 'confirm-delete-list'} onOpenChange={close}>
        <DialogContent>
          <ConfirmDialog
            title="Delete list?"
            description={`${p.listName as string} will be permanently deleted.`}
            confirmLabel="Delete"
            variant="danger"
            onConfirm={() => { (p.onConfirm as () => void)?.(); close() }}
            onCancel={close}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={activeSheet === 'confirm-remove-member'} onOpenChange={close}>
        <DialogContent>
          <ConfirmDialog
            title="Remove member?"
            description={`${p.memberName as string} will lose access to this household.`}
            confirmLabel="Remove"
            variant="danger"
            onConfirm={() => { (p.onConfirm as () => void)?.(); close() }}
            onCancel={close}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={activeSheet === 'confirm-leave'} onOpenChange={close}>
        <DialogContent>
          <ConfirmDialog
            title="Leave household?"
            description="You will lose access to all shared pantry, lists, and recipes."
            confirmLabel="Leave"
            variant="danger"
            onConfirm={() => { (p.onConfirm as () => void)?.(); close() }}
            onCancel={close}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={activeSheet === 'confirm-delete-household'} onOpenChange={close}>
        <DialogContent>
          <ConfirmDialog
            title={`Delete ${p.householdName as string}?`}
            description="This permanently deletes the household and all its data for every member."
            confirmLabel="Delete household"
            variant="danger"
            onConfirm={() => { (p.onConfirm as () => void)?.(); close() }}
            onCancel={close}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}
```

Start with an empty `SheetManager` that returns `null`. Register each sheet
as it is built during feature development. Never leave a sheet registered
in `SheetManager` before its component exists.

---

## Root Layout Mount

Mount `SheetManager` and the toast provider once in the root layout.
Consult `@beui/animated-toast-stack` docs for its provider setup.

```tsx
// src/components/layouts/root-layout.tsx
import { ToastProvider } from '@beui/animated-toast-stack'
import { SheetManager } from './sheet-manager'

export function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      {children}
      <SheetManager />
    </ToastProvider>
  )
}
```

---

## Barrel File

**File:** `src/store/index.ts`

```ts
export { useSheetStore } from './sheet-store'
export type { SheetName } from './sheet-store'
```

All imports from the store layer go through this barrel:

```ts
import { useSheetStore } from '@/store'
import type { SheetName } from '@/store'
```

---

## Rules

- **Do not use stores for toast** — call `toast.success()`, `toast.error()`,
  `toast.promise()` directly from hooks. The library owns its queue.

- **Do not call the store from `components/ui/`** — UI primitives are
  props-driven only. `BottomSheet` and `Dialog` receive `open` and `onClose`
  as props from `SheetManager`, not from the store directly.

- **Do not use stores for server state** — if data comes from Convex, use
  `useQuery`. Do not copy Convex data into the store.

- **Do not use stores for form state** — React Hook Form manages form state.

- **One active sheet at a time** — the store tracks one `activeSheet`. If a
  confirm dialog needs to appear while a sheet is open, pass the confirm
  action as an `onConfirm` callback inside the sheet itself rather than
  opening a second sheet on top.

- **`SheetName` union is the source of truth** — every overlay surface in the
  app is listed here. The full list is always visible in one file.

- **Always pass `onConfirm` in props for destructive actions** — never put
  mutation calls inside `SheetManager`. Keep them in the hook that triggered
  the dialog.

---

## Build Order

1. Create `src/store/` folder
2. Implement `store/sheet-store.ts`
3. Write `store/index.ts` barrel
4. Create `src/components/layouts/sheet-manager.tsx` — return `null` for now
5. Create `src/components/layouts/root-layout.tsx` — mount `SheetManager`
   and `ToastProvider`
6. Register sheets in `SheetManager` incrementally as feature components
   are built — never ahead of the component existing

After step 5, the store is ready. Any feature can immediately call
`useSheetStore().open(...)` and toast functions without further setup.
