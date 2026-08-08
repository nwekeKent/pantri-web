import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { ListsEmptySvg } from "@/components/ui/empty-states/icons/lists-empty-svg";

interface ListsEmptyProps {
  onCustomList?: () => void;
}

export function ListsEmpty({ onCustomList }: ListsEmptyProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 text-center">
      <ListsEmptySvg className="w-auto max-w-full h-40 text-card" />
      {/* Heading */}
      <div className="flex flex-col items-center gap-2">
        <h2 className="text-lg font-semibold text-foreground">No lists yet</h2>
        <p className="max-w-xs text-sm text-para leading-relaxed">
          Create a shopping list for a one-off trip or anything else you need to
          pick up.
        </p>
      </div>

      {/* CTAs */}
      {onCustomList ? (
        <div className="flex flex-col items-center gap-2">
          <Button onClick={onCustomList}>
            <Icon icon={Add01Icon} data-icon="inline-start" />
            Create list
          </Button>
        </div>
      ) : null}

      {/* Helper text */}
      <span className="max-w-xs text-xs text-para">
        Your household restock list is created automatically.
      </span>
    </div>
  );
}
