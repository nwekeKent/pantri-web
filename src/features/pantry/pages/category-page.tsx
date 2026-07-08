import { useState, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import {
  ArrowLeft01Icon,
  Add01Icon,
  MoreVerticalIcon,
} from "@hugeicons/core-free-icons";
import { useSheetStore } from "@/store";
import { toast } from "@/lib/toast";
import { getErrorMessage } from "@/lib/toast-utils";
import { useHousehold } from "@/hooks/use-household";
import {
  usePantryCategories,
  usePantryItems,
  useEditItem,
  useUpdateStock,
} from "../hooks";
import { PantryItem } from "../components/pantry-item";
import { PantryItemExpanded } from "../forms/pantry-item-expanded";
import type { PantryItem as PantryItemType } from "../types";

type FilterTab = "all" | "low" | "empty" | "expiring" | "in-stock";

const TABS: { id: FilterTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "low", label: "Running low" },
  { id: "empty", label: "Out of stock" },
  { id: "expiring", label: "Expiring soon" },
  { id: "in-stock", label: "In stock" },
];

function getItemStatus(item: { amount: number; threshold: number; expiryDate?: number | undefined }) {
  if (item.amount === 0) return "empty";
  const now = Date.now();
  const threeDaysFromNow = now + 3 * 24 * 60 * 60 * 1000;
  if (item.expiryDate && item.expiryDate <= threeDaysFromNow) return "expiring";
  if (item.amount <= item.threshold) return "low";
  return "good";
}

export function CategoryPage({ categoryId }: { categoryId: string }) {
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const { open } = useSheetStore();

  const { household } = useHousehold();
  const householdId = household?._id;
  const categories = usePantryCategories(householdId);
  const { items, isLoading } = usePantryItems(householdId);
  const editItem = useEditItem();
  const updateStock = useUpdateStock();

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
          case "expiring":
            return status === "expiring";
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

  const lowCount = useMemo(
    () => categoryItems.filter((item) => getItemStatus(item) === "low").length,
    [categoryItems],
  );
  const expiringCount = useMemo(
    () => categoryItems.filter((item) => getItemStatus(item) === "expiring").length,
    [categoryItems],
  );

  if (!category || isLoading) return null;

  const handleUpdateStock = (itemId: string, newAmount: number) => {
    void toast.promise(updateStock(itemId as never, newAmount), {
      loading: "Updating…",
      success: "Stock updated",
      error: (err) => `Could not update stock: ${getErrorMessage(err)}`,
    });
  };

  const handleEditSave = (item: PantryItemType) => async (data: Parameters<typeof editItem>[1]) => {
    await editItem(item._id as never, {
      name: data.name,
      amount: data.amount,
      unit: data.unit,
      threshold: data.threshold,
      autoRestock: data.autoRestock,
      expiryDate: data.expiryDate,
    });
    setEditingItemId(null);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link
          to="/app"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground transition-colors hover:text-primary"
        >
          <Icon icon={ArrowLeft01Icon} size={16} />
          Pantry
        </Link>
        <h1 className="text-lg font-semibold text-foreground">
          {category.name}
        </h1>
        <Button variant="outline" size="icon" className="h-9 w-9">
          <Icon icon={MoreVerticalIcon} size={18} />
        </Button>
      </div>

      {/* Category info */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3"
      >
        <div
          className="flex h-14 w-14 items-center justify-center rounded-2xl text-2xl"
          style={{ backgroundColor: `${category.color}15` }}
        >
          {category.emoji}
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            {category.name}
          </h2>
          <p className="text-xs text-para">
            {categoryItems.length} items
          </p>
          <div className="mt-1.5 flex gap-2">
            {lowCount > 0 && (
              <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-500">
                {lowCount} running low
              </span>
            )}
            {expiringCount > 0 && (
              <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-500">
                {expiringCount} expiring soon
              </span>
            )}
          </div>
        </div>
      </motion.div>

      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={
              activeTab === tab.id
                ? "shrink-0 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background"
                : "shrink-0 rounded-full border border-border bg-card px-4 py-2 text-sm text-para transition-colors hover:text-foreground"
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Items list */}
      <div className="flex flex-col gap-3">
        {attentionItems.length > 0 && (
          <>
            <h3 className="text-xs font-medium uppercase tracking-wider text-para">
              Needs attention
            </h3>
            {attentionItems.map((item) =>
              editingItemId === item._id ? (
                <PantryItemExpanded
                  key={item._id}
                  item={item}
                  categoryId={categoryId}
                  householdId={householdId}
                  onSave={handleEditSave(item)}
                  onCancel={() => setEditingItemId(null)}
                />
              ) : (
                <PantryItem
                  key={item._id}
                  item={item}
                  onUpdateStock={handleUpdateStock}
                  onEdit={setEditingItemId}
                />
              ),
            )}
          </>
        )}

        {stockItems.length > 0 && (
          <>
            <h3
              className={
                attentionItems.length > 0
                  ? "mt-2 text-xs font-medium uppercase tracking-wider text-para"
                  : "text-xs font-medium uppercase tracking-wider text-para"
              }
            >
              In stock
            </h3>
            {stockItems.map((item) =>
              editingItemId === item._id ? (
                <PantryItemExpanded
                  key={item._id}
                  item={item}
                  categoryId={categoryId}
                  householdId={householdId}
                  onSave={handleEditSave(item)}
                  onCancel={() => setEditingItemId(null)}
                />
              ) : (
                <PantryItem
                  key={item._id}
                  item={item}
                  onUpdateStock={handleUpdateStock}
                  onEdit={setEditingItemId}
                />
              ),
            )}
          </>
        )}
      </div>

      {/* Add button */}
      <Button
        variant="outline"
        className="mx-auto w-full max-w-xs gap-2 rounded-full"
        onClick={() => open("add-items", { categoryId })}
      >
        <Icon icon={Add01Icon} size={16} />
        Add {category.name.toLowerCase()} item
      </Button>
    </div>
  );
}
