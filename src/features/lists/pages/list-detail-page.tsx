import { Link, useRouter } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import {
  ArrowLeft01Icon,
  MoreVerticalIcon,
  CheckIcon,
  Archive01Icon,
  Delete01Icon,
  ShoppingCartCheck01Icon,
} from "@hugeicons/core-free-icons";
import { getErrorMessage } from "@/lib/utils";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useHousehold } from "@/hooks/use-household";
import { usePantryCategories } from "@/features/pantry";
import { useListDetail } from "../hooks";
import { InlineAddItem } from "../components/inline-add-item";
import { ListProgressBar } from "../components/list-progress-bar";
import { ListGroupHeader } from "../components/list-group-header";
import { ListItemRow } from "../components/list-item-row";
import { DoneShoppingSheet } from "../components/done-shopping-sheet";
import { EditListItemSheet } from "../components/edit-list-item-sheet";
import { useUnits } from "@/features/pantry/api/use-units";
import { useCurrentUser } from "@/hooks/use-current-user";

export function ListDetailPage({ listId }: { listId: string }) {
  const router = useRouter();
  const { household, canWrite, canTick } = useHousehold();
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
    completeShopping,
    clearTicked,
    editItem,
    findDuplicate,
    increaseAmount,
  } = useListDetail(listId, categories);
  const { unitNames } = useUnits(householdId);
  const { user } = useCurrentUser();
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const editingItem = editingItemId
    ? (items.find((i) => i._id === editingItemId) ?? null)
    : null;
  const handleEditItem = useCallback((id: string) => setEditingItemId(id), []);

  const archiveListMutation = useMutation(api.lists.archiveList);
  const unarchiveListMutation = useMutation(api.lists.unarchiveList);
  const deleteListMutation = useMutation(api.lists.deleteList);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [doneShoppingOpen, setDoneShoppingOpen] = useState(false);
  const handleToggleItem = useCallback(
    (id: string, ticked: boolean) => toggleItem(id, ticked),
    [toggleItem],
  );
  const handleDeleteItem = useCallback(
    (id: string) => deleteItem(id),
    [deleteItem],
  );

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5 pb-24">
        <div className="flex items-center gap-3 py-2">
          <div className="flex flex-1 justify-start">
            <Skeleton className="h-9 w-24 rounded-lg" />
          </div>
          <Skeleton className="h-6 w-40" />
          <div className="flex flex-1 justify-end">
            <Skeleton className="h-9 w-9 rounded-lg" />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-2 w-full rounded-full" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-24" />
          <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-12" />
            </div>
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
        <Skeleton className="h-10 w-full rounded-lg" />
      </div>
    );
  }

  if (!list) {
    return (
      <div className="flex min-h-[calc(var(--app-viewport-height)-12rem)] flex-col items-center justify-center gap-4 text-center">
        <div className="flex flex-col gap-1">
          <h1 className="text-lg font-semibold text-foreground">
            List not found
          </h1>
          <p className="max-w-xs text-sm text-para">
            This list may have been deleted or you may no longer have access.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/app/shopping-lists">Back to lists</Link>
        </Button>
      </div>
    );
  }

  const allTicked = items.length > 0 && tickedCount === items.length;
  const isRestock = list.type === "restock";
  const isArchived = !!list.archivedAt;

  const handleArchive = () => {
    if (isArchived) {
      unarchiveListMutation({
        listId: list._id as Id<"shoppingLists">,
      })
        .then(() => toast.success("List restored"))
        .catch((err) => {
          toast.error(`Could not restore: ${getErrorMessage(err)}`);
        });
    } else {
      const listId = list._id as Id<"shoppingLists">;
      router.navigate({ to: "/app/shopping-lists" });
      archiveListMutation({ listId })
        .then(() => toast.success("List archived"))
        .catch((err) => {
          toast.error(`Could not archive: ${getErrorMessage(err)}`);
        });
    }
  };

  const handleDelete = async () => {
    const listId = list._id as Id<"shoppingLists">;
    await toast.promise(deleteListMutation({ listId }), {
      loading: "Deleting list…",
      success: "List deleted",
      error: (err) => `Could not delete: ${getErrorMessage(err)}`,
    });
    await router.navigate({ to: "/app/shopping-lists" });
  };

  return (
    <div className="flex flex-col gap-5 pb-24">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 justify-start">
          <Link
            to="/app/shopping-lists"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground transition-colors hover:text-primary"
          >
            <Icon icon={ArrowLeft01Icon} size={16} />
            Lists
          </Link>
        </div>
        <h1 className="min-w-0 max-w-[50%] truncate text-center text-lg font-semibold text-foreground" title={list.name}>
          {list.name}
        </h1>
        <div className="flex flex-1 justify-end">
          {canWrite && !isRestock ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  aria-label={`Open actions for ${list.name}`}
                  variant="outline"
                  size="icon"
                  className="h-9 w-9"
                >
                  <Icon icon={MoreVerticalIcon} size={18} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-40">
                <DropdownMenuItem onClick={handleArchive}>
                  <Icon icon={Archive01Icon} size={16} />
                  {isArchived ? "Unarchive" : "Archive"}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setDeleteConfirmOpen(true)}
                >
                  <Icon icon={Delete01Icon} size={16} />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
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
          {!isArchived && canWrite && tickedCount > 0 ? (
            <Button
              size="sm"
              variant={allTicked ? "default" : "outline"}
              onClick={() => setDoneShoppingOpen(true)}
            >
              <Icon icon={ShoppingCartCheck01Icon} size={16} />
              Done shopping
            </Button>
          ) : null}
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

      {isArchived && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-sm text-amber-600 dark:text-amber-400">
          This list is archived and read-only. Restore it to make changes.
        </div>
      )}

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
                  onToggle={
                    !isArchived && canTick ? handleToggleItem : undefined
                  }
                  onDelete={
                    !isArchived && canWrite ? handleDeleteItem : undefined
                  }
                  onEdit={!isArchived && canWrite ? handleEditItem : undefined}
                  currentUserId={user?._id}
                />
              ))}
            </motion.div>
          </motion.div>
        ))}
      </div>

      {!isArchived && canWrite ? (
        <div className="mt-3">
          <InlineAddItem
            onAdd={addItem}
            placeholder="Add item..."
            findDuplicate={(name) => {
              const existing = findDuplicate(name);
              if (!existing) return null;
              return {
                name: existing.name,
                onIncrease: () => void increaseAmount(existing),
              };
            }}
          />
        </div>
      ) : null}

      <EditListItemSheet
        item={editingItem}
        categories={categories}
        unitNames={unitNames}
        onClose={() => setEditingItemId(null)}
        onSave={editItem}
      />

      <DoneShoppingSheet
        open={doneShoppingOpen}
        onClose={() => setDoneShoppingOpen(false)}
        listId={list._id}
        onConfirm={completeShopping}
        onClearOnly={clearTicked}
      />

      <ConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title={`Delete ${list.name}?`}
        description="This list and all of its items will be permanently deleted."
        confirmLabel="Delete list"
        onConfirm={handleDelete}
      />
    </div>
  );
}
