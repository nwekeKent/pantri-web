import { useConvexAuth, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { createQueryCacheKey } from "@/lib/offline-cache";
import { useCachedQueryValue } from "./use-cached-query-value";

// useHousehold returns the caller's household document + role membership.
// Both queries derive from the auth identity (no args needed), so this hook
// can run in parallel with useCurrentUser.
export function useHousehold() {
  const { isAuthenticated } = useConvexAuth();
  const household = useQuery(
    api.auth.getCurrentHousehold,
    isAuthenticated ? {} : "skip",
  );
  const membership = useQuery(
    api.auth.getCurrentMembership,
    isAuthenticated ? {} : "skip",
  );
  const cachedHousehold = useCachedQueryValue(
    createQueryCacheKey("auth.getCurrentHousehold"),
    household,
  );
  const cachedMembership = useCachedQueryValue(
    createQueryCacheKey("auth.getCurrentMembership"),
    membership,
  );
  const role = cachedMembership?.role ?? null;
  const canWrite = role === "owner" || role === "editor";

  return {
    household: cachedHousehold,
    role,
    canWrite,
    canTick: canWrite || role === "viewer",
    // Not gated on Convex auth loading: offline it never settles (the token
    // can't be confirmed), which left pages on skeletons. The cache already
    // only serves the server-verified user, or the last one while offline.
    isLoading: cachedHousehold === undefined || cachedMembership === undefined,
  };
}
