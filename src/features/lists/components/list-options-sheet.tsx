import { BottomSheet } from "@/components/motion/bottom-sheet";
import { cn } from "@/lib/utils";

export function ListOptionsSheet({
  open,
  onClose,
  listName,
  isRestock,
  isArchived,
  onRename,
  onChangeGroupBy,
  onArchive,
  onUnarchive,
  onDelete,
}: {
  open: boolean;
  onClose: () => void;
  listName: string;
  isRestock?: boolean;
  isArchived?: boolean;
  onRename?: () => void;
  onChangeGroupBy?: () => void;
  onArchive?: () => void;
  onUnarchive?: () => void;
  onDelete?: () => void;
}) {
  return (
    <BottomSheet
      open={open}
      onOpenChange={onClose}
      title={listName}
      snapPoints={isRestock ? [0.32] : [0.42]}
    >
      <div className="flex flex-col gap-1">
        {onRename ? <ActionButton label="Rename" onClick={onRename} /> : null}
        {onChangeGroupBy ? (
          <ActionButton label="Change group by" onClick={onChangeGroupBy} />
        ) : null}
        {!isRestock && (
          <>
            <div className="my-1 h-px bg-border" />
            {isArchived ? (
              <ActionButton label="Unarchive list" onClick={onUnarchive} />
            ) : (
              <ActionButton label="Archive list" onClick={onArchive} />
            )}
            <div className="my-1 h-px bg-border" />
            <ActionButton
              label="Delete list"
              destructive
              onClick={onDelete}
            />
          </>
        )}
        <div className="my-1 h-px bg-border" />
        <button
          onClick={onClose}
          className="w-full rounded-xl py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          Cancel
        </button>
      </div>
    </BottomSheet>
  );
}

function ActionButton({
  label,
  onClick,
  destructive,
}: {
  label: string;
  onClick?: () => void;
  destructive?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors hover:bg-muted",
        destructive ? "text-destructive" : "text-foreground",
      )}
    >
      {label}
    </button>
  );
}
