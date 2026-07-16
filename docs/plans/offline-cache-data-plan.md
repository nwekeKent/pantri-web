# Offline Cached Data Plan

## Goal

Prevent Pantri from showing endless loading skeletons when the app is offline or when Convex subscriptions are warming after route changes.

The first implementation should provide read-only offline support:

- Show last synced pantry, lists, recipes, and household data when offline.
- Keep Convex as the source of truth when online.
- Avoid offline mutation queues for now.
- Disable or block write actions while offline with clear feedback.

## Non-Goals

- Do not implement offline create/edit/delete/tick queues in this phase.
- Do not cache Convex websocket/API traffic in the service worker.
- Do not replace Convex with React Query or another server-state cache.
- Do not change backend schema or Convex query behavior unless a specific bug is found.

## Current Problem

Convex `useQuery` returns `undefined` while a query subscription is loading, reconnecting, or unavailable. Many pages interpret `undefined` as `isLoading` and render skeletons.

When the app is offline:

- The PWA shell loads from the service worker.
- Convex cannot connect.
- Queries remain `undefined`.
- Pages show skeletons indefinitely.

When switching routes:

- Components unmount/remount.
- Query subscriptions can briefly return `undefined`.
- Pages flash skeletons even if the same data was just loaded.

## Desired Behavior

Online first visit:

- Show skeletons while no live or cached data exists.
- Save successful query results to persistent local cache.

Route switch after data loaded:

- Render last known cached data immediately.
- Let Convex refresh/resubscribe in the background.
- Avoid skeleton flash.

Offline launch:

- Load the app shell from PWA cache.
- Load last known query results from persistent cache.
- Render pantry, lists, recipes, and household screens with stale data.
- Show an offline indicator.
- Block write actions with a toast such as `You're offline. Reconnect to save changes.`

Reconnect:

- Convex live data replaces cached data automatically.
- Fresh live results update the persistent cache.
- Offline indicator disappears.

## Data Strategy

Use a small client-side persisted cache for Convex query results.

For the first pass, use `localStorage` because the current data size is small and implementation is straightforward.

Cache key format:

```txt
convex-cache:<query-name>:<stable-args-key>
```

Examples:

```txt
convex-cache:auth.getCurrentHousehold:{}
convex-cache:pantry.getPantryItems:{"householdId":"..."}
convex-cache:lists.getListDetail:{"listId":"..."}
convex-cache:recipes.getRecipeDetail:{"recipeId":"..."}
```

Cache record shape:

```ts
type CachedQueryRecord<T> = {
  value: T;
  updatedAt: number;
};
```

Use `JSON.stringify` for storage. Convex documents in this app are plain JSON-compatible values, so this is acceptable for the first pass.

## Shared Utilities

Create a small shared cache utility, likely under:

```txt
src/lib/offline-cache.ts
```

Responsibilities:

- Build stable cache keys.
- Read cached records safely.
- Write cached records safely.
- Ignore malformed cache entries.
- No-op on server-like environments where `window` is unavailable.

Suggested API:

```ts
export function getCachedQuery<T>(key: string): T | undefined;

export function setCachedQuery<T>(key: string, value: T): void;

export function createQueryCacheKey(
  queryName: string,
  args?: Record<string, unknown>,
): string;
```

Create an offline status hook, likely under:

```txt
src/hooks/use-online-status.ts
```

Suggested API:

```ts
export function useOnlineStatus() {
  return {
    isOnline: boolean;
    isOffline: boolean;
  };
}
```

Implementation should listen to browser `online` and `offline` events and initialize from `navigator.onLine`.

## Cached Query Hook Pattern

For each existing Convex API hook, keep `useQuery` as-is and layer cached fallback after it.

Pattern:

```ts
const live = useQuery(api.some.query, argsOrSkip);
const cacheKey = createQueryCacheKey("some.query", args);
const cached = useCachedQueryValue(cacheKey, live);

return {
  data: live ?? cached,
  isLoading: live === undefined && cached === undefined,
  isStale: live === undefined && cached !== undefined,
};
```

Create a reusable hook if it stays simple:

```txt
src/hooks/use-cached-query-value.ts
```

Suggested API:

```ts
export function useCachedQueryValue<T>(
  cacheKey: string | null,
  liveValue: T | undefined,
): T | undefined;
```

Behavior:

- Initialize state from localStorage synchronously or in an effect.
- When `liveValue !== undefined`, update local state and persistent cache.
- Return `liveValue ?? cachedValue`.

## Hooks To Update

Start with high-impact hooks used by top-level pages and sheets.

Household:

- `src/hooks/use-household.ts`
- `src/hooks/use-current-user.ts`

Pantry:

- `src/features/pantry/api/use-pantry-categories.ts`
- `src/features/pantry/api/use-pantry-items.ts`
- `src/features/pantry/api/use-pantry-dashboard.ts`
- `src/features/pantry/api/use-units.ts`

Lists:

- `src/features/lists/hooks/use-lists.ts`
- `src/features/lists/hooks/use-list-detail.ts`

Recipes:

- `src/features/recipes/api/use-recipes.ts`
- `src/features/recipes/api/use-recipe-detail.ts`

Settings:

- `src/features/settings/api/use-household-profile.ts`
- `src/features/settings/api/use-household-members.ts`

## Page Loading Rules

