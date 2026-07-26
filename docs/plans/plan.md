# Pantri App Audit Fix Plan

## Goal

Improve Pantri's reliability, safety, accessibility, and perceived quality before adding more product features.

This plan is based on the latest full-app review across:

- authentication
- pantry inventory
- shopping lists
- recipes
- household settings
- offline caching
- app shell and navigation
- Convex mutations and authorization
- form accessibility
- React performance

The plan prioritizes correctness and user trust before visual polish or optimization.

## Priorities

### P0: Trust And Data Correctness

- Prevent stale or unauthorized cached data from appearing.
- Prevent writes to archived lists.
- Repair household ownership invariants.
- Fix broken controls that appear functional.

### P1: Safety And Accessibility

- Confirm destructive actions.
- Add actionable error states.
- Finish form semantics and validation.
- Improve bottom-sheet keyboard behavior.

### P2: Performance And Polish

- Reduce unnecessary subscriptions and rerenders.
- Improve mobile layouts and long-content behavior.
- Remove inactive or misleading UI.

## Phase 1: Data Safety And Backend Invariants

### 1. Fix offline cache authorization boundaries

Files:

- `src/hooks/use-cached-query-value.ts`
- `src/lib/offline-cache.ts`
- `src/hooks/use-online-status.ts`
- logout/auth boundary components

Changes:

- Treat `null` as a real live response instead of falling back to cached data.
- Namespace cache keys by authenticated user and household.
- Clear or rotate cached data on logout, sign-in, and household changes.
- Add cache TTL and schema/version metadata.
- Avoid showing cached private data after an authorization error.
- Keep the offline banner explicit about stale/read-only data.

Acceptance:

- Logging out cannot expose the previous user's pantry, lists, or recipes.
- Removing a user from a household removes access to previously cached records.
- A live `null` result does not get replaced by stale cached content.
- Stale offline content displays a clear timestamp or stale indicator.

### 2. Make archived lists read-only

Files:

- `convex/lists.ts`
- `convex/recipes.ts`
- shared list-access helper if needed
- list detail and push-to-list UI

Mutations to protect:

- `addListItem`
- `toggleListItem`
- `deleteListItem`
- `clearTickedItems`
- recipe-to-list mutations
- pantry-to-list mutations where applicable

Changes:

- Centralize list membership, role, and archived-state checks.
- Reject writes to archived lists with a clear error.
- Hide or disable add, tick, delete, and push actions for archived lists.
- Keep archived lists readable.

Acceptance:

- Archived list items cannot be added, ticked, deleted, or cleared.
- Recipes and pantry items cannot be pushed to archived lists.
- The UI explains why actions are unavailable.

### 3. Enforce household ownership invariants

File:

- `convex/households.ts`

Changes:

- Define whether a household can have one owner or multiple owners.
- Add an explicit ownership-transfer path if ownership can change.
- Prevent demoting or removing the last valid owner.
- Keep `households.ownerId` synchronized with the ownership model.
- Prevent owner removal without a replacement or transfer.

Acceptance:

- `ownerId` always points to a valid household member.
- A household cannot become ownerless.
- Role changes produce predictable settings UI.

### 4. Complete server-side validation

Files:

- `convex/pantry.ts`
- `convex/lists.ts`
- `convex/recipes.ts`
- `convex/households.ts`

Changes:

- Trim and reject empty names server-side.
- Reject negative or non-finite amounts and thresholds.
- Require positive recipe servings and valid serving multipliers.
- Allow explicit unit clearing when `null` is supplied.
- Reconcile linked automatic restock rows when pantry items are renamed, restocked, or thresholds change.
- Replace weak invite-code randomness with cryptographically secure entropy and collision-safe retry behavior.

Acceptance:

- Invalid values cannot be written through direct Convex calls.
- Automatic restock rows remain synchronized with their pantry item.
- Invite codes are sufficiently unpredictable and unique.

## Phase 2: Broken And Dangerous User Flows

### 5. Repair category filtering

Files:

- `src/components/layouts/sheet-manager.tsx`
- `src/features/pantry/forms/category-filter.tsx`
- pantry page/category page state

Changes:

- Replace the no-op `onSelect={() => {}}` callback with real filter state.
- Preserve the selected filter when navigating between pantry views where appropriate.
- Add filtered empty states such as:
  - `No items running low`
  - `No out-of-stock items`
  - `No in-stock items`

Acceptance:

- Selecting a filter changes the visible pantry items.
- Clearing the filter restores all items.
- Empty filtered results explain the state instead of showing blank content.

### 6. Add destructive-action confirmation

Files:

- `src/features/pantry/components/pantry-item.tsx`
- `src/features/lists/pages/list-detail-page.tsx`
- `src/features/settings/components/member-row.tsx`
- `src/features/settings/components/danger-zone.tsx`
- shared alert dialog components

