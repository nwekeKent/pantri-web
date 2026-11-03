import { useMemo, useSyncExternalStore } from "react";
import { useQuery, useMutation } from "convex/react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { createQueryCacheKey } from "@/lib/offline-cache";
import { useCachedQueryValue } from "@/hooks/use-cached-query-value";
import { useOfflineGuard } from "@/hooks/use-offline-guard";
import type { PantryCategory } from "@/features/pantry/types";
import {
  createOp,
  enqueueOp,
  getQueuedOps,
  pendingItemId,
  subscribeQueuedOps,
  type NewListOp,
  type QueuedListOp,
} from "@/lib/offline-queue";
import { sendQueuedOp } from "@/lib/offline-sync";
import { deleteWithUndo, useHiddenByUndo } from "@/lib/undoable-delete";
import type { ListItem, ShoppingList } from "../types";

const EMPTY_OPS: QueuedListOp[] = [];
const undoKey = (itemId: string) => `listItem:${itemId}`;

function isPendingItemId(itemId: string) {
  return itemId.startsWith("pending:");
}

// Overlay not-yet-synced ops on the server rows so the list reflects them
// right away, including after an offline reload.
function applyQueuedOps(items: ListItem[], ops: QueuedListOp[]): ListItem[] {
  if (ops.length === 0) return items;
  let result = items.map((item) => ({ ...item }));
  for (const op of ops) {
    if (op.kind === "toggle") {
      result = result.map((item) =>
        item._id === op.itemId
          ? {
              ...item,
              ticked: op.ticked,
              tickedAt: op.ticked ? op.createdAt : undefined,
              pending: true,
            }
          : item,
      );
    } else if (op.kind === "delete") {
      result = result.filter((item) => item._id !== op.itemId);
    } else {
      result.push({
        _id: pendingItemId(op.id),
        _creationTime: op.createdAt,
        listId: op.listId,
        name: op.name,
        ticked: false,
        origin: "manual",
        addedAt: op.createdAt,
        pending: true,
      });
    }
  }
  return result;
}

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

  const clearTickedMutation = useMutation(api.lists.clearTickedItems);
  const editMutation = useMutation(api.lists.editListItem);
  const completeShoppingMutation = useMutation(api.lists.completeShopping);
  const { guardOnline } = useOfflineGuard();

  // Ticks, adds and removals go through the persisted offline queue: they show
  // up immediately (overlaid on the cached server rows) and sync when online.
  const queuedOps = useSyncExternalStore(
    subscribeQueuedOps,
    getQueuedOps,
    () => EMPTY_OPS,
  );
  const listOps = useMemo(
    () => queuedOps.filter((op) => op.listId === listId),
    [queuedOps, listId],
  );
  const hiddenByUndo = useHiddenByUndo();
  const displayItems = useMemo(
    () =>
      cachedItems
        ? applyQueuedOps(cachedItems, listOps).filter(
            (item) => !hiddenByUndo.has(undoKey(item._id)),
          )
        : undefined,
    [cachedItems, listOps, hiddenByUndo],
  );

  const sortedItems = useMemo(() => {
    if (!displayItems) return [];
    return [...displayItems].sort((a, b) => {
      if (a.ticked !== b.ticked) return a.ticked ? 1 : -1;
      if (a.ticked && b.ticked) {
        return (b.tickedAt ?? 0) - (a.tickedAt ?? 0);
      }
      return b.addedAt - a.addedAt;
    });
  }, [displayItems]);

  const grouped = useMemo(
    () => groupItemsByCategory(sortedItems, categories ?? []),
    [sortedItems, categories],
  );

  const tickedCount = displayItems?.filter((i) => i.ticked).length ?? 0;

  const runQueued = (op: NewListOp, failureLabel: string) => {
    // Without a cache identity the op can't be persisted; send it directly
    // (the Convex client still buffers it until the connection is back).
    const queued = enqueueOp(op) ?? createOp(op);
    void sendQueuedOp(queued).then((error) => {
      if (error) toast.error(`${failureLabel}: ${error}`);
    });
  };

  const toggleItem = (itemId: string, ticked: boolean) => {
    if (isPendingItemId(itemId)) return;
    runQueued({ kind: "toggle", listId, itemId, ticked }, "Could not update");
  };

  const addItem = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    runQueued({ kind: "add", listId, name: trimmed }, "Could not add");
  };

  const deleteItem = (itemId: string) => {
    if (isPendingItemId(itemId)) return;
    const name = displayItems?.find((item) => item._id === itemId)?.name;
    deleteWithUndo({
      id: undoKey(itemId),
      message: name ? `Removed ${name}` : "Item removed",
      commit: () =>
        runQueued({ kind: "delete", listId, itemId }, "Could not remove"),
    });
  };

  const editItem = async (
    itemId: string,
    updates: {
      name?: string;
      amount?: number | null;
      unit?: string | null;
      categoryId?: string | null;
    },
  ) => {
    if (isPendingItemId(itemId)) return;
    if (!guardOnline()) throw new Error("Offline");
    try {
      await editMutation({
        itemId: itemId as Id<"listItems">,
        updates: {
          ...updates,
          categoryId: updates.categoryId as Id<"categories"> | null | undefined,
        },
      });
    } catch (err) {
      toast.error(`Could not save: ${getErrorMessage(err)}`);
      throw err;
    }
  };

  // An unticked row with the same name, so adding can suggest bumping it.
  const findDuplicate = (name: string) => {
    const key = name.trim().toLowerCase();
    if (!key) return null;
    return (
      displayItems?.find(
        (item) =>
          !item.ticked &&
          !isPendingItemId(item._id) &&
          item.name.trim().toLowerCase() === key,
      ) ?? null
    );
  };

  const increaseAmount = (item: ListItem) =>
    editItem(item._id, { amount: (item.amount ?? 1) + 1 })
      .then(() => toast.success(`${item.name}: now ${(item.amount ?? 1) + 1}`))
      .catch(() => {});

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
    pendingCount: listOps.length,
    toggleItem,
    addItem,
    deleteItem,
    clearTicked,
    completeShopping,
    editItem,
    findDuplicate,
    increaseAmount,
  };
}
