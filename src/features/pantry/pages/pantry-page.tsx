import { useMemo } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { useSheetStore } from "@/store";
import { useHousehold } from "@/hooks/use-household";
import { usePantryCategories, usePantryItems } from "../hooks";
import { DashboardStats } from "../components/dashboard-stats";
import { CategoryCard } from "../components/category-card";
import { PantriEmpty } from "@/components/ui/empty-states/pantri-empty";
import type { PantryItem } from "../types";

export function PantryPage() {
  const { household, isLoading: householdLoading } = useHousehold();
  const householdId = household?._id;
  const categories = usePantryCategories(householdId);
  const { items, stats, isLoading: itemsLoading } = usePantryItems(householdId);
  const { open } = useSheetStore();

  const itemsByCategory = useMemo(() => {
    const map = new Map<string, PantryItem[]>();
    for (const item of items) {
      const list = map.get(item.categoryId) ?? [];
      list.push(item);
      map.set(item.categoryId, list);
    }
    return map;
  }, [items]);

  if (householdLoading || itemsLoading) return null;

  if (items.length === 0) {
    return (
      <PantriEmpty
        onAddItem={() => open("add-items", { householdId: household?._id })}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Stats */}
      <DashboardStats stats={stats} />

      {/* Section header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="flex items-center justify-between"
      >
        <h2 className="text-sm font-medium text-foreground">All categories</h2>
        <Button
          variant="outline"
          size="sm"
          onClick={() => open("add-items", { householdId: household?._id })}
        >
          <Icon icon={Add01Icon} size={16} />
          Add Items
        </Button>
      </motion.div>

      {/* Category grid */}
      <div className="flex flex-col gap-3">
        {categories?.map((category, index) => (
          <CategoryCard
            key={category._id}
            category={category}
            index={index}
            items={itemsByCategory.get(category._id) ?? []}
          />
        ))}
      </div>
    </div>
  );
}
