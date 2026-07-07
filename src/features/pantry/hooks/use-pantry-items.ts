import { useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import type { PantryStats } from "../types";

function computeStats(
  items: ReadonlyArray<{ amount: number; threshold: number; expiryDate?: number | undefined }>,
): PantryStats {
  let totalItems = 0;
  let runningLow = 0;
  let expiringSoon = 0;

  const now = Date.now();
  const threeDaysFromNow = now + 3 * 24 * 60 * 60 * 1000;

  for (const item of items) {
    totalItems++;
    if (item.amount <= item.threshold) runningLow++;
    if (item.expiryDate && item.expiryDate <= threeDaysFromNow) {
      expiringSoon++;
    }
  }

  return { totalItems, runningLow, expiringSoon };
}

export function usePantryItems(householdId: string | undefined) {
  const items = useQuery(
    api.pantry.getPantryItems,
    householdId ? { householdId: householdId as Id<"households"> } : "skip",
  );

  const stats = useMemo(() => computeStats(items ?? []), [items]);

  return {
    items: items ?? [],
    stats,
    isLoading: items === undefined,
  };
}