Pages should only show skeletons when no live data and no cached data exists.

Use this interpretation:

```ts
isLoading = liveValue === undefined && cachedValue === undefined;
isStale = liveValue === undefined && cachedValue !== undefined;
```

Do not block rendering on stale cached data.

Optional UI treatment for stale data:

- Global offline banner is enough for first pass.
- Avoid per-card stale badges unless the global banner proves insufficient.

## Offline UI

Add a global offline indicator near the app shell, likely in the app layout.

Possible copy:

```txt
Offline. Showing last synced data.
```

Requirements:

- Visible when `navigator.onLine === false`.
- Small enough to not dominate mobile UI.
- Should not overlap bottom navigation.
- Should use existing design language and UI primitives.

## Mutation Guard

For this phase, write actions should require online connectivity.

Add a small shared helper or hook:

```txt
src/hooks/use-offline-guard.ts
```

Suggested API:

```ts
export function useOfflineGuard() {
  return {
    isOffline: boolean;
    guardOnline: () => boolean;
  };
}
```

Behavior:

- If online, `guardOnline()` returns `true`.
- If offline, it shows a toast and returns `false`.

Copy:

```txt
You're offline. Reconnect to save changes.
```

Apply to common mutation entry points:

- Add pantry item.
- Edit pantry item.
- Delete pantry item.
- Update stock.
- Add pantry item to list.
- Create/edit/delete recipe.
- Push recipe to list.
- Add/tick/delete list item.
- Create/archive/delete list.
- Household/settings mutations.

For a first incremental pass, prioritize pantry, lists, and recipes.

## Implementation Phases

### Phase 1: Cache Infrastructure

Add:

- `src/lib/offline-cache.ts`
- `src/hooks/use-online-status.ts`
- `src/hooks/use-cached-query-value.ts`
- Optional `src/hooks/use-offline-guard.ts`

Verify these utilities handle:

- Missing `window`.
- Missing cache entries.
- Malformed JSON.
- Storage quota/security errors.

### Phase 2: High-Impact Query Hooks

Update:

- `useHousehold`
- `usePantryCategories`
- `usePantryItems`
- `useLists`
- `useRecipes`
- `useRecipeDetail`
- `useListDetail`

Return cached data from the same existing hook APIs where possible to keep page changes minimal.

If useful, add `isStale` without breaking existing callers.

### Phase 3: Offline Banner

Add a small global banner in the app layout.

Likely files to inspect/update:

- `src/components/layouts/app/*`
- `src/routes/app.tsx`
- `src/routes/__root.tsx`

### Phase 4: Mutation Guards

Add offline guard checks to mutation handlers in feature hooks/components.

Prioritize:

- Pantry quick add/edit/delete/stock update/add-to-list.
- Shopping list add/tick/delete/clear.
- Recipe create/edit/delete/push.

### Phase 5: Settings And Polish

Cache and guard lower-frequency settings data/actions:

- Household profile.
- Members list.
- Invite generation.
- Member role/remove actions.

## Cache Invalidation

Keep invalidation simple for first pass.

- Live Convex results overwrite cached values.
- Do not manually evict query caches on mutation success initially.
- Convex subscriptions should update live results after successful online mutations, which then update cache.

Potential later improvement:

- Clear household-scoped caches on sign-out or household switch.
- Add a cache version prefix if persisted shape changes.

Recommended prefix:

```txt
convex-cache:v1:
```

## Auth And Household Considerations

This app currently uses anonymous auth. Cached data may remain on the device after a user changes auth state.

First pass:

- Include query args in keys, especially household IDs.
- Avoid showing cached household-scoped data before `useHousehold` resolves unless the cache key includes the same household ID.

Later:

- Clear cache on explicit sign-out/account switch.
- Include current user ID or household ID in all household-scoped keys.

## Testing Checklist

Online route switching:

- Visit pantry, lists, recipes.
- Navigate between pages repeatedly.
- Confirm loaded pages do not flash skeletons after first load.

Offline after data loaded:

- Load pantry, lists, recipes while online.
- Turn off network in browser devtools or device settings.
- Refresh the installed app or browser tab.
- Confirm last synced data renders.
- Confirm offline banner appears.
- Confirm write actions are blocked with a toast.

Reconnect:

- Restore network.
- Confirm banner disappears.
- Confirm Convex live data updates normally.

Empty first offline launch:

- Clear site data.
- Go offline.
- Open app.
- Skeleton or empty offline state is acceptable because there is no cached data.
- Avoid misleading stale content.

Mobile/PWA:

- Install app on iPhone via Safari.
- Load key screens online.
- Airplane mode.
- Relaunch app from home screen.
- Confirm cached screens render instead of infinite skeletons.

## Verification Commands

Run after implementation:

```sh
pnpm check
pnpm build
```

Manual offline testing is required because automated build checks will not validate browser storage or network state behavior.

## Risks

- Cached data can be stale while offline.
- localStorage has size limits, but current app data is small.
- Anonymous auth can leave previous household data on the same device if identity changes.
- Blocking offline mutations may frustrate users, but it avoids conflict handling complexity for the first pass.

## Future Work

- Move persisted cache to IndexedDB if data grows.
- Add cache cleanup/versioning.
- Add explicit last synced timestamp.
- Add offline mutation queue for low-risk actions.
- Add conflict handling for edits/ticks after reconnect.
