import { useState } from "react";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { cn } from "@/lib/utils";

export function ListOptionsSheet({
  open,
  onClose,
  onExitComplete,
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
  onExitComplete?: () => void;
  listName: string;
  isRestock?: boolean;
  isArchived?: boolean;
  onRename?: () => void;
  onChangeGroupBy?: () => void;
  onArchive?: () => void;
  onUnarchive?: () => void;
  onDelete?: () => void;
}) {
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  return (
    <>
      <BottomSheet
        open={open}
        onOpenChange={onClose}
        onExitComplete={onExitComplete}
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
                onClick={() => setDeleteConfirmOpen(true)}
              />
            </>
          )}
          <div className="my-1 h-px bg-border" />
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            className="h-auto w-full py-3 text-foreground"
          >
            Cancel
          </Button>
        </div>
      </BottomSheet>
      <ConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        title={`Delete ${listName}?`}
        description="This list and all of its items will be permanently deleted."
        confirmLabel="Delete list"
        onConfirm={async () => {
          await onDelete?.();
          onClose();
        }}
      />
    </>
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
    <Button
      type="button"
      variant="ghost"
      onClick={onClick}
      className={cn(
        "h-auto w-full justify-start gap-3 px-3 py-3",
        destructive ? "text-destructive" : "text-foreground",
      )}
    >
      {label}
    </Button>
  );
}
