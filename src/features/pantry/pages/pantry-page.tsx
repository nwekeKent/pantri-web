import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { useSheetStore } from "@/store/index";
import { useHousehold } from "@/hooks/use-household";
import { usePantryDashboard } from "../api";
import { DashboardStats } from "../components/dashboard-stats";
import { CategoryCard } from "../components/category-card";
import { PantriEmpty } from "@/components/ui/empty-states/pantri-empty";

export function PantryPage() {
  const { household, canWrite, isLoading: householdLoading } = useHousehold();
  const householdId = household?._id;
  const { data, isLoading: dashboardLoading } = usePantryDashboard(householdId);
  const { open } = useSheetStore();

  if (householdLoading || dashboardLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Skeleton className="h-28 w-full rounded-lg" />
          <Skeleton className="h-28 w-full rounded-lg" />
          <Skeleton className="h-28 w-full rounded-lg" />
        </div>
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-9 w-24 rounded-lg" />
        </div>
        <div className="flex flex-col gap-3">
          <CategoryCardSkeleton />
          <CategoryCardSkeleton />
          <CategoryCardSkeleton />
        </div>
      </div>
    );
  }

  if (!data || data.stats.totalItems === 0) {
    return (
      <PantriEmpty
        onAddItem={canWrite ? () => open("add-items") : undefined}
      />
    );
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
        {canWrite ? (
          <Button variant="outline" size="sm" onClick={() => open("add-items")}>
            <Icon icon={Add01Icon} size={16} />
            Add Items
          </Button>
        ) : null}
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

function CategoryCardSkeleton() {
  return (
    <div className="h-full rounded-lg border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
        <Skeleton className="h-5 w-12 rounded-full" />
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Skeleton className="h-5 w-14 rounded-lg" />
        <Skeleton className="h-5 w-20 rounded-lg" />
        <Skeleton className="h-5 w-12 rounded-lg" />
      </div>
      <Skeleton className="mt-3 h-1.5 w-full rounded-full" />
    </div>
  );
}
