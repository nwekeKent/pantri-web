import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button } from "@/components/ui/button";
import { getRecipeById } from "../data";
import { getLists } from "@/features/lists";

export function PushToListSheet({
  open,
  onClose,
  recipeId,
}: {
  open: boolean;
  onClose: () => void;
  recipeId?: string;
}) {
  const recipe = recipeId ? getRecipeById(recipeId) : undefined;
  const lists = getLists();

  const [step, setStep] = useState(0);
  const [servings, setServings] = useState(recipe?.baseServings ?? 4);
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [newListName, setNewListName] = useState("");

  const scale = recipe ? servings / recipe.baseServings : 1;

  const handleClose = () => {
    setStep(0);
    setServings(recipe?.baseServings ?? 4);
    setSelectedListId(null);
    setNewListName("");
    onClose();
  };

  const handleConfirm = () => {
    // TODO: wire to Convex mutation
    console.log("Push to list", {
      recipeId,
      servings,
      listId: selectedListId,
      newListName: newListName || undefined,
    });
    handleClose();
  };

  if (!recipe) return null;

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleClose}
      title="Push to list"
      snapPoints={["auto", 0.92]}
    >
      <div className="flex flex-col gap-6">
        {/* Step dots */}
        <div className="flex items-center justify-center gap-2">
          {[0, 1, 2].map((i) => (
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
                    onClick={() => setServings((s) => Math.max(1, s - 1))}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted"
                  >
                    −
                  </button>
                  <span className="min-w-[2ch] text-center text-sm font-semibold text-foreground">
                    {servings}
                  </span>
                  <button
                    type="button"
                    onClick={() => setServings((s) => s + 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted"
                  >
                    +
                  </button>
                  <span className="text-sm text-para">servings</span>
                </div>
              </div>

              {/* Scaled preview */}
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
                      key={ing.id}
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

              <Button className="w-full rounded-xl" onClick={() => setStep(1)}>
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
                <div className="flex flex-col gap-2">
                  {lists.map((list) => (
                    <button
                      key={list.id}
                      onClick={() => setSelectedListId(list.id)}
                      className="flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors"
                      style={{
                        borderColor:
                          selectedListId === list.id
                            ? "var(--color-primary)"
                            : "var(--color-border)",
                        backgroundColor:
                          selectedListId === list.id
                            ? "var(--color-primary)/10"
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

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-foreground">
                  Or create new
                </label>
                <input
                  type="text"
                  value={newListName}
                  onChange={(e) => {
                    setNewListName(e.target.value);
                    setSelectedListId(null);
                  }}
                  placeholder="New list name..."
                  className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground placeholder:text-para outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
                />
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
                  onClick={() => setStep(2)}
                  disabled={!selectedListId && !newListName.trim()}
                >
                  Next
                </Button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="push2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-5"
            >
              <div className="flex flex-col gap-3">
                <h3 className="text-sm font-semibold text-foreground">
                  Confirm
                </h3>
                <p className="text-sm text-para">
                  Add{" "}
                  <span className="font-medium text-foreground">
                    {recipe.name}
                  </span>{" "}
                  ({servings} servings) to{" "}
                  <span className="font-medium text-foreground">
                    {newListName.trim() ||
                      lists.find((l) => l.id === selectedListId)?.name}
                  </span>
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 rounded-xl"
                  onClick={() => setStep(1)}
                >
                  Back
                </Button>
                <Button className="flex-1 rounded-xl" onClick={handleConfirm}>
                  Confirm
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </BottomSheet>
  );
}
