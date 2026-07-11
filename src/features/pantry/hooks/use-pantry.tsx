import { useState, useMemo, useCallback } from "react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import type { Id } from "@/convex/_generated/dataModel";
import { Icon } from "@/components/ui/icon";
import {
  PencilEdit01Icon,
  ShoppingCartCheck01Icon,
  Delete01Icon,
} from "@hugeicons/core-free-icons";
import type {
  SwipeableListItem,
  SwipeAction,
} from "@/components/motion/swipeable-list";
import {
  usePantryCategories,
  usePantryItems,
  useEditItem,
  useUpdateStock,
  useDeleteItem,
  useAddToRestockList,
} from "../api";
import type { PantryItem } from "../types";

export type FilterTab = "all" | "low" | "empty" | "in-stock";

export const TABS: { id: FilterTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "low", label: "Running low" },
  { id: "empty", label: "Out of stock" },
  { id: "in-stock", label: "In stock" },
];

const RIGHT_ACTIONS: SwipeAction[] = [
  {
    id: "edit",
    label: "Edit",
    icon: <Icon icon={PencilEdit01Icon} size={18} />,
    tone: "neutral",
  },
  {
    id: "add-to-list",
    label: "Add to list",
    icon: <Icon icon={ShoppingCartCheck01Icon} size={18} />,
    tone: "neutral",
  },
  {
    id: "delete",
    label: "Delete",
    icon: <Icon icon={Delete01Icon} size={18} />,
    tone: "danger",
  },
];

function getItemStatus(item: { amount: number; threshold: number }) {
  if (item.amount === 0) return "empty";
  if (item.amount <= item.threshold) return "low";
  return "good";
}

function toListItem(
  item: PantryItem,
  editingItemId: string | null,
): SwipeableListItem {
  const status = getItemStatus(item);

  return {
    id: item._id,
    surfaceClassName:
      status === "low"
        ? "border-amber-500"
        : status === "empty"
          ? "border-destructive"
          : "",
    rightActions: RIGHT_ACTIONS,
    disabled: editingItemId === item._id,
  };
}

export function usePantry(categoryId: string, householdId: string | undefined) {
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  const categories = usePantryCategories(householdId);
  const { items, isLoading } = usePantryItems(householdId);

  const editItemMutation = useEditItem();
  const updateStockMutation = useUpdateStock();
  const deleteItemMutation = useDeleteItem();
  const addToRestockListMutation = useAddToRestockList();

  const category = useMemo(
    () => categories?.find((c) => c._id === categoryId) ?? null,
    [categories, categoryId],
  );

  const categoryItems = useMemo(
    () => items.filter((item) => item.categoryId === categoryId),
    [items, categoryId],
  );

  const filteredItems = useMemo(
    () =>
      categoryItems.filter((item) => {
        const status = getItemStatus(item);
        switch (activeTab) {
          case "low":
            return status === "low";
          case "empty":
            return status === "empty";
          case "in-stock":
            return status === "good";
          default:
            return true;
        }
      }),
    [categoryItems, activeTab],
  );

  const emptyItems = useMemo(
    () => filteredItems.filter((item) => getItemStatus(item) === "empty"),
    [filteredItems],
  );

  const lowItems = useMemo(
    () => filteredItems.filter((item) => getItemStatus(item) === "low"),
    [filteredItems],
  );

  const stockItems = useMemo(
    () => filteredItems.filter((item) => getItemStatus(item) === "good"),
    [filteredItems],
  );

  const outOfStockListItems = useMemo(
    () => emptyItems.map((item) => toListItem(item, editingItemId)),
    [emptyItems, editingItemId],
  );

  const lowListItems = useMemo(
    () => lowItems.map((item) => toListItem(item, editingItemId)),
    [lowItems, editingItemId],
  );

  const inStockListItems = useMemo(
    () => stockItems.map((item) => toListItem(item, editingItemId)),
    [stockItems, editingItemId],
  );

  const itemsById = useMemo(() => {
    const map = new Map<string, PantryItem>();
    for (const item of emptyItems) map.set(item._id, item);
    for (const item of lowItems) map.set(item._id, item);
    for (const item of stockItems) map.set(item._id, item);
    return map;
  }, [emptyItems, lowItems, stockItems]);

  const itemCount = categoryItems.length;

  const lowCount = useMemo(
    () => categoryItems.filter((item) => getItemStatus(item) === "low").length,
    [categoryItems],
  );

  const emptyCount = useMemo(
    () => categoryItems.filter((item) => getItemStatus(item) === "empty").length,
    [categoryItems],
  );

  const updateStock = useCallback(
    (itemId: string, newAmount: number) => {
      updateStockMutation(itemId as Id<"pantryItems">, newAmount).catch(
        (err) => {
          toast.error(`Could not update stock: ${getErrorMessage(err)}`);
        },
      );
    },
    [updateStockMutation],
  );

  const editItem = useCallback(
    async (
      itemId: string,
      data: {
        name?: string;
        amount?: number;
        unit?: string | null;
        threshold?: number;
        autoRestock?: boolean;
      },
    ) => {
      await editItemMutation(itemId as Id<"pantryItems">, data);
      setEditingItemId(null);
    },
    [editItemMutation],
  );

  const deleteItem = useCallback(
    (itemId: string) => {
      deleteItemMutation(itemId as Id<"pantryItems">).catch((err) => {
        toast.error(`Could not delete: ${getErrorMessage(err)}`);
      });
    },
    [deleteItemMutation],
  );

  const addToList = useCallback(
    (itemId: string) => {
      addToRestockListMutation(itemId as Id<"pantryItems">)
        .then(() => toast.success("Added to restock list"))
        .catch((err) => toast.error(`Could not add to list: ${getErrorMessage(err)}`));
    },
    [addToRestockListMutation],
  );

  const handleSwipeAction = useCallback(
    ({ item, action }: { item: SwipeableListItem; action: SwipeAction }) => {
      switch (action.id) {
        case "edit":
          setEditingItemId(item.id);
          break;
        case "add-to-list":
          addToList(item.id);
          break;
        case "delete":
          deleteItem(item.id);
          break;
      }
    },
    [setEditingItemId, addToList, deleteItem],
  );

  return {
    category,
    itemCount,
    lowCount,
    emptyCount,
    outOfStockListItems,
    lowListItems,
    inStockListItems,
    itemsById,
    isLoading,
    activeTab,
    setActiveTab,
    editingItemId,
    setEditingItemId,
    updateStock,
    editItem,
    deleteItem,
    addToList,
    handleSwipeAction,
  };
}
