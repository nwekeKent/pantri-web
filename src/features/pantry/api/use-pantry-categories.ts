import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { createQueryCacheKey } from "@/lib/offline-cache";
import { useCachedQueryValue } from "@/hooks/use-cached-query-value";

export function usePantryCategories(householdId: string | undefined) {
  const categories = useQuery(
    api.pantry.getCategories,
    householdId ? { householdId: householdId as Id<"households"> } : "skip",
  );
  return useCachedQueryValue(
    householdId
      ? createQueryCacheKey("pantry.getCategories", { householdId })
      : null,
    categories,
  );
}
