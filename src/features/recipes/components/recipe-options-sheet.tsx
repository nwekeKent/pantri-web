import { BottomSheet } from "@/components/motion/bottom-sheet";
import { cn } from "@/lib/utils";

export function RecipeOptionsSheet({
  open,
  onClose,
  recipeName,
  onEdit,
  onDuplicate,
  onDelete,
}: {
  open: boolean;
  onClose: () => void;
  recipeName: string;
  onEdit?: () => void;
  onDuplicate?: () => void;
  onDelete?: () => void;
}) {
  return (
    <BottomSheet
      open={open}
      onOpenChange={onClose}
      title={recipeName}
      snapPoints={[0.42]}
    >
      <div className="flex flex-col gap-1">
        <ActionButton label="Edit recipe" onClick={onEdit} />
        <ActionButton label="Duplicate recipe" onClick={onDuplicate} />
        <div className="my-1 h-px bg-border" />
        <ActionButton
          label="Delete recipe"
          destructive
          onClick={onDelete}
        />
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