Actions:

- Delete pantry item.
- Delete shopping list.
- Remove household member.
- Leave household.

Changes:

- Show the target name in the confirmation dialog.
- Explain irreversible consequences.
- Disable confirmation controls while the mutation is pending.
- Navigate only after successful list deletion/archive.

Acceptance:

- A single accidental tap cannot permanently remove data.
- Failed mutations keep the user in the current context.
- Success and failure states are clearly communicated.

### 7. Add mutation pending and failure states

Files:

- `src/components/layouts/sheet-manager.tsx`
- `src/features/settings/components/invite-card.tsx`
- profile and household settings cards
- pantry stock controls
- add-to-list and push-to-list sheets
- edit pantry form hooks

Changes:

- Disable submit/action buttons while mutations are pending.
- Use consistent labels such as `Saving…`, `Creating…`, or `Adding…`.
- Keep sheets open when mutations fail.
- Preserve entered form values after failure.
- Add optimistic rollback for pantry quantity changes.
- Catch rejected promises at the hook/component boundary.

Acceptance:

- Rapid taps do not create duplicate mutations.
- Users know whether a mutation is pending, successful, or failed.
- Failed actions are retryable without re-entering data.

### 8. Add retryable query error states

Files:

- pantry, list, recipe, and household query hooks
- `src/features/pantry/pages/pantry-page.tsx`
- `src/features/lists/pages/lists-page.tsx`
- `src/features/recipes/pages/recipes-page.tsx`
- `src/features/settings/pages/household-page.tsx`

Changes:

- Expose query errors separately from loading and empty states.
- Add reusable error state UI with `Try again`.
- Do not silently display stale private data after authorization errors.
- Distinguish:
  - loading
  - offline with cached data
  - empty
  - not found
  - request failed

Acceptance:

- Every primary page has an actionable failure state.
- Deleted/missing records do not appear to be loading forever.
- Retry re-runs the affected query without a full reload.

## Phase 3: Forms And Accessibility

### 9. Finish required-field semantics

Files:

- `src/components/ui/required-label.tsx`
- `src/components/ui/select-input.tsx`
- all form components under `src/features/`

Changes:

- Mark the asterisk `aria-hidden`.
- Add `required` or `aria-required="true"` to required controls.
- Associate every label with a stable control ID.
- Forward `id`, `aria-describedby`, and `aria-invalid` through `SelectInput`.
- Give custom units, toggles, recipe rows, and list-choice controls accessible names.
- Add `role="alert"` or another live-region strategy to dynamic validation messages.

Acceptance:

- Screen readers announce required fields and validation errors.
- Every control has a meaningful accessible name.
- Error references always point to existing DOM elements.

### 10. Consolidate recipe validation

Files:

- `src/lib/validations.ts`
- `src/features/recipes/hooks/use-recipe-form.ts`
- `src/features/recipes/components/new-recipe-sheet.tsx`

Changes:

- Require a non-empty recipe name.
- Require at least one ingredient.
- Validate every ingredient row individually.
- Normalize trimmed names and numeric values before mutation submission.
- Replace handwritten validation with the shared Zod schema.
- Render separate error elements for separate fields.
- Convert the sheet content into a real `<form>` with keyboard submission.

Acceptance:

- Blank ingredient rows cannot be silently discarded.
- Every invalid field displays its own error.
- Pressing Enter submits where appropriate.
- Submitted values match the validated values.

### 11. Improve sheet accessibility

File:

- `src/components/motion/bottom-sheet.tsx`

Changes:

- Add a proper labelled title/description relationship.
- Trap focus inside the open sheet.
- Restore focus to the trigger on close.
- Keep Escape and close-button behavior.
- Ensure background content is inert while open.
- Respect reduced motion for drag/open/close behavior.

Acceptance:

- Keyboard users cannot tab behind an open sheet.
- Screen readers announce the sheet title and description.
- Focus returns to the control that opened the sheet.

### 12. Improve control semantics

Files:

- `src/features/lists/components/list-item-row.tsx`
- `src/features/recipes/components/new-recipe-sheet.tsx`
- pantry toggle controls
- list-choice controls

Changes:

- Add item-specific labels to checkbox and delete controls.
- Use `aria-pressed` or radio semantics for list selection.
- Add labels to serving increment/decrement controls.
- Add labels to ingredient add/remove actions.
- Add visible or screen-reader-only labels to toggles.

Acceptance:

- Icon-only actions are understandable without sight.
- Selected list state is exposed programmatically.
- Keyboard interaction matches visual interaction.

## Phase 4: Authentication And Settings UX

### 13. Improve magic-link recovery flow

Files:

- `src/components/features/auth/login-page.tsx`
- `src/components/features/auth/join-page.tsx`

Changes:

