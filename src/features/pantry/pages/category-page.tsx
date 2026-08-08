import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft01Icon, Add01Icon } from "@hugeicons/core-free-icons";
import { useSheetStore } from "@/store/index";
import { useHousehold } from "@/hooks/use-household";
import { PantryItem } from "../components/pantry-item";
import { PantryItemExpanded } from "../forms/pantry-item-expanded";
import { usePantry, TABS } from "../hooks/use-pantry";
import type { PantryItem as PantryItemType } from "../types";

const SECTION_HEIGHT_TRANSITION = {
  type: "spring" as const,
  stiffness: 400,
  damping: 40,
};

function AnimatedSectionHeight({ children }: { children: ReactNode }) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();

  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    const updateHeight = () => {
      const nextHeight = Math.ceil(content.getBoundingClientRect().height);
      setHeight((currentHeight) =>
        currentHeight === nextHeight ? currentHeight : nextHeight,
      );
    };

    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(content);

    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      initial={false}
      animate={{ height: height ?? "auto" }}
      transition={SECTION_HEIGHT_TRANSITION}
      className="overflow-hidden"
    >
      <div ref={contentRef}>{children}</div>
    </motion.div>
  );
}

export function CategoryPage({ categoryId }: { categoryId: string }) {
  const { household, canWrite } = useHousehold();
  const householdId = household?._id;
  const { open } = useSheetStore();

  const {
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
  } = usePantry(categoryId, householdId);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-8">
        <div className="relative flex items-center justify-center py-2">
          <Skeleton className="absolute left-0 h-9 w-24 rounded-lg" />
          <Skeleton className="h-6 w-40" />
        </div>
        <div className="flex items-center gap-3">
          <Skeleton className="h-14 w-14 rounded-lg" />
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-3 w-20" />
            <div className="mt-1.5 flex gap-2">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          </div>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Skeleton className="h-9 w-24 shrink-0 rounded-full" />
          <Skeleton className="h-9 w-24 shrink-0 rounded-full" />
          <Skeleton className="h-9 w-24 shrink-0 rounded-full" />
        </div>
        <div className="flex flex-col gap-3">
          <Skeleton className="h-3 w-20" />
          <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-12" />
            </div>
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-12" />
            </div>
          </div>
        </div>
        <Skeleton className="mx-auto h-10 w-full max-w-xs rounded-lg" />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="flex min-h-[calc(var(--app-viewport-height)-12rem)] flex-col items-center justify-center gap-4 text-center">
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-semibold text-foreground">
            Category not found
          </h1>
          <p className="max-w-xs text-sm text-para">
            This category may have been deleted or you may no longer have access.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/app">Back to pantry</Link>
        </Button>
      </div>
    );
  }

  const renderItem = (pantryItem: PantryItemType) => {
    if (canWrite && editingItemId === pantryItem._id) {
      return (
        <PantryItemExpanded
          item={pantryItem}
          categoryId={categoryId}
          householdId={householdId}
          onSave={(data) => editItem(pantryItem._id, data)}
          onCancel={() => setEditingItemId(null)}
        />
      );
    }

    return (
      <PantryItem
        item={pantryItem}
        onUpdateStock={canWrite ? updateStock : undefined}
        onEdit={canWrite ? setEditingItemId : undefined}
        onAddToList={
          canWrite ? (itemId) => open("add-to-list", { itemId }) : undefined
        }
        onDelete={canWrite ? deleteItem : undefined}
      />
    );
  };

  const visibleItemCount = emptyItems.length + lowItems.length + stockItems.length;
  const emptyMessage =
    activeTab === "empty"
      ? "No out-of-stock items"
      : activeTab === "low"
        ? "No items running low"
        : activeTab === "in-stock"
          ? "No in-stock items"
          : "No items in this category";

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
        <h1 className="min-w-0 max-w-[calc(100%-8rem)] truncate text-lg font-semibold text-foreground" title={category.name}>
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
          className="flex h-14 w-14 items-center justify-center rounded-lg text-2xl"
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
            {emptyCount > 0 && (
              <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-medium text-destructive">
                {emptyCount} out of stock
              </span>
            )}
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
          <Button
            key={tab.id}
            type="button"
            variant={activeTab === tab.id ? "default" : "outline"}
            aria-pressed={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="shrink-0 px-4"
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Items list */}
      <div className="flex flex-col gap-3">
        <AnimatePresence mode="popLayout">
          {emptyItems.length > 0 && (
            <motion.div
              key="out-of-stock-section"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="w-full"
            >
              <AnimatedSectionHeight>
                <div className="flex flex-col gap-2">
                  <h3 className="text-xs font-medium uppercase tracking-wider text-destructive">
                    Out of stock
                  </h3>
                  <div className="flex flex-col gap-2">
                    {emptyItems.map((item) => (
                      <div key={item._id}>{renderItem(item)}</div>
                    ))}
                  </div>
                </div>
              </AnimatedSectionHeight>
            </motion.div>
          )}

          {lowItems.length > 0 && (
            <motion.div
              key="low-section"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="w-full"
            >
              <AnimatedSectionHeight>
                <div className="flex flex-col gap-2">
                  <h3 className="text-xs font-medium uppercase tracking-wider text-amber-500">
                    Running low
                  </h3>
                  <div className="flex flex-col gap-2">
                    {lowItems.map((item) => (
                      <div key={item._id}>{renderItem(item)}</div>
                    ))}
                  </div>
                </div>
              </AnimatedSectionHeight>
            </motion.div>
          )}

          {stockItems.length > 0 && (
            <motion.div
              key="stock-section"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ type: "spring", stiffness: 400, damping: 40 }}
              className="w-full"
            >
              <AnimatedSectionHeight>
                <div className="flex flex-col gap-2">
                  <h3 className="text-xs font-medium uppercase tracking-wider text-para">
                    In stock
                  </h3>
                  <div className="flex flex-col gap-2">
                    {stockItems.map((item) => (
                      <div key={item._id}>{renderItem(item)}</div>
                    ))}
                  </div>
                </div>
              </AnimatedSectionHeight>
            </motion.div>
          )}
        </AnimatePresence>

        {visibleItemCount === 0 && (
          <div className="rounded-2xl border border-dashed border-border bg-card/60 px-4 py-8 text-center">
            <p className="text-sm font-medium text-foreground">{emptyMessage}</p>
            <p className="mt-1 text-xs text-para">
              {canWrite
                ? "Add an item or choose a different filter."
                : "Choose a different filter to view other items."}
            </p>
          </div>
        )}
      </div>

      {/* Add button */}
      {canWrite ? (
        <Button
          variant="outline"
          className="mx-auto w-full max-w-xs gap-2"
          onClick={() => open("add-items", { categoryId })}
        >
          <Icon icon={Add01Icon} size={16} />
          Add {category.name.toLowerCase()} item
        </Button>
      ) : null}
    </div>
  );
}
