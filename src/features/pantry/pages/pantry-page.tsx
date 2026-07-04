import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { useSheetStore } from "@/store";
import { pantryCategories, getPantryStats } from "../data";
import { DashboardStats } from "../components/dashboard-stats";
import { CategoryCard } from "../components/category-card";

export function PantryPage() {
  const stats = getPantryStats(pantryCategories);
  const { open } = useSheetStore();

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
          onClick={() => open("add-items")}
        >
          <Icon icon={Add01Icon} size={16} />
          Add Items
        </Button>
      </motion.div>

      {/* Category grid */}
      <div className="flex flex-col gap-3">
        {pantryCategories.map((category, index) => (
          <CategoryCard
            key={category.id}
            category={category}
            index={index}
          />
        ))}
      </div>
    </div>
  );
}
