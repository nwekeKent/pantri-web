import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/utils";
import { useHousehold } from "@/hooks/use-household";
import { useRecipeDetail } from "../api";
import { usePushToList } from "../api/use-push-to-list";
import { useLists } from "@/features/lists/hooks";
import type { Id } from "@/convex/_generated/dataModel";

export function PushToListSheet({
  open,
  onClose,
  recipeId,
}: {
  open: boolean;
  onClose: () => void;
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

  const servings = servingOverride ?? recipe?.baseServings ?? 1;
  const lists = useMemo(
    () => [restockList, ...active].filter((list) => list !== null),
    [active, restockList],
  );

  const scale = recipe ? servings / recipe.baseServings : 1;

  const handleClose = () => {
    setStep(0);
    setServingOverride(null);
    setSelectedListId(null);
    onClose();
  };

  const handleConfirm = async () => {
    if (!recipeId || !selectedListId) return;

    await toast.promise(
      pushToList({
        listId: selectedListId as Id<"shoppingLists">,
        recipeId: recipeId as Id<"recipes">,
        servingMultiplier: servings / (recipe?.baseServings ?? 1),
      }),
      {
        loading: "Adding to list…",
        success: "Added to list",
        error: (err) => `Could not add to list: ${getErrorMessage(err)}`,
      },
    );
    handleClose();
  };

  if (!recipe && !recipeLoading) return null;

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleClose}
      title="Push to list"
      snapPoints={["auto", 0.92]}
    >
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
                  <label className="text-sm font-medium text-foreground">
                    Servings
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setServingOverride((s) => Math.max(1, (s ?? servings) - 1))
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted"
                    >
                      −
                    </button>
                    <span className="min-w-[2ch] text-center text-sm font-semibold text-foreground">
                      {servings}
                    </span>
                    <button
                      type="button"
                      onClick={() => setServingOverride((s) => (s ?? servings) + 1)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted"
                    >
                      +
                    </button>
                    <span className="text-sm text-para">
                      serving{servings !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3">
                  <h4 className="text-xs font-medium text-para uppercase tracking-wider">
                    Scaled ingredients
                  </h4>
                  {recipe.ingredients.map((ing) => {
                    const scaled = ing.amount
                      ? Math.round(ing.amount * scale * 10) / 10
                      : null;
                    return (
                      <div
                        key={ing._id}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-foreground">{ing.name}</span>
                        <span className="text-para">
                          {scaled
                            ? `${scaled}${ing.unit ? ` ${ing.unit}` : ""}`
                            : "—"}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <Button
                  className="w-full rounded-xl"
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
                  <label className="text-sm font-medium text-foreground">
                    Choose a list
                  </label>
                  {listsLoading && (
                    <p className="text-sm text-para">Loading lists…</p>
                  )}
                  {!listsLoading && lists.length === 0 && (
                    <p className="text-sm text-para">No lists available</p>
                  )}
                  <div className="flex flex-col gap-2">
                    {lists.map((list) => (
                      <button
                        key={list._id}
                        onClick={() => setSelectedListId(list._id)}
                        className="flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors"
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
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1 rounded-xl"
                    onClick={() => setStep(0)}
                  >
                    Back
                  </Button>
                  <Button
                    className="flex-1 rounded-xl"
                    onClick={handleConfirm}
                    disabled={!selectedListId}
                  >
                    Add {servings} serving{servings !== 1 ? "s" : ""}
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
