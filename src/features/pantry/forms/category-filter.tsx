import { cn } from "@/lib/utils";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { usePantryCategories } from "../api/use-pantry-categories";
import { useHousehold } from "@/hooks/use-household";

interface CategoryFilterSheetProps {
  open: boolean;
  onClose: () => void;
  selected: string | null;
  onSelect: (categoryId: string | null) => void;
}

export function CategoryFilterSheet({
  open,
  onClose,
  selected,
  onSelect,
}: CategoryFilterSheetProps) {
  const { household } = useHousehold();
  const categories = usePantryCategories(household?._id) ?? [];
  return (
    <BottomSheet
      open={open}
      onOpenChange={onClose}
      title="Filter by category"
      snapPoints={[0.4]}
    >
      <div className="flex flex-col gap-1">
        {/* All */}
        <button
          onClick={() => {
            onSelect(null);
            onClose();
          }}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors hover:bg-muted",
            selected === null
              ? "bg-primary/10 text-primary"
              : "text-foreground",
          )}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-base">
            📋
          </span>
          All categories
        </button>

        <div className="my-1 h-px bg-border" />

        {categories.map((cat) => (
          <button
            key={cat._id}
            onClick={() => {
              onSelect(cat._id);
              onClose();
            }}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors hover:bg-muted",
              selected === cat._id
                ? "bg-primary/10 text-primary"
                : "text-foreground",
            )}
          >
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg text-base"
              style={{ backgroundColor: `${cat.color}20` }}
            >
              {cat.emoji}
            </span>
            {cat.name}
          </button>
        ))}
      </div>
    </BottomSheet>
  );
}
