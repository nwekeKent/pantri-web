import { useState, useMemo, useCallback } from "react";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { deleteWithUndo } from "@/lib/undoable-delete";
import { useOfflineGuard } from "@/hooks/use-offline-guard";
import type { Id } from "@/convex/_generated/dataModel";
import {
  usePantryCategories,
  usePantryItems,
  useEditItem,
  useUpdateStock,
  useDeleteItem,
} from "../api";

export type FilterTab = "all" | "low" | "empty" | "in-stock";

export const TABS: { id: FilterTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "low", label: "Running low" },
  { id: "empty", label: "Out of stock" },
  { id: "in-stock", label: "In stock" },
];

function getItemStatus(item: { amount: number; threshold: number }) {
  if (item.amount === 0) return "empty";
  if (item.amount <= item.threshold) return "low";
  return "good";
}

export function usePantry(categoryId: string, householdId: string | undefined) {
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  const categories = usePantryCategories(householdId);
  const { items, isLoading } = usePantryItems(householdId);

  const editItemMutation = useEditItem();
  const updateStockMutation = useUpdateStock();
  const deleteItemMutation = useDeleteItem();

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
        categoryId?: string;
        amount?: number;
        unit?: string | null;
        threshold?: number;
        autoRestock?: boolean;
      },
    ) => {
      await editItemMutation(itemId as Id<"pantryItems">, {
        name: data.name,
        amount: data.amount,
        unit: data.unit,
        threshold: data.threshold,
        autoRestock: data.autoRestock,
      });
      setEditingItemId(null);
    },
    [editItemMutation],
  );

  const { guardOnline } = useOfflineGuard();
  const deleteItem = useCallback(
    (itemId: string) => {
      if (!guardOnline()) return;
      const name = items.find((item) => item._id === itemId)?.name;
      deleteWithUndo({
        id: `pantryItem:${itemId}`,
        message: name ? `Deleted ${name}` : "Item deleted",
        commit: () => deleteItemMutation(itemId as Id<"pantryItems">),
      });
    },
    [deleteItemMutation, guardOnline, items],
  );

  return {
    category,
    itemCount,
    lowCount,
    emptyCount,
    emptyItems,
    lowItems,
    stockItems,
    isLoading,
    activeTab,
    setActiveTab,
    editingItemId,
    setEditingItemId,
    updateStock,
    editItem,
    deleteItem,
  };
}
