# Shopping Lists Module — UI Implementation Plan

## Overview

The Shopping Lists module is Pantree's collaborative list manager. It supports a persistent **Monthly Restock** list (auto-populated from low-stock pantry items) plus user-created **Custom Lists**. Items can be grouped by **Category** or **Aisle**, and each item carries an **origin tag** (`auto`, `recipe`, `manual`) so users know where it came from.

## What's Already Built

| Layer | Status | Files |
|---|---|---|
| Types | ✅ | `src/features/lists/types.ts` |
| Mock Data | ✅ | `src/features/lists/data.ts` |
| Hooks (stubs) | ✅ | `src/features/lists/hooks/use-lists.ts`, `use-list-detail.ts` |
| Pages | ✅ | `ListsPage`, `ListDetailPage` |
| Components | ✅ | `ListCard`, `ListItemRow`, `ListProgressBar`, `ListGroupHeader`, `InlineAddItem`, `NewListSheet`, `ListOptionsSheet` |
| Route (root) | ✅ | `/app/shopping-lists` |
| Route (detail) | ❌ | `/app/shopping-lists/$listId` — **missing** |
| SheetManager | ❌ | `SheetManager` returns `null` — sheets never render |
| Empty State wiring | ❌ | `ListsEmpty` exists but is not used in `ListsPage` |

## Design System Compliance

- **Tokens**: `bg-background`, `text-foreground`, `text-para`, `bg-card`, `border-border`, `text-primary`, `bg-primary`
- **Typography**: Bricolage Grotesk (headings), Work Sans (body)
- **Motion**: `motion.div` for page transitions, `layout` for list reorders, spring for checkbox checkmark
- **Icons**: `@hugeicons/core-free-icons` via `<Icon />` wrapper
- **Elevation**: Cards use `bg-card` + `border-border` + `hover:shadow-lg`. No dark: variants.
- **Accessibility**: `role="checkbox"`, `aria-checked`, focus-visible rings

## Pages

### `/app/shopping-lists` — Lists Overview

**Layout**: `flex flex-col gap-5 pb-24` inside the AppLayout main area.

**Sections**:
1. **Header** — "Lists" title + "New list" button (opens `new-list` sheet)
2. **Monthly Restock** — Always pinned at top, highlighted with `border-primary/20`
3. **Your Lists** — Active custom lists as `ListCard` stack
4. **Archived** — Collapsible section, hidden by default
5. **Empty State** — `ListsEmpty` rendered when no lists exist at all

**Interactions**:
- Each `ListCard` links to `/app/shopping-lists/$listId`
- Origin breakdown badges show how items entered the list
- Staggered entrance animation (`delay: index * 0.06`)

### `/app/shopping-lists/$listId` — List Detail

**Layout**: `flex flex-col gap-5 pb-32` (extra bottom padding for inline add bar).

**Header**:
- Back button → `/app/shopping-lists`
- List name
- Three-dot menu → opens `list-options` sheet

**Info Bar**:
- Item count + ticked count
- Group-by toggle: Category / Aisle
- `ListProgressBar`
- "All completed" celebration banner when `tickedCount === totalCount`

**Items**:
- Grouped by `groupBy` setting
- Each group has a sticky `ListGroupHeader`
- Items rendered as `ListItemRow` with checkbox, name, qty, origin badge

**Bottom**:
- `InlineAddItem` fixed above the bottom nav

## Components

### `ListCard`
- **Props**: `list: ListSummary`, `index: number`, `originBreakdown?: Record<ListOrigin, number>`
- **Behavior**: Entire card is a link to detail. Shows emoji avatar, name, item count, progress bar, origin tags.
- **Motion**: `initial={{ opacity: 0, y: 16 }}` with staggered delay.

### `ListItemRow`
- **Props**: `item: ListItem`, `onToggle(id, ticked)`, `onDelete?(id)`
- **Behavior**: Checkbox toggle with spring checkmark animation. Text strikethrough on ticked. Delete button revealed on hover (desktop) or will be swipeable (future).
- **Accessibility**: `role="checkbox"`, `aria-checked`, keyboard focusable.

### `ListProgressBar`
- **Props**: `tickedCount`, `totalCount`, `className?`
- **Behavior**: Smooth width transition (`duration-500`) + percentage label.

### `ListGroupHeader`
- **Props**: `label`, `itemCount`, `tickedCount`
- **Behavior**: Sticky header with `backdrop-blur-sm`. Turns `text-primary` when all items in group are ticked.

### `InlineAddItem`
- **Props**: `onAdd(name)`, `placeholder?`
- **Behavior**: Fixed bottom bar above nav. Enter or button press submits. Auto-clears after add.

