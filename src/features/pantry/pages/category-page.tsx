import { useState } from "react";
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
import { pantryCategories } from "../data";
import { PantryItem } from "../components/pantry-item";
import { PantryItemExpanded } from "../forms/pantry-item-expanded";
import type { PantryItem as PantryItemType } from "../types";

type FilterTab = "all" | "low" | "expiring" | "in-stock";

const TABS: { id: FilterTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "low", label: "Running low" },
  { id: "expiring", label: "Expiring soon" },
  { id: "in-stock", label: "In stock" },
];

function getItemStatus(item: PantryItemType) {
  const now = new Date();
  const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

  if (item.expiryDate && new Date(item.expiryDate) <= threeDaysFromNow) {
    return "expiring";
  }
  if (item.amount <= item.threshold) {
    return "low";
  }
  return "good";
}

export function CategoryPage({ categoryId }: { categoryId: string }) {
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [items, setItems] = useState(() => {
    const category = pantryCategories.find((c) => c.id === categoryId);
    return category?.items ?? [];
  });
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const { open } = useSheetStore();

  const category = pantryCategories.find((c) => c.id === categoryId);
  if (!category) return null;

  const filteredItems = items.filter((item) => {
    const status = getItemStatus(item);
    switch (activeTab) {
      case "low":
        return status === "low";
      case "expiring":
        return status === "expiring";
      case "in-stock":
        return status === "good";
      default:
        return true;
    }
  });

  const attentionItems = filteredItems.filter(
    (item) => getItemStatus(item) !== "good",
  );
  const stockItems = filteredItems.filter(
    (item) => getItemStatus(item) === "good",
  );

  const lowCount = items.filter((item) => getItemStatus(item) === "low").length;
  const expiringCount = items.filter(
    (item) => getItemStatus(item) === "expiring",
  ).length;

  const handleUpdateStock = (id: string, newAmount: number) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, amount: newAmount } : item)),
    );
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
            {items.length} items · last updated 2h ago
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
              editingItemId === item.id ? (
                <PantryItemExpanded
                  key={item.id}
                  item={item}
                  categoryId={categoryId}
                  onSave={(data) => {
                    setItems((prev) =>
                      prev.map((i) =>
                        i.id === item.id
                          ? {
                              ...i,
                              name: data.name,
                              amount: data.amount,
                              unit: data.unit ?? null,
                              threshold: data.threshold,
                              expiryDate: data.expiryDate ?? null,
                            }
                          : i,
                      ),
                    );
                    setEditingItemId(null);
                  }}
                  onCancel={() => setEditingItemId(null)}
                />
              ) : (
                <PantryItem
                  key={item.id}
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
              editingItemId === item.id ? (
                <PantryItemExpanded
                  key={item.id}
                  item={item}
                  categoryId={categoryId}
                  onSave={(data) => {
                    setItems((prev) =>
                      prev.map((i) =>
                        i.id === item.id
                          ? {
                              ...i,
                              name: data.name,
                              amount: data.amount,
                              unit: data.unit ?? null,
                              threshold: data.threshold,
                              expiryDate: data.expiryDate ?? null,
                            }
                          : i,
                      ),
                    );
                    setEditingItemId(null);
                  }}
                  onCancel={() => setEditingItemId(null)}
                />
              ) : (
                <PantryItem
                  key={item.id}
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
