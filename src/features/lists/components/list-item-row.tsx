import { memo, type MouseEvent } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Delete01Icon, PencilEdit01Icon } from "@hugeicons/core-free-icons";
import type { ListItem as ListItemType } from "../types";

interface ListItemRowProps {
  item: ListItemType;
  onToggle?: (id: string, ticked: boolean) => void;
  onDelete?: (id: string) => void;
  onEdit?: (id: string) => void;
  /** Show "· Name" for rows added by someone other than this user. */
  currentUserId?: string;
}

const ORIGIN_STYLES = {
  auto: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  recipe: "bg-sky-500/10 text-sky-500 border-sky-500/20",
  manual: "",
};

const ORIGIN_LABELS = {
  auto: "Auto",
  recipe: "Recipe",
  manual: "",
};

export const ListItemRow = memo(function ListItemRow({
  item,
  onToggle: onToggleProp,
  onDelete: onDeleteProp,
  onEdit: onEditProp,
  currentUserId,
}: ListItemRowProps) {
  // Rows added offline have no server id yet; they can't be ticked or
  // removed until they sync.
  const isUnsyncedAdd = item._id.startsWith("pending:");
  const onToggle = isUnsyncedAdd ? undefined : onToggleProp;
  const onDelete = isUnsyncedAdd ? undefined : onDeleteProp;
  const onEdit = isUnsyncedAdd ? undefined : onEditProp;
  const addedBy =
    item.addedByName && item.addedBy && item.addedBy !== currentUserId
      ? item.addedByName
      : null;
  const handleToggle = () => {
    onToggle?.(item._id, !item.ticked);
  };

  const handleRowClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!onToggle) return;

    const target = event.target;
    if (
      target instanceof Element &&
      target.closest("button, a, input, select, textarea, [role='button']")
    ) {
      return;
    }

    handleToggle();
  };

  const qtyText = [
    item.amount ? `${item.amount}${item.unit ? ` ${item.unit}` : ""}` : "",
    addedBy ? `added by ${addedBy}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <motion.div
      layout
      onClick={handleRowClick}
      className={cn(
        "group relative flex items-center gap-3 rounded-xl border bg-card p-3 transition-colors hover:border-primary/20",
        onToggle && "cursor-pointer",
      )}
    >
      {/* Checkbox */}
      <button
        type="button"
        role="checkbox"
        aria-checked={item.ticked}
        aria-label={`${item.ticked ? "Uncheck" : "Check off"} ${item.name}`}
        disabled={!onToggle}
        onClick={(e) => {
          e.stopPropagation();
          handleToggle();
        }}
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200",
            item.ticked
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-transparent hover:border-primary/50",
            !onToggle && "cursor-not-allowed opacity-70",
        )}
      >
        {item.ticked && (
          <motion.svg
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 380, damping: 20 }}
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
          >
            <motion.path
              d="M2.5 7L5.5 10L11.5 4"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.2, delay: 0.05 }}
            />
          </motion.svg>
        )}
      </button>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "text-sm font-medium transition-colors duration-250",
            item.ticked
              ? "text-muted-foreground line-through"
              : "text-foreground",
          )}
        >
          {item.name}
          {item.pending && (
            <span
              className="ml-1.5 inline-block size-1.5 rounded-full bg-amber-500 align-middle"
              aria-label="Waiting to sync"
              title="Waiting to sync"
            />
          )}
        </p>
        {qtyText && (
          <p
            className={cn(
              "text-xs transition-colors duration-250",
              item.ticked ? "text-muted-foreground/60" : "text-para",
            )}
          >
            {qtyText}
          </p>
        )}
      </div>

      {/* Origin badge */}
      {item.origin !== "manual" && (
        <span
          className={cn(
            "shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium",
            ORIGIN_STYLES[item.origin],
          )}
        >
          {ORIGIN_LABELS[item.origin]}
        </span>
      )}

      {/* Edit button */}
      {onEdit && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0 text-para hover:text-foreground"
          aria-label={`Edit ${item.name}`}
          onClick={(e) => {
            e.stopPropagation();
            onEdit(item._id);
          }}
        >
          <Icon icon={PencilEdit01Icon} size={16} />
        </Button>
      )}

      {/* Delete button */}
      {onDelete && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
          aria-label={`Remove ${item.name}`}
          onClick={(e) => {
            e.stopPropagation();
            onDelete?.(item._id);
          }}
        >
          <Icon icon={Delete01Icon} size={16} />
        </Button>
      )}
    </motion.div>
  );
});
