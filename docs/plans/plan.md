# Pantree Audit Fix Plan

## Goal

Address the highest-impact audit findings before feature expansion, with a focus on:

- Backend authorization and data isolation
- Broken route ID handling
- UI/accessibility polish
- Reducing stale state and unnecessary Convex subscriptions
- Replacing pantry swipe actions with an ellipsis menu for consistency

## Scope

This plan covers targeted fixes only. Search/filter enhancements and larger schema migrations are deferred unless required for correctness.

---

## Phase 1: Critical Backend Safety Fixes

### 1. Fix `getAllListItems` household data leak

Problem:
`convex/lists.ts:getAllListItems` checks household membership, then returns all `listItems` globally.

Files:
- `convex/lists.ts`
- Possibly `convex/schema.ts` if adding an index/field

Plan:
- Fetch lists belonging to the requested household.
- Build a set of household list IDs.
- Return only `listItems` whose `listId` belongs to those lists.
- Keep this as a minimal fix for now.
- Defer denormalizing `householdId` onto `listItems` unless performance becomes a real issue.

Acceptance:
- A household member can only receive list items from their own household.
- Existing `useLists` summaries still work.

### 2. Validate recipe/list household match

Problem:
`convex/recipes.ts:addListItemsFromRecipe` authorizes against the recipe household but does not verify the target shopping list belongs to the same household.

File:
- `convex/recipes.ts`

Plan:
- After fetching the list, verify `list.householdId === recipe.householdId`.
- Throw `"List not found"` or `"List does not belong to this household"` if mismatched.
- Keep behavior unchanged for valid same-household list pushes.

Acceptance:
- Recipes cannot be pushed into another household's list.

### 3. Validate cross-household category IDs

Problem:
Several mutations accept `categoryId` and write it without verifying the category belongs to the same household.

Files:
- `convex/pantry.ts`
- `convex/lists.ts`
- `convex/recipes.ts`

Plan:
- Add a small helper per file or shared helper to validate optional `categoryId`.
- For each supplied category ID:
  - Fetch category.
  - Throw if missing.
  - Throw if `category.householdId !== targetHouseholdId`.
- Apply to:
  - Pantry item creation/edit where category can be set
  - Manual list item creation
  - Recipe creation/edit ingredients

Acceptance:
- No mutation can attach another household's category to local records.

---

## Phase 2: Route ID Reliability

### 4. Fix detail route ID strategy

Problem:
Detail routes use slug params plus optional `?id=...`. Reloading/shared links without query IDs can pass slugs as Convex IDs.

Files:
- `src/routes/app/$categoryId.tsx`
- `src/routes/app/shopping-lists/$listId.tsx`
- `src/routes/app/recipes/$recipeId.tsx`
- Link callsites in cards/pages

Plan:
- Use Convex IDs directly in route params for now.
- Remove slug fallback behavior where it causes invalid IDs.
- Update Link callsites to pass `_id` as the route param.
- Defer pretty slug URLs until there is a resolvable slug field/index.

Acceptance:
- Reloading a detail URL works without query params.
- Invalid IDs show a proper not-found state instead of infinite loading.

---

## Phase 3: Pantry Actions Consistency

### 5. Replace pantry swipe actions with ellipsis menu

Problem:
Pantry uses hidden swipe actions, while recipes and lists use visible ellipsis/dropdown menus.

Files:
- `src/features/pantry/pages/category-page.tsx`
- `src/features/pantry/hooks/use-pantry.tsx`
- `src/features/pantry/components/pantry-item.tsx`
- Possibly `src/components/motion/swipeable-list.tsx`

Plan:
- Remove `SwipeableList` usage from `CategoryPage`.
- Render normal pantry rows/cards grouped by status.
- Add an ellipsis dropdown to each `PantryItem`.
- Dropdown actions:
  - Edit
  - Add to restock list
  - Delete
- Keep stock increment/decrement controls visible.
- Keep inline expanded edit behavior using `PantryItemExpanded`.
- Move action callbacks into `PantryItem` props or a small row wrapper:
  - `onEdit(id)`
  - `onAddToList(id)`
  - `onDelete(id)`
- Simplify `usePantry`:
  - Remove `SwipeAction`, `SwipeableListItem`, `RIGHT_ACTIONS`, and `handleSwipeAction`.
  - Return grouped raw pantry items instead of swipe list items.
- If `SwipeableList` becomes unused, leave it in place unless removal is explicitly desired.

Acceptance:
- Pantry items use an ellipsis menu consistent with recipe/list modules.
- Edit/add-to-list/delete still work.
- Keyboard users can access actions without swipe gestures.

---

## Phase 4: Loading, Not Found, And Stale State

### 6. Separate loading from not-found states

Problem:
Several pages show skeletons for both loading and missing data.

Files:
- `src/features/pantry/pages/category-page.tsx`
- `src/features/lists/pages/list-detail-page.tsx`
- `src/features/recipes/pages/recipe-detail-page.tsx`

