import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { createQueryCacheKey } from "@/lib/offline-cache";
import { useCachedQueryValue } from "@/hooks/use-cached-query-value";
import type { ListItem } from "../types";

export function useAllListItems(householdId: string | undefined) {
  const items = useQuery(
    api.lists.getAllListItems,
    householdId ? { householdId: householdId as Id<"households"> } : "skip",
  );
  const cachedItems = useCachedQueryValue(
    householdId
      ? createQueryCacheKey("lists.getAllListItems", { householdId })
      : null,
    items,
  );

  return {
    items: (cachedItems as ListItem[] | undefined) ?? [],
    isLoading: cachedItems === undefined,
  };
}
