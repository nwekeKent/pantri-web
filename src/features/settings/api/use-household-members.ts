import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { createQueryCacheKey } from "@/lib/offline-cache";
import { useCachedQueryValue } from "@/hooks/use-cached-query-value";
import type { HouseholdMember } from "../types";

export function useHouseholdMembers(householdId: string | undefined) {
  const members = useQuery(
    api.households.getHouseholdMembersList,
    householdId ? { householdId: householdId as Id<"households"> } : "skip",
  );
  const cachedMembers = useCachedQueryValue(
    householdId
      ? createQueryCacheKey("households.getHouseholdMembersList", { householdId })
      : null,
    members,
  );

  return {
    members: (cachedMembers as HouseholdMember[] | undefined) ?? [],
    isLoading: cachedMembers === undefined,
  };
}
