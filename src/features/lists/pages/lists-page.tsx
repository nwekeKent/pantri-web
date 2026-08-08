import { useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { useSheetStore } from "@/store/index";
import { useHousehold } from "@/hooks/use-household";
import { useLists } from "../hooks/use-lists";
import { ListCard } from "../components/list-card";
import { ListsEmpty } from "@/components/ui/empty-states/lists-empty";

export function ListsPage() {
  const { household, canWrite } = useHousehold();
  const householdId = household?._id;
  const { restockList, active, archived, getOriginBreakdown, isLoading } =
    useLists(householdId);
  const [showArchived, setShowArchived] = useState(false);
  const { open } = useSheetStore();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5 pb-24">
        <div className="flex items-center justify-between">
          <Skeleton className="h-7 w-16" />
          <Skeleton className="h-9 w-24 rounded-lg" />
        </div>
        <div className="flex flex-col gap-3">
          <Skeleton className="h-4 w-24" />
          <ListCardSkeleton />
        </div>
        <div className="flex flex-col gap-3">
          <Skeleton className="h-4 w-24" />
          <ListCardSkeleton />
          <ListCardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 pb-24">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-between"
      >
        <h1 className="text-lg font-semibold text-foreground">Lists</h1>
        {canWrite ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => open("new-list", { householdId })}
          >
            <Icon icon={Add01Icon} size={16} />
            New list
          </Button>
        ) : null}
      </motion.div>

      {restockList && (
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-foreground">Restock list</h2>
          <ListCard
            list={restockList}
            index={0}
            originBreakdown={getOriginBreakdown(restockList._id)}
          />
        </div>
      )}

      {active.length > 0 && (
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-foreground">Your lists</h2>
          <div className="flex flex-col gap-3">
            {active.map((list, index) => (
              <ListCard
                key={list._id}
                list={list}
                index={index + 1}
                originBreakdown={getOriginBreakdown(list._id)}
              />
            ))}
          </div>
        </div>
      )}

      {archived.length > 0 && (
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={() => setShowArchived(!showArchived)}
            aria-expanded={showArchived}
            aria-controls="archived-lists"
            className="h-auto w-fit gap-2 px-0 py-0 text-sm text-para hover:bg-transparent hover:text-foreground"
          >
            <span>Archived ({archived.length})</span>
            <span className="text-xs">{showArchived ? "▲" : "▼"}</span>
          </Button>
          {showArchived && (
            <div id="archived-lists" className="flex flex-col gap-3">
              {archived.map((list, index) => (
                <ListCard
                  key={list._id}
                  list={list}
                  index={index}
                  originBreakdown={getOriginBreakdown(list._id)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {!restockList && active.length === 0 && archived.length === 0 && (
        <ListsEmpty
          onCustomList={
            canWrite ? () => open("new-list", { householdId }) : undefined
          }
        />
      )}
    </div>
  );
}

function ListCardSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
      </div>
      <Skeleton className="mt-3 h-2 w-full rounded-full" />
    </div>
  );
}
