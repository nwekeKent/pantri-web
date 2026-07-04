import { useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { useSheetStore } from "@/store";
import { getLists, mockLists } from "../data";
import { ListCard } from "../components/list-card";
import { ListsEmpty } from "@/components/ui/empty-states/lists-empty";
import type { ListOrigin } from "../types";

function getOriginBreakdown(listId: string): Record<ListOrigin, number> {
  const list = mockLists.find((l) => l.id === listId);
  const counts: Record<ListOrigin, number> = { auto: 0, recipe: 0, manual: 0 };
  if (!list) return counts;
  for (const item of list.items) {
    counts[item.origin]++;
  }
  return counts;
}

export function ListsPage() {
  const lists = getLists();
  const [showArchived, setShowArchived] = useState(false);
  const { open } = useSheetStore();

  const monthlyList = lists.find((l) => l.type === "monthly");
  const activeCustom = lists.filter(
    (l) => l.type === "custom" && !l.archivedAt,
  );
  const archived = lists.filter((l) => l.type === "custom" && l.archivedAt);

  return (
    <div className="flex flex-col gap-5 pb-24">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-between"
      >
        <h1 className="text-lg font-semibold text-foreground">Lists</h1>
        <Button variant="outline" size="sm" onClick={() => open("new-list")}>
          <Icon icon={Add01Icon} size={16} />
          New list
        </Button>
      </motion.div>

      {monthlyList && (
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-foreground">
            Monthly restock
          </h2>
          <ListCard
            list={monthlyList}
            index={0}
            originBreakdown={getOriginBreakdown(monthlyList.id)}
          />
        </div>
      )}

      {/* Custom lists */}
      {activeCustom.length > 0 && (
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-foreground">Your lists</h2>
          <div className="flex flex-col gap-3">
            {activeCustom.map((list, index) => (
              <ListCard
                key={list.id}
                list={list}
                index={index + 1}
                originBreakdown={getOriginBreakdown(list.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Archived section */}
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
                  key={list.id}
                  list={list}
                  index={index}
                  originBreakdown={getOriginBreakdown(list.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!monthlyList && activeCustom.length === 0 && archived.length === 0 && (
        <ListsEmpty
          onMonthlyRestock={() => open("new-list")}
          onCustomList={() => open("new-list")}
        />
      )}
    </div>
  );
}
