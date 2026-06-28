import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { PantriEmptySvg } from "@/components/ui/empty-states/icons/pantri-empty-svg";

interface PantriEmptyProps {
  onAddItem?: () => void;
}

export function PantriEmpty({ onAddItem }: PantriEmptyProps) {
  return (
    <div className="flex flex-col items-center gap-6 text-card text-center">
      {/* SVG illustration */}

      <PantriEmptySvg className="w-auto h-20 text-para" />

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
      <div className="flex flex-col items-center gap-2">
        <Button onClick={onAddItem}>
          <Icon icon={Add01Icon} data-icon="inline-start" />
          Add first item
        </Button>
        <span className="text-xs text-muted-foreground">
          Takes less than 30 seconds
        </span>
      </div>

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

        <div className="flex items-start gap-3 rounded-lg bg-card/50 px-3 py-2.5">
          <span className="mt-0.5 size-1.5 rounded-full bg-destructive shrink-0" />
          <p className="text-left text-xs text-para leading-relaxed">
            <span className="font-medium text-foreground">
              Add an expiry date
            </span>{" "}
            to perishables so you never find something that&apos;s gone off at
            the back of the fridge.
          </p>
        </div>
      </div>
    </div>
  );
}
