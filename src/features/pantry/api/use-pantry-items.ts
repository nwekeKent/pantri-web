import { useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { createQueryCacheKey } from "@/lib/offline-cache";
import { useCachedQueryValue } from "@/hooks/use-cached-query-value";
import { useHiddenByUndo } from "@/lib/undoable-delete";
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

  // Hide items whose delete is waiting out its undo window.
  const hidden = useHiddenByUndo();
  const visibleItems = useMemo(
    () =>
      (cachedItems ?? []).filter((item) => !hidden.has(`pantryItem:${item._id}`)),
    [cachedItems, hidden],
  );
  const stats = useMemo(() => computeStats(visibleItems), [visibleItems]);

  return {
    items: visibleItems,
    stats,
    isLoading: cachedItems === undefined,
  };
}
