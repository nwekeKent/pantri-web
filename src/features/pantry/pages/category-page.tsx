import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { ArrowLeft01Icon, Add01Icon } from "@hugeicons/core-free-icons";
import { useSheetStore } from "@/store";
import { useHousehold } from "@/hooks/use-household";
import { PantryItem } from "../components/pantry-item";
import { PantryItemExpanded } from "../forms/pantry-item-expanded";
import { usePantry, TABS } from "../hooks/use-pantry";

export function CategoryPage({ categoryId }: { categoryId: string }) {
  const { household } = useHousehold();
  const householdId = household?._id;
  const { open } = useSheetStore();

  const {
    category,
    itemCount,
    lowCount,
    attentionItems,
    stockItems,
    isLoading,
    activeTab,
    setActiveTab,
    editingItemId,
    setEditingItemId,
    updateStock,
    editItem,
  } = usePantry(categoryId, householdId);

  if (!category || isLoading) return null;

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="relative flex items-center justify-center">
        <Link
          to="/app"
          className="absolute left-0 inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground transition-colors hover:text-primary"
        >
          <Icon icon={ArrowLeft01Icon} size={16} />
          Pantry
        </Link>
        <h1 className="text-lg font-semibold text-foreground">
          {category.name}
        </h1>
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
          <p className="text-xs text-para">{itemCount} items</p>
          <div className="mt-1.5 flex gap-2">
            {lowCount > 0 && (
              <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-500">
                {lowCount} running low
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
                  onSave={(data) => editItem(item._id, data)}
                  onCancel={() => setEditingItemId(null)}
                />
              ) : (
                <PantryItem
                  key={item._id}
                  item={item}
                  onUpdateStock={updateStock}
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
                  onSave={(data) => editItem(item._id, data)}
                  onCancel={() => setEditingItemId(null)}
                />
              ) : (
                <PantryItem
                  key={item._id}
                  item={item}
                  onUpdateStock={updateStock}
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
