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
    tone: "success",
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

  const attentionItems = useMemo(
    () => filteredItems.filter((item) => getItemStatus(item) !== "good"),
    [filteredItems],
  );

  const stockItems = useMemo(
    () => filteredItems.filter((item) => getItemStatus(item) === "good"),
    [filteredItems],
  );

  const attentionListItems = useMemo(
    () => attentionItems.map((item) => toListItem(item, editingItemId)),
    [attentionItems, editingItemId],
  );

  const stockListItems = useMemo(
    () => stockItems.map((item) => toListItem(item, editingItemId)),
    [stockItems, editingItemId],
  );

  const itemsById = useMemo(() => {
    const map = new Map<string, PantryItem>();
    for (const item of attentionItems) map.set(item._id, item);
    for (const item of stockItems) map.set(item._id, item);
    return map;
  }, [attentionItems, stockItems]);

  const itemCount = categoryItems.length;

  const lowCount = useMemo(
    () => categoryItems.filter((item) => getItemStatus(item) === "low").length,
    [categoryItems],
  );

  const updateStock = useCallback(
    (itemId: string, newAmount: number) => {
      void toast.promise(
        updateStockMutation(itemId as Id<"pantryItems">, newAmount),
        {
          loading: "Updating…",
          success: "Stock updated",
          error: (err) => `Could not update stock: ${getErrorMessage(err)}`,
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
      void toast.promise(deleteItemMutation(itemId as Id<"pantryItems">), {
        loading: "Deleting…",
        success: "Item deleted",
        error: (err) => `Could not delete: ${getErrorMessage(err)}`,
      });
    },
    [deleteItemMutation],
  );

  const addToList = useCallback(
    (itemId: string) => {
      void toast.promise(
        addToRestockListMutation(itemId as Id<"pantryItems">),
        {
          loading: "Adding to list…",
          success: "Added to restock list",
          error: (err) => `Could not add to list: ${getErrorMessage(err)}`,
        },
      );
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
    attentionListItems,
    stockListItems,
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
