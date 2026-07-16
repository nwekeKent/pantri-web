import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { createQueryCacheKey } from "@/lib/offline-cache";
import { useCachedQueryValue } from "@/hooks/use-cached-query-value";
import type { HouseholdProfile } from "../types";

export function useHouseholdProfile(householdId: string | undefined) {
  const profile = useQuery(
    api.households.getHouseholdProfile,
    householdId ? { householdId: householdId as Id<"households"> } : "skip",
  );
  const cachedProfile = useCachedQueryValue(
    householdId
      ? createQueryCacheKey("households.getHouseholdProfile", { householdId })
      : null,
    profile,
  );

  return {
    profile: (cachedProfile as HouseholdProfile | null | undefined) ?? null,
    isLoading: cachedProfile === undefined,
  };
}
