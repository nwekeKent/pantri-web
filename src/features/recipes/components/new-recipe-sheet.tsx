import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import {
  Add01Icon,
  Delete01Icon,
  MinusSignIcon,
  PlusSignIcon,
  DragDropVerticalIcon,
} from "@hugeicons/core-free-icons";
import { getRecipeById } from "../data";
import type { RecipeIngredient } from "../types";

const CATEGORY_OPTIONS = [
  { id: "produce", name: "Produce", color: "#34D399" },
  { id: "dairy", name: "Dairy", color: "#60A5FA" },
  { id: "grains", name: "Grains", color: "#A78BFA" },
  { id: "proteins", name: "Proteins", color: "#F87171" },
  { id: "condiments", name: "Condiments", color: "#FBBF24" },
  { id: "baking", name: "Baking", color: "#FB923C" },
  { id: "beverages", name: "Beverages", color: "#818CF8" },
  { id: "frozen", name: "Frozen", color: "#2DD4BF" },
];

function makeIngredient(order: number): RecipeIngredient {
  return {
    id: `ing-${crypto.randomUUID()}`,
    name: "",
    amount: null,
    unit: null,
    categoryId: "produce",
    categoryName: "Produce",
    categoryColor: "#34D399",
    order,
  };
}

export function NewRecipeSheet({
  open,
  onClose,
  recipeId,
}: {
  open: boolean;
  onClose: () => void;
  recipeId?: string;
}) {
  const existing = recipeId ? getRecipeById(recipeId) : undefined;
  const isEdit = Boolean(existing);

  const [name, setName] = useState(existing?.name ?? "");
  const [servings, setServings] = useState(existing?.baseServings ?? 4);
  const [ingredients, setIngredients] = useState<RecipeIngredient[]>(
    existing?.ingredients ?? [makeIngredient(0)],
  );
  const [step, setStep] = useState(0);

  const canSave = name.trim() && ingredients.some((i) => i.name.trim());

  const updateIngredient = (id: string, updates: Partial<RecipeIngredient>) => {
    setIngredients((prev) =>
      prev.map((i) => (i.id === id ? { ...i, ...updates } : i)),
    );
  };

  const removeIngredient = (id: string) => {
    setIngredients((prev) => prev.filter((i) => i.id !== id));
  };

  const addIngredient = () => {
    setIngredients((prev) => [...prev, makeIngredient(prev.length)]);
  };

  const handleSave = () => {
    if (!canSave) return;
    // TODO: wire to Convex mutation
    console.log(isEdit ? "Update recipe" : "Create recipe", {
      name,
      servings,
      ingredients,
    });
    onClose();
  };

  const handleClose = () => {
    setName(existing?.name ?? "");
    setServings(existing?.baseServings ?? 4);
    setIngredients(existing?.ingredients ?? [makeIngredient(0)]);
    setStep(0);
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleClose}
      title={isEdit ? "Edit recipe" : "New recipe"}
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

        {/* Step content */}
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-5"
            >
              {/* Recipe name */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-foreground">
                  Recipe name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jollof rice, Egusi soup..."
                  className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground placeholder:text-para outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
                />
              </div>

              {/* Base servings */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-foreground">
                  Base servings
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setServings((s) => Math.max(1, s - 1))}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted"
                  >
                    <Icon icon={MinusSignIcon} size={16} />
                  </button>
                  <span className="min-w-[2ch] text-center text-sm font-semibold text-foreground">
                    {servings}
                  </span>
                  <button
                    type="button"
                    onClick={() => setServings((s) => s + 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted"
                  >
                    <Icon icon={PlusSignIcon} size={16} />
                  </button>
                  <span className="text-sm text-para">servings</span>
                </div>
              </div>

              <Button className="w-full rounded-xl" onClick={() => setStep(1)}>
                Next
              </Button>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-4"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground">
                  Ingredients
                </h3>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1 rounded-lg"
                  onClick={addIngredient}
                >
                  <Icon icon={Add01Icon} size={14} />
                  Add
                </Button>
              </div>

              {/* Ingredients list */}
              <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3">
                {ingredients.map((ing) => (
                  <motion.div
                    key={ing.id}
                    layout
                    className="flex items-center gap-2"
                  >
                    {/* Drag handle */}
                    <div className="shrink-0 text-para/40">
                      <Icon icon={DragDropVerticalIcon} size={16} />
                    </div>

                    {/* Colored dot */}
                    <div
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor: ing.categoryColor ?? "#94A3B8",
                      }}
                    />

                    {/* Name */}
                    <input
                      type="text"
                      value={ing.name}
                      onChange={(e) =>
                        updateIngredient(ing.id, { name: e.target.value })
                      }
                      placeholder="Ingredient name"
                      className="min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-para outline-none"
                    />

                    {/* Amount + unit */}
                    <div className="flex items-center gap-1 shrink-0">
                      <input
                        type="number"
                        value={ing.amount ?? ""}
                        onChange={(e) =>
                          updateIngredient(ing.id, {
                            amount: e.target.value
                              ? Number(e.target.value)
                              : null,
                          })
                        }
                        placeholder="0"
                        className="w-14 bg-transparent text-right text-sm text-foreground placeholder:text-para outline-none"
                      />
                      <select
                        value={ing.unit ?? ""}
                        onChange={(e) =>
                          updateIngredient(ing.id, {
                            unit: e.target.value || null,
                          })
                        }
                        className="w-16 bg-transparent text-xs text-para outline-none"
                      >
                        <option value="">—</option>
                        <option value="g">g</option>
                        <option value="kg">kg</option>
                        <option value="ml">ml</option>
                        <option value="L">L</option>
                        <option value="pcs">pcs</option>
                        <option value="tbsp">tbsp</option>
                        <option value="tsp">tsp</option>
                        <option value="cups">cups</option>
                      </select>
                    </div>

                    {/* Category */}
                    <select
                      value={ing.categoryId ?? ""}
                      onChange={(e) => {
                        const cat = CATEGORY_OPTIONS.find(
                          (c) => c.id === e.target.value,
                        );
                        updateIngredient(ing.id, {
                          categoryId: cat?.id ?? null,
                          categoryName: cat?.name ?? null,
                          categoryColor: cat?.color ?? null,
                        });
                      }}
                      className="w-20 bg-transparent text-xs text-para outline-none"
                    >
                      {CATEGORY_OPTIONS.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>

                    {/* Delete */}
                    {ingredients.length > 1 && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 shrink-0 text-para"
                        onClick={() => removeIngredient(ing.id)}
                      >
                        <Icon icon={Delete01Icon} size={14} />
                      </Button>
                    )}
                  </motion.div>
                ))}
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
                  disabled={!ingredients.some((i) => i.name.trim())}
                >
                  Next
                </Button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-5"
            >
              {/* Review */}
              <div className="flex flex-col gap-3">
                <h3 className="text-sm font-semibold text-foreground">
                  Review
                </h3>
                <div className="rounded-xl border border-border bg-card p-4">
                  <p className="text-sm font-medium text-foreground">
                    {name || "Untitled recipe"}
                  </p>
                  <p className="text-xs text-para">
                    {servings} servings ·{" "}
                    {ingredients.filter((i) => i.name.trim()).length}{" "}
                    ingredients
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 rounded-xl"
                  onClick={() => setStep(1)}
                >
                  Back
                </Button>
                <Button
                  className="flex-1 rounded-xl"
                  onClick={handleSave}
                  disabled={!canSave}
                >
                  Save recipe
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </BottomSheet>
  );
}
