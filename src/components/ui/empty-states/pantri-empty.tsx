import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { PantriEmptySvg } from "@/components/ui/empty-states/icons/pantri-empty-svg";

interface PantriEmptyProps {
  onAddItem?: () => void;
}

export function PantriEmpty({ onAddItem }: PantriEmptyProps) {
  return (
    <div className="flex min-h-[calc(var(--app-viewport-height)-12rem)] flex-col items-center justify-center gap-8 py-8 text-center">
      {/* SVG illustration */}

      <PantriEmptySvg className="w-auto max-w-full h-15 text-para/30 dark:text-card" />

      {/* Heading */}
      <div className="flex flex-col items-center gap-2">
        <h2 className="text-lg font-semibold text-foreground">
          Your pantry is empty
        </h2>
        <p className="max-w-xs text-sm text-para leading-relaxed">
          Start by adding the things you keep at home — food, cleaning supplies,
          anything you restock regularly.
        </p>
      </div>

      {/* CTA */}
      {onAddItem ? (
        <div className="flex flex-col items-center">
          <Button size="lg" onClick={onAddItem}>
            <Icon icon={Add01Icon} data-icon="inline-start" />
            Add first item
          </Button>
        </div>
      ) : null}

      {/* Tips */}
      <div className="flex flex-col gap-3 max-w-xs w-full">
        <div className="flex items-start gap-3 rounded-lg bg-card/50 px-3 py-2.5">
          <span className="mt-0.5 size-1.5 rounded-full bg-primary shrink-0" />
          <p className="text-left text-xs text-para leading-relaxed">
            <span className="font-medium text-foreground">
              Set a minimum threshold
            </span>{" "}
            on each item and Pantri will auto-add it to your shopping list when
            stock runs low.
          </p>
        </div>
      </div>
    </div>
  );
}
