import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useQuery } from "convex/react";
import { toast } from "sonner";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button } from "@/components/ui/button";
import { RequiredLabel } from "@/components/ui/required-label";
import { QueryErrorBoundary } from "@/components/ui/query-error-boundary";
import { cn, getErrorMessage } from "@/lib/utils";
import { api } from "@/convex/_generated/api";
import { useHousehold } from "@/hooks/use-household";
import { useRecipeDetail } from "../api";
import { usePushToList } from "../api/use-push-to-list";
import { useLists } from "@/features/lists/hooks";
import type { Id } from "@/convex/_generated/dataModel";
import type { FunctionReturnType } from "convex/server";

type PantryCoverage = FunctionReturnType<
  typeof api.recipes.getRecipePantryCoverage
>;

// Loads pantry coverage in its own component so a failing query (e.g. the
// backend lacks this function) is caught by a boundary and the sheet falls
// back to "push everything" instead of crashing the page.
function PantryCoverageLoader({
  recipeId,
  servingMultiplier,
  onChange,
}: {
  recipeId: Id<"recipes">;
  servingMultiplier: number;
  onChange: (coverage: PantryCoverage | undefined) => void;
}) {
  const coverage = useQuery(api.recipes.getRecipePantryCoverage, {
    recipeId,
    servingMultiplier,
  });
  useEffect(() => {
    onChange(coverage);
  }, [coverage, onChange]);
  return null;
}

