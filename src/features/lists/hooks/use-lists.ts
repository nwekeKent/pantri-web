import { useMemo, useCallback } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import type { ListSummary, ListOrigin } from "../types";

export function useLists(householdId: string | undefined) {
  const lists = useQuery(
    api.lists.getLists,
    householdId ? { householdId: householdId as Id<"households"> } : "skip",
  );

  const allItems = useQuery(
    api.lists.getAllListItems,
    householdId ? { householdId: householdId as Id<"households"> } : "skip",
  );

  const createListMutation = useMutation(api.lists.createList);
  const renameListMutation = useMutation(api.lists.renameList);
  const changeGroupByMutation = useMutation(api.lists.changeGroupBy);
  const archiveListMutation = useMutation(api.lists.archiveList);
  const unarchiveListMutation = useMutation(api.lists.unarchiveList);
  const deleteListMutation = useMutation(api.lists.deleteList);

  const summaries: ListSummary[] = useMemo(() => {
    if (!lists) return [];
    const itemsByList = new Map<string, { total: number; ticked: number }>();
    if (allItems) {
      for (const item of allItems) {
        const entry = itemsByList.get(item.listId) ?? { total: 0, ticked: 0 };
        entry.total++;
        if (item.ticked) entry.ticked++;
        itemsByList.set(item.listId, entry);
      }
    }
    return lists.map((l) => ({
      _id: l._id,
      name: l.name,
      type: l.type,
      itemCount: itemsByList.get(l._id)?.total ?? 0,
      tickedCount: itemsByList.get(l._id)?.ticked ?? 0,
      archivedAt: l.archivedAt,
    }));
  }, [lists, allItems]);

  const restockList = useMemo(
    () => summaries.find((l) => l.type === "restock") ?? null,
    [summaries],
  );

  const customLists = useMemo(
    () => summaries.filter((l) => l.type === "custom"),
    [summaries],
  );

  const active = useMemo(
    () => customLists.filter((l) => !l.archivedAt),
    [customLists],
  );

  const archived = useMemo(
    () => customLists.filter((l) => l.archivedAt),
    [customLists],
  );

  const getOriginBreakdown = useCallback(
    (listId: string): Record<ListOrigin, number> => {
      const counts: Record<ListOrigin, number> = {
        auto: 0,
        recipe: 0,
        manual: 0,
      };
      if (!allItems) return counts;
      for (const item of allItems) {
        if (item.listId === listId) {
          counts[item.origin]++;
        }
      }
      return counts;
    },
    [allItems],
  );

  return {
    lists: summaries,
    restockList,
    active,
    archived,
    getOriginBreakdown,
    isLoading: lists === undefined || allItems === undefined,
    createList: async (name: string, groupBy: "category" | "aisle") => {
      if (!householdId) return;
      await createListMutation({
        householdId: householdId as Id<"households">,
        name,
        groupBy,
      });
    },
    renameList: async (listId: string, name: string) => {
      await renameListMutation({ listId: listId as Id<"shoppingLists">, name });
    },
    changeGroupBy: async (listId: string, groupBy: "category" | "aisle") => {
      await changeGroupByMutation({
        listId: listId as Id<"shoppingLists">,
        groupBy,
      });
    },
    archiveList: async (listId: string) => {
      await archiveListMutation({ listId: listId as Id<"shoppingLists"> });
    },
    unarchiveList: async (listId: string) => {
      await unarchiveListMutation({ listId: listId as Id<"shoppingLists"> });
    },
    deleteList: async (listId: string) => {
      await deleteListMutation({ listId: listId as Id<"shoppingLists"> });
    },
  };
}
