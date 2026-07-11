import { useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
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

  const toggleMutation = useMutation(api.lists.toggleListItem);
  const addMutation = useMutation(api.lists.addListItem);
  const deleteMutation = useMutation(api.lists.deleteListItem);
  const clearTickedMutation = useMutation(api.lists.clearTickedItems);

  const sortedItems = useMemo(() => {
    if (!items) return [];
    return [...items].sort((a, b) => {
      if (a.ticked !== b.ticked) return a.ticked ? 1 : -1;
      if (a.ticked && b.ticked) {
        return (b.tickedAt ?? 0) - (a.tickedAt ?? 0);
      }
      return b.addedAt - a.addedAt;
    });
  }, [items]);

  const grouped = useMemo(
    () => groupItemsByCategory(sortedItems, categories ?? []),
    [sortedItems, categories],
  );

  const tickedCount = items?.filter((i) => i.ticked).length ?? 0;

  const toggleItem = async (itemId: string, ticked: boolean) => {
    await toast.promise(
      toggleMutation({ itemId: itemId as Id<"listItems">, ticked }),
      {
        loading: "Updating…",
        success: ticked ? "Item ticked" : "Item unticked",
        error: (err) => `Could not update: ${getErrorMessage(err)}`,
      },
    );
  };

  const addItem = async (name: string) => {
    await toast.promise(
      addMutation({ listId: listId as Id<"shoppingLists">, name }),
      {
        loading: "Adding…",
        success: `${name} added`,
        error: (err) => `Could not add: ${getErrorMessage(err)}`,
      },
    );
  };

  const deleteItem = async (itemId: string) => {
    await toast.promise(deleteMutation({ itemId: itemId as Id<"listItems"> }), {
      loading: "Removing…",
      success: "Item removed",
      error: (err) => `Could not remove: ${getErrorMessage(err)}`,
    });
  };

  const clearTicked = async () => {
    await toast.promise(
      clearTickedMutation({ listId: listId as Id<"shoppingLists"> }),
      {
        loading: "Clearing ticked…",
        success: "Ticked items cleared",
        error: (err) => `Could not clear: ${getErrorMessage(err)}`,
      },
    );
  };

  return {
    list: list as ShoppingList | null | undefined,
    items: sortedItems,
    grouped,
    tickedCount,
    isLoading: list === undefined || items === undefined,
    toggleItem,
    addItem,
    deleteItem,
    clearTicked,
  };
}
