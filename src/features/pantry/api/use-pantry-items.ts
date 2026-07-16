import { useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { createQueryCacheKey } from "@/lib/offline-cache";
import { useCachedQueryValue } from "@/hooks/use-cached-query-value";
import type { PantryStats } from "../types";

function computeStats(
  items: ReadonlyArray<{ amount: number; threshold: number }>,
): PantryStats {
  let totalItems = 0;
  let runningLow = 0;
  let outOfStock = 0;

  for (const item of items) {
    totalItems++;
    if (item.amount === 0) {
      outOfStock++;
    } else if (item.amount <= item.threshold) {
      runningLow++;
    }
  }

  return { totalItems, runningLow, outOfStock };
}

export function usePantryItems(householdId: string | undefined) {
  const items = useQuery(
    api.pantry.getPantryItems,
    householdId ? { householdId: householdId as Id<"households"> } : "skip",
  );
  const cachedItems = useCachedQueryValue(
    householdId
      ? createQueryCacheKey("pantry.getPantryItems", { householdId })
      : null,
    items,
  );

  const stats = useMemo(() => computeStats(cachedItems ?? []), [cachedItems]);

  return {
    items: cachedItems ?? [],
    stats,
    isLoading: cachedItems === undefined,
  };
}
