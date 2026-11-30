import { useConvexAuth, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { createQueryCacheKey } from "@/lib/offline-cache";
import { useCachedQueryValue } from "./use-cached-query-value";

// useCurrentUser exposes the caller's user document plus auth loading state.
// Pair with the authenticated app bootstrap in src/routes/__root.tsx.
//
// `user` is null when:
//   - not authenticated yet (still signing in)
//   - authenticated but getOrCreateUser hasn't run yet
//   - authenticated and onboarding completed → Doc<"users">
export function useCurrentUser() {
  const { isAuthenticated } = useConvexAuth();
  const user = useQuery(
    api.auth.getCurrentUser,
    isAuthenticated ? {} : "skip",
  );
  const cachedUser = useCachedQueryValue(
    createQueryCacheKey("auth.getCurrentUser"),
    user,
  );

  return {
    user: cachedUser,
    isAuthenticated,
    // Cache-based, like useHousehold: Convex auth loading never settles offline.
    isLoading: cachedUser === undefined,
  };
}
