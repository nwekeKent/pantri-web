import { useQuery } from "convex/react";
import { useConvexAuth } from "@convex-dev/auth/react";
import { api } from "@/convex/_generated/api";

// useHousehold returns the caller's household document + role membership.
// Both queries derive from the auth identity (no args needed), so this hook
// can run in parallel with useCurrentUser.
export function useHousehold() {
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const household = useQuery(
    api.auth.getCurrentHousehold,
    isAuthenticated ? {} : "skip",
  );
  const membership = useQuery(
    api.auth.getCurrentMembership,
    isAuthenticated ? {} : "skip",
  );

  return {
    household,
    role: membership?.role ?? null,
    isLoading:
      authLoading ||
      (isAuthenticated && household === undefined),
  };
}