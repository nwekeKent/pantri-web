import { useQuery } from "convex/react";
import { useConvexAuth } from "@convex-dev/auth/react";
import { api } from "@/convex/_generated/api";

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

  return {
    user,
    isAuthenticated,
    isLoading: authLoading || (isAuthenticated && user === undefined),
  };
}