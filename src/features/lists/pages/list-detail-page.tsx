import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import {
  ArrowLeft01Icon,
  MoreVerticalIcon,
  CheckIcon,
} from "@hugeicons/core-free-icons";
import { useSheetStore } from "@/store";
import { useHousehold } from "@/hooks/use-household";
import { usePantryCategories } from "@/features/pantry";
import { useListDetail } from "../hooks";
import { InlineAddItem } from "../components/inline-add-item";
import { ListProgressBar } from "../components/list-progress-bar";
import { ListGroupHeader } from "../components/list-group-header";
import { ListItemRow } from "../components/list-item-row";

export function ListDetailPage({ listId }: { listId: string }) {
  const { household } = useHousehold();
  const householdId = household?._id;
  const categories = usePantryCategories(householdId) ?? [];
  const {
    list,
    items,
    grouped,
    tickedCount,
    isLoading,
    toggleItem,
    addItem,
    deleteItem,
  } = useListDetail(listId, categories);
  const { open } = useSheetStore();

  if (isLoading || !list) return null;

  const allTicked = items.length > 0 && tickedCount === items.length;

  return (
    <div className="flex flex-col gap-5 pb-32">
      <div className="relative flex items-center justify-center">
        <Link
          to="/app/shopping-lists"
          className="absolute left-0 inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground transition-colors hover:text-primary"
        >
          <Icon icon={ArrowLeft01Icon} size={16} />
          Lists
        </Link>
        <h1 className="text-lg font-semibold text-foreground">{list.name}</h1>
        <Button
          variant="outline"
          size="icon"
          className="absolute right-0 h-9 w-9"
          onClick={() =>
            open("list-options", {
              listId: list._id,
              listName: list.name,
              isRestock: list.type === "restock",
              isArchived: !!list.archivedAt,
            })
          }
        >
          <Icon icon={MoreVerticalIcon} size={18} />
        </Button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-2"
      >
        <div className="flex items-center justify-between">
          <p className="text-sm text-para">
            {items.length} items · {tickedCount} ticked
          </p>
        </div>
        <ListProgressBar tickedCount={tickedCount} totalCount={items.length} />

        <AnimatePresence>
          {allTicked && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-500"
            >
              <Icon icon={CheckIcon} size={16} />
              All items checked!
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="flex flex-col gap-1">
        {grouped.map(([groupName, groupItems]) => (
          <motion.div
            key={groupName}
            layout
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="flex flex-col gap-2"
          >
            <ListGroupHeader
              label={groupName}
              itemCount={groupItems.length}
              tickedCount={groupItems.filter((i) => i.ticked).length}
            />
            <motion.div
              layout
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="flex flex-col gap-2"
            >
              {groupItems.map((item) => (
                <ListItemRow
                  key={item._id}
                  item={item}
                  onToggle={(id, ticked) => toggleItem(id, ticked)}
                  onDelete={(id) => deleteItem(id)}
                />
              ))}
            </motion.div>
          </motion.div>
        ))}
      </div>

      <InlineAddItem
        onAdd={(name) => addItem(name)}
        placeholder="Add item..."
      />
    </div>
  );
}