export function PushToListSheet({
  open,
  onClose,
  onExitComplete,
  recipeId,
}: {
  open: boolean;
  onClose: () => void;
  onExitComplete?: () => void;
  recipeId?: string;
}) {
  const { household } = useHousehold();
  const householdId = household?._id;
  const { recipe, isLoading: recipeLoading } = useRecipeDetail(recipeId);
  const { restockList, active, isLoading: listsLoading } = useLists(householdId);
  const pushToList = usePushToList();

  const [step, setStep] = useState(0);
  const [servingOverride, setServingOverride] = useState<number | null>(null);
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const servings = servingOverride ?? recipe?.baseServings ?? 1;
  const lists = useMemo(
    () => [restockList, ...active].filter((list) => list !== null),
    [active, restockList],
  );

  const scale = recipe ? servings / recipe.baseServings : 1;

  const [coverage, setCoverage] = useState<PantryCoverage | undefined>();
  const coverageById = useMemo(
    () => new Map((coverage ?? []).map((c) => [c.ingredientId as string, c])),
    [coverage],
  );
  // Explicit user choices; otherwise ingredients already fully in the pantry
  // start unselected.
  const [includeOverrides, setIncludeOverrides] = useState<
    Record<string, boolean>
  >({});
  const isIncluded = (ingredientId: string) =>
    includeOverrides[ingredientId] ??
    coverageById.get(ingredientId)?.status !== "have";
  const selectedIngredientIds = (recipe?.ingredients ?? [])
    .map((ing) => ing._id)
    .filter(isIncluded);

  const handleClose = () => {
    if (isSubmitting) return;
    setStep(0);
    setServingOverride(null);
    setSelectedListId(null);
    setIncludeOverrides({});
    setCoverage(undefined);
    onClose();
  };

  const handleConfirm = async () => {
    if (!recipeId || !selectedListId) return;

    setIsSubmitting(true);
    try {
      await toast.promise(
        pushToList({
          listId: selectedListId as Id<"shoppingLists">,
          recipeId: recipeId as Id<"recipes">,
          servingMultiplier: servings / (recipe?.baseServings ?? 1),
          ingredientIds: selectedIngredientIds as Id<"recipeIngredients">[],
        }),
        {
          loading: "Adding to list…",
          success: (result) =>
            result && result.updated > 0
              ? `Added ${result.added}, updated ${result.updated} already on the list`
              : "Added to list",
          error: (err) => `Could not add to list: ${getErrorMessage(err)}`,
        },
      ).unwrap();
      setIsSubmitting(false);
      setStep(0);
      setServingOverride(null);
      setSelectedListId(null);
      setIncludeOverrides({});
      onClose();
    } catch {
      // The error toast is already shown; keep the sheet open to retry.
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!recipe && !recipeLoading) return null;

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleClose}
      onExitComplete={onExitComplete}
      title="Push to list"
      snapPoints={["auto", 0.92]}
    >
      {open && recipeId && recipe ? (
        <QueryErrorBoundary resetKey={open} fallback={null}>
          <PantryCoverageLoader
            recipeId={recipeId as Id<"recipes">}
            servingMultiplier={scale}
            onChange={setCoverage}
          />
        </QueryErrorBoundary>
      ) : null}
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-center gap-2">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-1.5 rounded-full transition-all duration-300"
              style={{
                width: i === step ? 24 : 8,
                backgroundColor:
                  i <= step ? "var(--color-primary)" : "var(--color-muted)",
              }}
            />
          ))}
        </div>

        {recipeLoading && (
          <div className="py-8 text-center text-sm text-para">
            Loading recipe…
          </div>
        )}

        {recipe && (
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div
                key="push0"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-5"
              >
                <div className="flex flex-col gap-2">
                  <RequiredLabel className="text-sm font-medium text-foreground">
                    Servings
                  </RequiredLabel>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() =>
                        setServingOverride((s) => Math.max(1, (s ?? servings) - 1))
                      }
                    >
                      −
                    </Button>
                    <span className="min-w-[2ch] text-center text-sm font-semibold text-foreground">
                      {servings}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setServingOverride((s) => (s ?? servings) + 1)}
                    >
                      +
                    </Button>
                    <span className="text-sm text-para">
                      serving{servings !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-3">
                  <div className="mb-1 flex items-center justify-between">
                    <h4 className="text-xs font-medium text-para uppercase tracking-wider">
                      Ingredients to add
                    </h4>
                    <span className="text-xs text-para">
                      {selectedIngredientIds.length}/{recipe.ingredients.length}
                    </span>
                  </div>
                  {recipe.ingredients.map((ing) => {
                    const scaled = ing.amount
                      ? Math.round(ing.amount * scale * 10) / 10
                      : null;
                    const cov = coverageById.get(ing._id);
                    const included = isIncluded(ing._id);
                    return (
                      <button
                        key={ing._id}
                        type="button"
                        role="checkbox"
                        aria-checked={included}
                        onClick={() =>
                          setIncludeOverrides((prev) => ({
                            ...prev,
                            [ing._id]: !included,
                          }))
                        }
                        className="flex items-center gap-3 rounded-lg px-1 py-1.5 text-left text-sm"
                      >
                        <span
                          className={cn(
                            "flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border-2 transition-colors",
                            included
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border",
                          )}
                        >
                          {included && (
                            <svg width="10" height="10" viewBox="0 0 14 14" fill="none">
                              <path
                                d="M2.5 7L5.5 10L11.5 4"
                                stroke="currentColor"
                                strokeWidth="2.4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )}
                        </span>
                        <span
                          className={cn(
                            "min-w-0 flex-1 truncate",
                            included ? "text-foreground" : "text-para line-through",
                          )}
                        >
                          {ing.name}
                        </span>
                        {cov && <CoverageBadge status={cov.status} pantryAmount={cov.pantryAmount} pantryUnit={cov.pantryUnit} />}
                        <span className="shrink-0 text-para">
                          {scaled
                            ? `${scaled}${ing.unit ? ` ${ing.unit}` : ""}`
                            : "—"}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <Button
                  className="w-full"
                  disabled={selectedIngredientIds.length === 0}
                  onClick={() => {
                    setServingOverride(servings || recipe.baseServings);
                    setStep(1);
                  }}
                >
                  Next
                </Button>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="push1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-5"
              >
                <div className="flex flex-col gap-2">
                  <RequiredLabel className="text-sm font-medium text-foreground">
                    Choose a list
                  </RequiredLabel>
                  {listsLoading && (
                    <p className="text-sm text-para">Loading lists…</p>
                  )}
                  {!listsLoading && lists.length === 0 && (
                    <p className="text-sm text-para">No lists available</p>
                  )}
                  <div className="flex flex-col gap-2">
                    {lists.map((list) => (
                      <Button
                        key={list._id}
                        type="button"
                        variant="outline"
                        onClick={() => setSelectedListId(list._id)}
                        aria-pressed={selectedListId === list._id}
                        disabled={isSubmitting}
                        className="h-auto w-full justify-between px-4 py-3 text-left"
                        style={{
                          borderColor:
                            selectedListId === list._id
                              ? "var(--color-primary)"
                              : "var(--color-border)",
                          backgroundColor:
                            selectedListId === list._id
                              ? "color-mix(in srgb, var(--color-primary) 10%, transparent)"
                              : "var(--color-card)",
                        }}
                      >
                        <span className="text-sm font-medium text-foreground">
                          {list.name}
                        </span>
                        <span className="text-xs text-para">
                          {list.itemCount} items
                        </span>
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setStep(0)}
                    disabled={isSubmitting}
                  >
                    Back
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={handleConfirm}
                    disabled={
                      !selectedListId ||
                      isSubmitting ||
                      selectedIngredientIds.length === 0
                    }
                  >
                    {isSubmitting
                      ? "Adding…"
                      : `Add ${servings} serving${servings !== 1 ? "s" : ""}`}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </BottomSheet>
  );
}

const COVERAGE_STYLES = {
  have: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400",
  partial: "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400",
  unknown: "bg-muted text-para border-border",
  missing: "",
} as const;

function CoverageBadge({
  status,
  pantryAmount,
  pantryUnit,
}: {
  status: keyof typeof COVERAGE_STYLES;
  pantryAmount?: number;
  pantryUnit?: string;
}) {
  if (status === "missing") return null;
  const have =
    pantryAmount !== undefined
      ? `${Math.round(pantryAmount * 10) / 10}${pantryUnit ? ` ${pantryUnit}` : ""}`
      : "";
  const label = status === "have" ? "In pantry" : `Have ${have}`;
  return (
    <span
      className={cn(
        "shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] font-medium",
        COVERAGE_STYLES[status],
      )}
    >
      {label}
    </span>
  );
}
