import { useMemo, useRef } from "react";
import { useQuery, useMutation } from "convex/react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { createQueryCacheKey } from "@/lib/offline-cache";
import { useCachedQueryValue } from "@/hooks/use-cached-query-value";
import { useOfflineGuard } from "@/hooks/use-offline-guard";
import type { PantryCategory } from "@/features/pantry/types";
import type { ListItem, ShoppingList } from "../types";

function groupItemsByCategory(
  items: ListItem[],
  categories: PantryCategory[],
): [string, ListItem[]][] {
  const groups = new Map<string, ListItem[]>();
  for (const item of items) {
    const catName =
      categories.find((c) => c._id === item.categoryId)?.name ??
      "Uncategorized";
    const group = groups.get(catName) ?? [];
    group.push(item);
    groups.set(catName, group);
  }
  return Array.from(groups.entries());
}

export function useListDetail(listId: string, categories?: PantryCategory[]) {
  const list = useQuery(
    api.lists.getListDetail,
    listId ? { listId: listId as Id<"shoppingLists"> } : "skip",
  );

  const items = useQuery(
    api.lists.getListItems,
    listId ? { listId: listId as Id<"shoppingLists"> } : "skip",
  );
  const cachedList = useCachedQueryValue(
    listId ? createQueryCacheKey("lists.getListDetail", { listId }) : null,
    list,
  );
  const cachedItems = useCachedQueryValue(
    listId ? createQueryCacheKey("lists.getListItems", { listId }) : null,
    items,
  );

  const toggleMutation = useMutation(api.lists.toggleListItem);
  const addMutation = useMutation(api.lists.addListItem);
  const deleteMutation = useMutation(api.lists.deleteListItem);
  const clearTickedMutation = useMutation(api.lists.clearTickedItems);
  const completeShoppingMutation = useMutation(api.lists.completeShopping);
  const { guardOnline } = useOfflineGuard();
  const deletingItemIds = useRef(new Set<string>());

  const sortedItems = useMemo(() => {
    if (!cachedItems) return [];
    return [...cachedItems].sort((a, b) => {
      if (a.ticked !== b.ticked) return a.ticked ? 1 : -1;
      if (a.ticked && b.ticked) {
        return (b.tickedAt ?? 0) - (a.tickedAt ?? 0);
      }
      return b.addedAt - a.addedAt;
    });
  }, [cachedItems]);

  const grouped = useMemo(
    () => groupItemsByCategory(sortedItems, categories ?? []),
    [sortedItems, categories],
  );

  const tickedCount = cachedItems?.filter((i) => i.ticked).length ?? 0;

  const toggleItem = (itemId: string, ticked: boolean) => {
    if (deletingItemIds.current.has(itemId) || !guardOnline()) return;
    toggleMutation({ itemId: itemId as Id<"listItems">, ticked }).catch(
      (err) => {
        toast.error(`Could not update: ${getErrorMessage(err)}`);
      },
    );
  };

  const addItem = (name: string) => {
    if (!guardOnline()) return;
    addMutation({ listId: listId as Id<"shoppingLists">, name }).catch(
      (err) => {
        toast.error(`Could not add: ${getErrorMessage(err)}`);
      },
    );
  };

  const deleteItem = (itemId: string) => {
    if (deletingItemIds.current.has(itemId) || !guardOnline()) return;

    deletingItemIds.current.add(itemId);
    deleteMutation({ itemId: itemId as Id<"listItems"> })
      .catch((err) => {
        toast.error(`Could not remove: ${getErrorMessage(err)}`);
      })
      .finally(() => {
        deletingItemIds.current.delete(itemId);
      });
  };

  const clearTicked = async () => {
    if (!guardOnline()) throw new Error("Offline");
    try {
      await clearTickedMutation({ listId: listId as Id<"shoppingLists"> });
      toast.success("Ticked items cleared");
    } catch (err) {
      toast.error(`Could not clear: ${getErrorMessage(err)}`);
      throw err;
    }
  };

  const completeShopping = async (restockItemIds: Id<"listItems">[]) => {
    if (!guardOnline()) throw new Error("Offline");
    try {
      const result = await completeShoppingMutation({
        listId: listId as Id<"shoppingLists">,
        restockItemIds,
      });
      toast.success(
        result.restocked > 0
          ? `Pantry restocked (${result.restocked} item${result.restocked === 1 ? "" : "s"})`
          : "Ticked items cleared",
      );
    } catch (err) {
      toast.error(`Could not finish: ${getErrorMessage(err)}`);
      throw err;
    }
  };

  return {
    list: cachedList as ShoppingList | null | undefined,
    items: sortedItems,
    grouped,
    tickedCount,
    isLoading: cachedList === undefined || cachedItems === undefined,
    toggleItem,
    addItem,
    deleteItem,
    clearTicked,
    completeShopping,
  };
}
