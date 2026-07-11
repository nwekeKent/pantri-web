import { useState, useMemo, useEffect } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { getErrorMessage } from "@/lib/utils";
import {
  Add01Icon,
  Delete01Icon,
  MinusSignIcon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons";
import { useHousehold } from "@/hooks/use-household";
import { usePantryCategories } from "@/features/pantry/api";
import { useRecipeDetail } from "../api";
import { useCreateRecipe } from "../api/use-create-recipe";
import { useEditRecipe } from "../api/use-edit-recipe";
import type { Id } from "@/convex/_generated/dataModel";

interface FormIngredient {
  id: string;
  name: string;
  amount: number | null;
  unit: string | null;
  categoryId: string | null;
}

function makeIngredient(): FormIngredient {
  return {
    id: `ing-${crypto.randomUUID()}`,
    name: "",
    amount: null,
    unit: null,
    categoryId: null,
  };
}

const UNITS = ["g", "kg", "ml", "L", "pcs", "tbsp", "tsp", "cups"];

export function NewRecipeSheet({
  open,
  onClose,
  recipeId,
  mode,
}: {
  open: boolean;
  onClose: () => void;
  recipeId?: string;
  mode?: string;
}) {
  const { household } = useHousehold();
  const householdId = household?._id;
  const categories = usePantryCategories(householdId) ?? [];

  const isFetchRecipe =
    (mode === "edit" || mode === "duplicate") && Boolean(recipeId);
  const { recipe: existingRecipe, isLoading: recipeLoading } = useRecipeDetail(
    isFetchRecipe ? recipeId : undefined,
  );

  const isEdit = mode === "edit" && Boolean(existingRecipe);
  const isDuplicate = mode === "duplicate" && Boolean(existingRecipe);

  const createRecipe = useCreateRecipe();
  const editRecipe = useEditRecipe();

  const [name, setName] = useState("");
  const [servings, setServings] = useState(4);
  const [ingredients, setIngredients] = useState<FormIngredient[]>([
    makeIngredient(),
  ]);
  const [isSaving, setIsSaving] = useState(false);

  // Sync form state when opening and when existingRecipe loads
  useEffect(() => {
    if (!open) {
      setName("");
      setServings(4);
      setIngredients([makeIngredient()]);
      setIsSaving(false);
      return;
    }

    if (isEdit && existingRecipe) {
      setName(existingRecipe.name);
      setServings(existingRecipe.baseServings);
      setIngredients(
        existingRecipe.ingredients.map((ing) => ({
          id: ing._id,
          name: ing.name,
          amount: ing.amount ?? null,
          unit: ing.unit ?? null,
          categoryId: ing.categoryId ?? null,
        })),
      );
    } else if (isDuplicate && existingRecipe) {
      setName(`${existingRecipe.name} (copy)`);
      setServings(existingRecipe.baseServings);
      setIngredients(
        existingRecipe.ingredients.map((ing) => ({
          id: `ing-${crypto.randomUUID()}`,
          name: ing.name,
          amount: ing.amount ?? null,
          unit: ing.unit ?? null,
          categoryId: ing.categoryId ?? null,
        })),
      );
    } else {
      setName("");
      setServings(4);
      setIngredients([makeIngredient()]);
    }
  }, [open, existingRecipe, isEdit, isDuplicate]);

  const canSave = name.trim() && ingredients.some((i) => i.name.trim());

  const categoryOptions = useMemo(
    () =>
      categories.map((c) => ({
        id: c._id,
        name: c.name,
        color: c.color ?? "#94A3B8",
      })),
    [categories],
  );

  const getCategoryColor = (categoryId: string | null) => {
    if (!categoryId) return undefined;
    const cat = categoryOptions.find((c) => c.id === categoryId);
    return cat?.color;
  };

  const updateIngredient = (
    id: string,
    updates: Partial<FormIngredient>,
  ) => {
    setIngredients((prev) =>
      prev.map((i) => (i.id === id ? { ...i, ...updates } : i)),
    );
  };

  const removeIngredient = (id: string) => {
    setIngredients((prev) => prev.filter((i) => i.id !== id));
  };

  const addIngredient = () => {
    setIngredients((prev) => [...prev, makeIngredient()]);
  };

  const handleSave = async () => {
    if (!canSave || !householdId) return;

    setIsSaving(true);
    const ingredientInputs = ingredients
      .filter((i) => i.name.trim())
      .map((i) => ({
        name: i.name.trim(),
        amount: i.amount ?? undefined,
        unit: i.unit ?? undefined,
        categoryId: i.categoryId ?? undefined,
      }));

    try {
      if (isEdit && recipeId) {
        await toast.promise(
          editRecipe({
            recipeId: recipeId as Id<"recipes">,
            name,
            baseServings: servings,
            ingredients: ingredientInputs,
          }),
          {
            loading: "Saving…",
            success: "Recipe updated",
            error: (err) => `Could not save: ${getErrorMessage(err)}`,
          },
        );
      } else {
        await toast.promise(
          createRecipe({
            householdId: householdId as Id<"households">,
            name,
            baseServings: servings,
            ingredients: ingredientInputs,
          }),
          {
            loading: "Creating…",
            success: "Recipe created",
            error: (err) => `Could not create: ${getErrorMessage(err)}`,
          },
        );
      }
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const sheetTitle = isEdit
    ? "Edit recipe"
    : isDuplicate
      ? "Duplicate recipe"
      : "New recipe";

  return (
    <BottomSheet
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
      title={sheetTitle}
      snapPoints={["auto", 0.92]}
    >
      {isFetchRecipe && recipeLoading ? (
        <div className="py-12 text-center text-sm text-para">
          Loading recipe…
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Name */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">
              Recipe name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jollof rice, Egusi soup…"
              className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground placeholder:text-para outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
            />
          </div>

          {/* Servings */}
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

          {/* Ingredients */}
          <div className="flex flex-col gap-3">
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

            <div className="flex flex-col gap-3">
              {ingredients.map((ing, index) => (
                <motion.div
                  key={ing.id}
                  layout
                  className="rounded-lg border border-border bg-background p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor:
                            getCategoryColor(ing.categoryId) ??
                            "var(--color-muted)",
                        }}
                      />
                      <span className="text-xs font-medium text-para">
                        Ingredient {index + 1}
                      </span>
                    </div>
                    {ingredients.length > 1 && (
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        className="text-para"
                        onClick={() => removeIngredient(ing.id)}
                      >
                        <Icon
                          icon={Delete01Icon}
                          size={16}
                          className="text-destructive"
                        />
                      </Button>
                    )}
                  </div>

                  <div className="flex flex-col gap-3">
                    {/* Name */}
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-para">Name</label>
                      <input
                        type="text"
                        value={ing.name}
                        onChange={(e) =>
                          updateIngredient(ing.id, {
                            name: e.target.value,
                          })
                        }
                        placeholder="e.g. Chicken breast"
                        className="h-9 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground placeholder:text-para outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"
                      />
                    </div>

                    {/* Amount + Unit */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1">
                        <label className="text-xs text-para">Amount</label>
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
                          className="h-9 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground placeholder:text-para outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-xs text-para">Unit</label>
                        <select
                          value={ing.unit ?? ""}
                          onChange={(e) =>
                            updateIngredient(ing.id, {
                              unit: e.target.value || null,
                            })
                          }
                          className="h-9 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"
                        >
                          <option value="">—</option>
                          {UNITS.map((unit) => (
                            <option key={unit} value={unit}>
                              {unit}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Category */}
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-para">Category</label>
                      <select
                        value={ing.categoryId ?? ""}
                        onChange={(e) =>
                          updateIngredient(ing.id, {
                            categoryId: e.target.value || null,
                          })
                        }
                        className="h-9 w-full rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"
                      >
                        <option value="">Select category</option>
                        {categoryOptions.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Save */}
          <Button
            className="w-full rounded-xl"
            onClick={handleSave}
            disabled={!canSave || isSaving}
          >
            {isEdit
              ? "Save changes"
              : isDuplicate
                ? "Save duplicate"
                : "Save recipe"}
          </Button>
        </div>
      )}
    </BottomSheet>
  );
}
