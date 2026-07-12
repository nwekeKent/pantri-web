import { useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { useSheetStore } from "@/store/index";
import { useHousehold } from "@/hooks/use-household";
import { useLists } from "../hooks/use-lists";
import { ListCard } from "../components/list-card";
import { ListsEmpty } from "@/components/ui/empty-states/lists-empty";

export function ListsPage() {
  const { household } = useHousehold();
  const householdId = household?._id;
  const { restockList, active, archived, getOriginBreakdown, isLoading } =
    useLists(householdId);
  const [showArchived, setShowArchived] = useState(false);
  const { open } = useSheetStore();

  if (isLoading) return null;

  return (
    <div className="flex flex-col gap-5 pb-24">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-between"
      >
        <h1 className="text-lg font-semibold text-foreground">Lists</h1>
        <Button
          variant="outline"
          size="sm"
          onClick={() => open("new-list", { householdId })}
        >
          <Icon icon={Add01Icon} size={16} />
          New list
        </Button>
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
          <button
            onClick={() => setShowArchived(!showArchived)}
            className="flex items-center gap-2 text-sm text-para transition-colors hover:text-foreground"
          >
            <span>Archived ({archived.length})</span>
            <span className="text-xs">{showArchived ? "▲" : "▼"}</span>
          </button>
          {showArchived && (
            <div className="flex flex-col gap-3">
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
          onRestockList={() => open("new-list", { householdId })}
          onCustomList={() => open("new-list", { householdId })}
        />
      )}
    </div>
  );
}
