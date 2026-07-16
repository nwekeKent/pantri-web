import { useQuery } from "convex/react";
import { useConvexAuth } from "@convex-dev/auth/react";
import { api } from "@/convex/_generated/api";
import { createQueryCacheKey } from "@/lib/offline-cache";
import { useCachedQueryValue } from "./use-cached-query-value";

// useCurrentUser exposes the caller's user document plus auth loading state.
// Pair with the anonymous auto-sign-in in src/routes/__root.tsx.
//
// `user` is null when:
//   - not authenticated yet (still signing in anonymously)
//   - authenticated but getOrCreateUser hasn't run yet
//   - authenticated and onboarding completed → Doc<"users">
export function useCurrentUser() {
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const user = useQuery(
    api.auth.getCurrentUser,
    isAuthenticated ? {} : "skip",
  );
  const cachedUser = useCachedQueryValue(
    isAuthenticated ? createQueryCacheKey("auth.getCurrentUser") : null,
    user,
  );

  return {
    user: cachedUser,
    isAuthenticated,
    isLoading: authLoading || (isAuthenticated && cachedUser === undefined),
  };
}