Plan:
- If `isLoading`, show skeleton.
- If not loading and entity is missing, show a compact not-found state with a back link.
- Use plain, actionable copy.

Acceptance:
- Deleted/invalid records do not show infinite loading.

### 7. Fix stale pantry stock local state

Problem:
`PantryItem` initializes local amount from props but does not sync when Convex updates.

File:
- `src/features/pantry/components/pantry-item.tsx`

Plan:
- Add an effect to sync local `amount` when `item.amount` changes.
- Keep optimistic local updates for immediate feedback.

Acceptance:
- External updates and failed/refetched mutations reflect correctly.

### 8. Fix push-to-list servings initialization

Problem:
`PushToListSheet` can initialize servings before recipe data loads.

File:
- `src/features/recipes/components/push-to-list-sheet.tsx`

Plan:
- Reset servings when `open` changes or when `recipe?._id` changes.
- Default to `recipe.baseServings` once recipe data is available.

Acceptance:
- Opening push flow defaults to the recipe's base servings.

### 9. Keep add-items sheet open on save failure

Problem:
Add-items sheet closes even when mutation fails.

File:
- `src/features/pantry/hooks/use-add-items-form.ts`

Plan:
- Only call `handleClose()` after mutation success.
- Keep user inputs visible on error.

Acceptance:
- Failed saves show an error and preserve form state.

---

## Phase 5: App Shell And Accessibility

### 10. Fix Router Devtools production condition

File:
- `src/routes/__root.tsx`

Plan:
- Change devtools condition to `import.meta.env.DEV`.

Acceptance:
- Devtools only render in development.

### 11. Reduce unnecessary remounting

File:
- `src/components/layouts/app/app-layout.tsx`

Plan:
- Remove `key={pathname}` from the animated route wrapper unless a full remount is required.
- Keep route transition animation if possible without remounting all children.

Acceptance:
- Route changes do not unnecessarily reset local state/subscriptions.

### 12. Fix header scroll tracking

Files:
- `src/components/layouts/app/app-layout.tsx`
- `src/components/layouts/app/app-header.tsx`

Plan:
- Prefer document scrolling by removing `overflow-y-scroll` from `main`, or
- Wire header to the actual scroll container.
- Use the smaller change that preserves layout behavior.

Acceptance:
- Header visual state updates while app content scrolls.

### 13. Add accessible labels to icon-only controls

Files:
- `src/components/layouts/app/app-nav.tsx`
- `src/components/layouts/app/app-header.tsx`
- Pantry/list/recipe icon buttons as touched

Plan:
- Add `aria-label` to icon-only buttons/links.
- Restore visible bottom nav labels if design allows; otherwise use accessible labels only.

Acceptance:
- Icon-only controls have meaningful screen-reader names.

### 14. Improve bottom sheet accessibility

File:
- `src/components/motion/bottom-sheet.tsx`

Plan:
- Add Escape-to-close.
- Add a visible close button.
- Add basic focus management:
  - initial focus inside sheet
  - restore focus to trigger where feasible
- Consider focus trap if minimal implementation is insufficient.

Acceptance:
- Sheets are usable with keyboard and screen readers.

---

## Phase 6: UX Polish And Cleanup

### 15. Add filtered empty states

File:
- `src/features/pantry/pages/category-page.tsx`

Plan:
- When active tab has no matching rows, show a short message:
  - "No items running low"
  - "No out-of-stock items"
  - "No in-stock items"
- Include relevant CTA where useful.

Acceptance:
- Filtering never results in a blank content area.

### 16. Replace unfinished prompt/console flows

File:
- `src/components/layouts/sheet-manager.tsx`

Plan:
- Replace `prompt()` rename flow with a sheet, or hide rename until implemented.
- Remove non-action `console.log()` paths from user-facing flows.

Acceptance:
- No placeholder behavior is reachable from production UI.

### 17. Fix invalid selected background color

File:
- `src/features/recipes/components/push-to-list-sheet.tsx`

Plan:
- Replace `backgroundColor: "var(--color-primary)/10"` with a valid class or CSS value.

Acceptance:
- Selected list state visibly renders as intended.

---

## Phase 7: Optional Convex Performance Indexes

These are useful but should be weighed against migration cost.

Potential indexes:
- `householdMembers.by_user_and_household`
- `shoppingLists.by_household_type_archivedAt`
- `listItems.by_list_and_ticked`
- `listItems.by_pantryItem_and_list`
- `units.by_household_and_name`

Plan:
- Apply only indexes needed by the earlier fixes.
- Defer broad performance schema changes unless current reads are slow or insights show high read amplification.

---

## Verification

Run:

```bash
npm run check
npx convex codegen
npm run build
```

Manual smoke tests:

- User cannot see another household's list items.
- Recipe cannot push into a list from another household.
- Pantry item menu supports edit, add to list, delete.
- Pantry stock controls still update.
- Detail pages reload correctly.
- Invalid detail IDs show not-found states.
- Create/edit recipe still works.
- Push recipe to list defaults to base servings.
- App nav/header controls have accessible labels.