- Add `Use a different email` after sending.
- Add `Resend link` with a short cooldown.
- Preserve invite context on join flow.
- Show a clear error when an email cannot receive a link.

Acceptance:

- A mistyped email does not trap the user.
- Users can resend without refreshing the page.
- Resend is protected against rapid repeated requests.

### 14. Complete settings mutation UX

Files:

- `src/features/settings/api/*`
- profile, household, invite, member, and danger-zone components

Changes:

- Apply offline guards to all settings mutations.
- Add pending state to profile, household, invite, role, remove, and leave actions.
- Confirm leaving a household.
- Show the current owner clearly.
- Keep failed edits in edit mode with the user’s input intact.

Acceptance:

- Offline settings actions fail with a consistent message.
- No settings action can be double-submitted.
- Leaving a household requires explicit confirmation.

### 15. Remove misleading inactive UI

Files:

- `src/components/layouts/app/app-header.tsx`
- related notification components if implemented

Changes:

- Implement notifications, or remove/disable the bell until it has behavior.
- Add a tooltip or explanatory state if disabled intentionally.

Acceptance:

- Every visible primary control either works or clearly communicates its unavailable state.

## Phase 5: Performance And Responsive UX

### 16. Defer global search subscriptions

Files:

- `src/components/features/search/global-search-dialog.tsx`
- `src/components/features/search/use-global-search.ts`

Changes:

- Skip pantry, recipe, and list queries while search is closed.
- Mount search content only when opened.
- Keep keyboard shortcut behavior intact.

Acceptance:

- Opening the app does not subscribe to search datasets unnecessarily.
- Search results remain correct when opened.

### 17. Reduce sheet bundle cost

File:

- `src/components/layouts/sheet-manager.tsx`

Changes:

- Lazy-load heavier sheets where practical.
- Avoid bundling unused feature form dependencies into the initial authenticated shell.

Acceptance:

- Initial authenticated bundle is reduced or no larger.
- Sheet opening remains responsive.

### 18. Reduce list and recipe rerenders

Files:

- `src/features/lists/components/list-item-row.tsx`
- `src/features/lists/pages/list-detail-page.tsx`
- `src/features/lists/hooks/use-lists.ts`
- `src/features/recipes/hooks/use-recipe-form.ts`
- `src/features/recipes/components/new-recipe-sheet.tsx`

Changes:

- Memoize stable row components.
- Stabilize callbacks passed to list rows.
- Compute list origin breakdowns once with a `Map`.
- Use field-level recipe state or memoized ingredient rows.
- Limit motion layout animation to insertions/removals and small collections.

Acceptance:

- Toggling one list item does not animate or rerender every row.
- Typing in one ingredient does not rerender all ingredient rows.
- Large lists remain responsive.

### 19. Improve narrow-screen layouts

Files:

- `src/features/recipes/components/new-recipe-sheet.tsx`
- detail page headers
- list and pantry cards

Changes:

- Stack recipe ingredient fields on narrow screens.
- Prevent long recipe/list/category titles from colliding with controls.
- Use truncation plus accessible full-name text.
- Test 320px, 375px, and 430px widths.

Acceptance:

- No horizontal overflow on supported mobile widths.
- Long names remain readable and controls remain reachable.

### 20. Remove render-blocking external font import

File:

- `src/index.css`

Changes:

- Use the installed local font packages instead of Google Fonts `@import`.
- Preload only the fonts needed for the first render.

Acceptance:

- No external font request is required for first paint.
- Typography remains visually consistent.

## Phase 6: Verification And Regression Coverage

### Automated checks

Run:

```bash
pnpm check
pnpm build
```

Add tests where the project test setup is introduced:

- cache isolation and null handling
- archived list write rejection
- ownership transfer/removal invariants
- recipe schema validation
- required field accessibility attributes

### Manual smoke tests

- Sign out and verify previous household data is not visible.
- Switch offline and confirm cached data is clearly marked stale/read-only.
- Try every archived-list mutation.
- Delete pantry item, list, and member and verify confirmation appears.
- Fail a mutation and verify the form stays open with values intact.
- Use every form with keyboard only.
- Open each bottom sheet and tab through it.
- Run the app at 320px width.
- Open search while offline and with a large dataset.
- Test long recipe, list, category, and household names.

## Non-Goals

- No new product modules.
- No pricing or marketing-page expansion.
- No broad database denormalization unless performance measurements justify it.
- No large animation redesign.
- No speculative notification system until requirements are defined.

## Implementation Order

1. Cache isolation and archived-list backend protections.
2. Ownership invariants and server-side validation.
3. Destructive confirmations and mutation pending states.
4. Query error states and category filtering.
5. Form semantics, recipe validation, and sheet focus management.
6. Authentication recovery and settings UX.
7. Search subscriptions, rerender optimization, and mobile layout polish.
8. Regression checks and manual smoke testing.
