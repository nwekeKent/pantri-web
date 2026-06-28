import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Calendar01Icon, Add01Icon } from "@hugeicons/core-free-icons";
import { ListsEmptySvg } from "@/components/ui/empty-states/icons/lists-empty-svg";

interface ListsEmptyProps {
  onMonthlyRestock?: () => void;
  onCustomList?: () => void;
}

export function ListsEmpty({
  onMonthlyRestock,
  onCustomList,
}: ListsEmptyProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 text-center">
      <ListsEmptySvg className="w-full max-w-[600px] h-40 text-card" />
      {/* Heading */}
      <div className="flex flex-col items-center gap-2">
        <h2 className="text-lg font-semibold text-foreground">No lists yet</h2>
        <p className="max-w-xs text-sm text-para leading-relaxed">
          Create a shopping list for your monthly restock, a one-off trip, or
          anything else you need to pick up.
        </p>
      </div>

      {/* CTAs */}
      <div className="flex flex-col items-center gap-2">
        <Button onClick={onMonthlyRestock}>
          <Icon icon={Calendar01Icon} data-icon="inline-start" />
          Monthly restock
        </Button>
        <Button variant="outline" onClick={onCustomList}>
          <Icon icon={Add01Icon} data-icon="inline-start" />
          Custom list
        </Button>
      </div>

      {/* Helper text */}
      <span className="max-w-xs text-xs text-para">
        Low stock items from your pantry will auto-fill the monthly list
      </span>
    </div>
  );
}