### `NewListSheet` (Bottom Sheet)
- **Sheet key**: `new-list`
- **Props**: `open`, `onClose`, `onCreate?(name, groupBy)`
- **Fields**: Name input, GroupBy toggle (Category / Aisle)
- **Snap point**: `0.45`

### `ListOptionsSheet` (Bottom Sheet)
- **Sheet key**: `list-options` *(needs to be added to SheetName union)*
- **Props**: `open`, `onClose`, `listName`, `isArchived?`, `onRename?`, `onChangeGroupBy?`, `onArchive?`, `onUnarchive?`, `onDelete?`
- **Actions**: Rename, Change group by, Archive/Unarchive, Delete, Cancel
- **Snap point**: `0.42`

## State & Data Flow

### Local State (UI-first phase)
- `ListsPage` reads from `getLists()` (mock data mapper)
- `ListDetailPage` reads from `getListDetail(listId)` and holds items in `useState` for interactivity
- `groupBy` is also local state in detail page
- Sheets manipulate local state via callbacks; no Convex yet

### Future Convex Integration
- Replace `useLists` → `useQuery(api.shoppingLists.getLists, householdId)`
- Replace `useListDetail` → `useQuery(api.shoppingLists.getListDetail, listId)`
- Replace toggle/add/delete → `useMutation(api.shoppingLists.xxx)`

## Sheets & SheetManager

The `SheetManager` (`src/components/layouts/sheet-manager.tsx`) must be updated to render sheets based on `useSheetStore().activeSheet`.

**Sheets managed for Lists module**:
| Sheet Name | Component | Trigger |
|---|---|---|
| `new-list` | `NewListSheet` | "New list" button on Lists root |
| `list-options` | `ListOptionsSheet` | Three-dot menu on List detail |

**SheetManager wiring**:
```tsx
const { activeSheet, close, sheetProps } = useSheetStore();
// Render matching sheet with open={true} when active
```

## Routes

| File | Route | Component |
|---|---|---|
| `src/routes/app/shopping-lists.tsx` | `/app/shopping-lists` | `ListsPage` |
| `src/routes/app/shopping-lists/$listId.tsx` | `/app/shopping-lists/:listId` | `ListDetailPage` |

> **Critical**: TanStack Router is file-based. The `$listId` file must be created inside `src/routes/app/shopping-lists/` directory. Run `pnpm dev` after creation to trigger codegen.

## Required Fixes

1. **Create detail route** — `src/routes/app/shopping-lists/$listId.tsx`
2. **Fix SheetManager** — import `useSheetStore`, render `NewListSheet` + `ListOptionsSheet`
3. **Add `list-options` to SheetName** — currently missing from `sheet-store.ts`
4. **Fix `Date.now()` in `ListDetailPage`** — use `performance.now()` or `crypto.randomUUID()` for new item IDs
5. **Wire `ListsEmpty`** — render when `lists.length === 0` (no monthly, no custom)
6. **Add `InlineAddItem` spacer** — the fixed bottom bar can overlap grouped items on short lists; ensure `pb-32` on container

## Animation Spec

| Element | Animation | Details |
|---|---|---|
| Page enter | `motion.div` | `opacity: 0→1, y: 8→0`, `duration: 0.25` |
| List cards | `motion.div` | `opacity: 0→1, y: 16→0`, `delay: index * 0.06` |
| Checkbox check | `motion.svg` | `scale: 0→1` spring + `pathLength: 0→1` |
| Progress bar | CSS | `transition-all duration-500` on width |
| All-done banner | `AnimatePresence` | `scale: 0.9→1`, `opacity: 0→1` |
| Inline add bar | `motion.div` | `opacity: 0→1, y: 20→0`, `delay: 0.2` |

## Accessibility Checklist

- [ ] Checkbox has `role="checkbox"` and `aria-checked`
- [ ] Group headers use semantic `<h3>`
- [ ] Focus visible rings on all interactive elements
- [ ] Back link is keyboard accessible
- [ ] Sheet has `role="dialog"` and `aria-modal="true"`
- [ ] Sheet title passed to `aria-label`

## Implementation Order

1. Add `list-options` to `SheetName` union
2. Implement `SheetManager` with `NewListSheet` + `ListOptionsSheet`
3. Create `src/routes/app/shopping-lists/$listId.tsx`
4. Fix `Date.now()` in `ListDetailPage`
5. Wire `ListsEmpty` into `ListsPage`
6. Run `pnpm dev` and verify routes + sheets + navigation
