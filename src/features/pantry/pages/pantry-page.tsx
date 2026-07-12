import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { useSheetStore } from "@/store/index";
import { useHousehold } from "@/hooks/use-household";
import { usePantryDashboard } from "../api";
import { DashboardStats } from "../components/dashboard-stats";
import { CategoryCard } from "../components/category-card";
import { PantriEmpty } from "@/components/ui/empty-states/pantri-empty";

export function PantryPage() {
  const { household, isLoading: householdLoading } = useHousehold();
  const householdId = household?._id;
  const { data, isLoading: dashboardLoading } = usePantryDashboard(householdId);
  const { open } = useSheetStore();

  if (householdLoading || dashboardLoading) return null;

  if (!data || data.stats.totalItems === 0) {
    return <PantriEmpty onAddItem={() => open("add-items")} />;
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Stats */}
      <DashboardStats stats={data.stats} />

      {/* Section header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="flex items-center justify-between"
      >
        <h2 className="text-sm font-medium text-foreground">All categories</h2>
        <Button variant="outline" size="sm" onClick={() => open("add-items")}>
          <Icon icon={Add01Icon} size={16} />
          Add Items
        </Button>
      </motion.div>

      {/* Category grid */}
      <div className="flex flex-col gap-3">
        {data.categories.map((summary, index) => (
          <CategoryCard
            key={summary.category._id}
            summary={summary}
            index={index}
          />
        ))}
      </div>
    </div>
  );
}
