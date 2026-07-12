import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { RecipesEmptySvg } from "@/components/ui/empty-states/icons/recipes-empty-svg";

interface RecipesEmptyProps {
  onSaveRecipe?: () => void;
}

export function RecipesEmpty({ onSaveRecipe }: RecipesEmptyProps) {
  return (
    <div className="flex h-[70vh] flex-col items-center justify-center gap-8 text-center">
      {/* SVG illustration */}
      <RecipesEmptySvg className="h-15 w-auto max-w-full text-para/30 dark:text-card" />

      {/* Heading */}
      <div className="flex flex-col items-center gap-2">
        <h2 className="text-lg font-semibold text-foreground">
          No saved recipes
        </h2>
        <p className="max-w-xs text-sm leading-relaxed text-para">
          Save your go-to recipes with ingredients and quantities. Push them to
          any shopping list whenever you need to restock.
        </p>
      </div>

      {/* CTA */}
      <div className="flex flex-col items-center gap-2">
        <Button size="lg" onClick={onSaveRecipe}>
          <Icon icon={Add01Icon} data-icon="inline-start" />
          Save first recipe
        </Button>
        <p className="text-xs text-para">
          You can adjust servings before pushing to a list
        </p>
      </div>

      {/* Tips */}
      <div className="flex w-full max-w-xs flex-col gap-3">
        <div className="flex items-start gap-3 rounded-lg bg-card/50 px-3 py-2.5">
          <svg
            className="mt-0.5 size-4 shrink-0 text-primary"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M4 6C4 6 2 8 2 10C2 12.2091 3.79086 14 6 14C8.20914 14 10 12.2091 10 10"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12 10C12 10 14 8 14 6C14 3.79086 12.2091 2 10 2C7.79086 2 6 3.79086 6 6"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M10 4L12 2L14 4"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M6 12L4 14L2 12"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <p className="text-left text-xs leading-relaxed text-para">
            <span className="font-medium text-foreground">Scale servings</span>{" "}
            before pushing — double the recipe for a big family dinner without
            editing anything.
          </p>
        </div>

        <div className="flex items-start gap-3 rounded-lg bg-card/50 px-3 py-2.5">
          <svg
            className="mt-0.5 size-4 shrink-0 text-primary"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              x="3"
              y="3"
              width="8"
              height="10"
              rx="1.5"
              stroke="currentColor"
            />
            <path
              d="M6 1H12C13.1046 1 14 1.89543 14 3V10"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <p className="text-left text-xs leading-relaxed text-para">
            <span className="font-medium text-foreground">
              Duplicate a recipe
            </span>{" "}
            to create a variation — handy for a veggie version of your usual.
          </p>
        </div>
      </div>
    </div>
  );
}
