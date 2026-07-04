import { useState } from "react";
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
import { getListDetail, groupItems } from "../data";
import { ListProgressBar } from "../components/list-progress-bar";
import { ListGroupHeader } from "../components/list-group-header";
import { ListItemRow } from "../components/list-item-row";
import { InlineAddItem } from "../components/inline-add-item";
import type { ListItem, GroupBy } from "../types";

export function ListDetailPage({ listId }: { listId: string }) {
  const list = getListDetail(listId);
  const [items, setItems] = useState<ListItem[]>(list?.items ?? []);
  const [groupBy, setGroupBy] = useState<GroupBy>(list?.groupBy ?? "category");
  const { open } = useSheetStore();

  if (!list) return null;

  const tickedCount = items.filter((i) => i.ticked).length;
  const allTicked = items.length > 0 && tickedCount === items.length;

  const handleToggle = (id: string, ticked: boolean) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ticked } : item)),
    );
  };

  const handleAdd = (name: string) => {
    const newItem: ListItem = {
      id: `new-${crypto.randomUUID()}`,
      name,
      categoryId: null,
      categoryName: "Uncategorized",
      categoryColor: "#94A3B8",
      amount: null,
      unit: null,
      ticked: false,
      origin: "manual",
    };
    setItems((prev) => [...prev, newItem]);
  };

  const handleDelete = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const grouped = groupItems(items, groupBy);

  return (
    <div className="flex flex-col gap-5 pb-32">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link
          to="/app/shopping-lists"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground transition-colors hover:text-primary"
        >
          <Icon icon={ArrowLeft01Icon} size={16} />
          Lists
        </Link>
        <h1 className="text-lg font-semibold text-foreground">{list.name}</h1>
        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9"
          onClick={() =>
            open("list-options", { listId: list.id, listName: list.name })
          }
        >
          <Icon icon={MoreVerticalIcon} size={18} />
        </Button>
      </div>

      {/* List info */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-2"
      >
        <div className="flex items-center justify-between">
          <p className="text-sm text-para">
            {items.length} items · {tickedCount} ticked
          </p>
          <div className="flex gap-1 rounded-lg border border-border bg-card p-1">
            <button
              onClick={() => setGroupBy("category")}
              className={
                groupBy === "category"
                  ? "rounded-md bg-foreground px-3 py-1 text-xs font-medium text-background"
                  : "rounded-md px-3 py-1 text-xs text-para transition-colors hover:text-foreground"
              }
            >
              Category
            </button>
            <button
              onClick={() => setGroupBy("aisle")}
              className={
                groupBy === "aisle"
                  ? "rounded-md bg-foreground px-3 py-1 text-xs font-medium text-background"
                  : "rounded-md px-3 py-1 text-xs text-para transition-colors hover:text-foreground"
              }
            >
              Aisle
            </button>
          </div>
        </div>
        <ListProgressBar tickedCount={tickedCount} totalCount={items.length} />

        {/* All completed celebration */}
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

      {/* Grouped items */}
      <div className="flex flex-col gap-1">
        {grouped.map(([groupName, groupItems]) => (
          <div key={groupName} className="flex flex-col gap-2">
            <ListGroupHeader
              label={groupName}
              itemCount={groupItems.length}
              tickedCount={groupItems.filter((i) => i.ticked).length}
            />
            <div className="flex flex-col gap-2">
              {groupItems.map((item) => (
                <ListItemRow
                  key={item.id}
                  item={item}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Inline add */}
      <InlineAddItem
        onAdd={handleAdd}
        placeholder={`Add item to ${list.name}...`}
      />
    </div>
  );
}
