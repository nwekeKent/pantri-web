import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { createQueryCacheKey } from "@/lib/offline-cache";
import { useCachedQueryValue } from "@/hooks/use-cached-query-value";
import type { PantryDashboard } from "../types";

export function usePantryDashboard(householdId: string | undefined) {
  const result = useQuery(
    api.pantry.getCategorySummaries,
    householdId ? { householdId: householdId as Id<"households"> } : "skip",
  );
  const cachedResult = useCachedQueryValue(
    householdId
      ? createQueryCacheKey("pantry.getCategorySummaries", { householdId })
      : null,
    result,
  );

  return {
    data: cachedResult as PantryDashboard | undefined,
    isLoading: cachedResult === undefined,
  };
}
