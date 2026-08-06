import { useCallback } from "react";
import { motion } from "motion/react";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RequiredLabel } from "@/components/ui/required-label";
import { Icon } from "@/components/ui/icon";
import { SelectInput } from "@/components/ui/select-input";
import {
  Delete01Icon,
  MinusSignIcon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons";
import { useRecipeForm } from "../hooks";
import { RECIPE_UNITS } from "@/lib/constants";

export function NewRecipeSheet({
  open,
  onClose,
  onExitComplete,
  recipeId,
  mode,
}: {
  open: boolean;
  onClose: () => void;
  onExitComplete?: () => void;
  recipeId?: string;
  mode?: string;
}) {
  const {
    name,
    setName,
    servings,
    setServings,
    ingredients,
    isSaving,
    isLoadingExisting,
    errors,
    isEdit,
    isDuplicate,
    sheetTitle,
    updateIngredient,
    removeIngredient,
    addIngredientAfter,
    handleSave,
  } = useRecipeForm({ open, recipeId, mode, onSuccess: onClose });

  const handleOpenChange = useCallback(
    (value: boolean) => {
      if (!value) onClose();
    },
    [onClose],
  );

  const unitOptions = [
    { value: "_none", label: "—" },
    ...RECIPE_UNITS.map((unit) => ({
      value: unit,
      label: unit,
    })),
  ];

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleOpenChange}
      onExitComplete={onExitComplete}
      title={sheetTitle}
      snapPoints={["auto", 0.92]}
    >
      {isLoadingExisting ? (
        <div className="py-12 text-center text-sm text-para">
          Loading recipe…
        </div>
      ) : (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void handleSave();
          }}
          className="flex flex-col gap-6"
        >
          {/* Name */}
          <div className="flex flex-col gap-1">
            <RequiredLabel htmlFor="recipe-name">Name</RequiredLabel>
            <Input
              id="recipe-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jollof rice, Egusi soup…"
              required
              aria-required="true"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "recipe-name-error" : undefined}
            />
            {errors.name && (
              <p id="recipe-name-error" className="text-xs text-destructive">
                {errors.name}
              </p>
            )}
          </div>

          {/* Servings */}
          <div className="flex flex-col gap-1">
            <RequiredLabel>Servings</RequiredLabel>
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Decrease servings"
                onClick={() => setServings((s) => Math.max(1, s - 1))}
              >
                <Icon icon={MinusSignIcon} size={16} />
              </Button>
              <span className="min-w-[2ch] text-center text-sm font-semibold text-foreground">
                {servings}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Increase servings"
                onClick={() => setServings((s) => s + 1)}
              >
                <Icon icon={PlusSignIcon} size={16} />
              </Button>
              <span className="text-sm text-para">servings</span>
            </div>
          </div>

          {/* Ingredients */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold text-foreground">
              Ingredients <span className="text-destructive">*</span>
            </h3>
            {errors.ingredients && (
              <p className="text-xs text-destructive">{errors.ingredients}</p>
            )}

            <div className="overflow-x-auto rounded-xl border border-border bg-card">
              <div className="min-w-[25rem] overflow-hidden">
              <div className="grid grid-cols-[minmax(0,1fr)_4rem_5rem_2rem_2rem] gap-2 border-b border-border px-3 py-2 text-xs text-para">
                <span>Name</span>
                <span>Qty</span>
                <span>Unit</span>
                <span className="sr-only">Add</span>
                <span className="sr-only">Remove</span>
              </div>
              {ingredients.map((ing) => (
                <motion.div
                  key={ing.id}
                  layout
                  className="grid grid-cols-[minmax(0,1fr)_4rem_5rem_2rem_2rem] items-center gap-2 px-3 py-2.5 border-b border-border last:border-b-0"
                >
                  {/* Name */}
                  <Input
                    type="text"
                    value={ing.name}
                    onChange={(e) =>
                      updateIngredient(ing.id, { name: e.target.value })
                    }
                    placeholder="Ingredient name"
                    aria-label={`${ing.name || "Ingredient"} name`}
                    required
                    aria-required="true"
                    className="h-9 flex-1 min-w-0 bg-background"
                    aria-invalid={!!errors.ingredientNames[ing.id]}
                    aria-describedby={
                      errors.ingredientNames[ing.id]
                        ? `ingredient-name-error-${ing.id}`
                        : undefined
                    }
                  />

                  {/* Qty */}
                  <Input
                    type="number"
                    value={ing.amount ?? ""}
                    onChange={(e) =>
                      updateIngredient(ing.id, {
                        amount: e.target.value
                          ? Number(e.target.value)
                          : null,
                        })
                      }
                    placeholder="Qty"
                    aria-label={`${ing.name || "Ingredient"} quantity`}
                    className="h-9 w-16 bg-background"
                    aria-invalid={!!errors.ingredientAmounts[ing.id]}
                    aria-describedby={
                      errors.ingredientAmounts[ing.id]
                        ? `ingredient-amount-error-${ing.id}`
                        : undefined
                    }
                  />

                  {/* Unit */}
                  <SelectInput
                    value={ing.unit ?? "_none"}
                    onValueChange={(v) =>
                      updateIngredient(ing.id, {
                        unit: v === "_none" ? null : v,
                      })
                    }
                    placeholder="—"
                    options={unitOptions}
                    aria-label={`${ing.name || "Ingredient"} unit`}
                    className="h-9 w-20 bg-background"
                  />

                  {/* Add after */}
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    className="h-7 w-7 shrink-0"
                    onClick={() => addIngredientAfter(ing.id)}
                    aria-label={`Add ingredient after ${ing.name || "this ingredient"}`}
                    title="Add ingredient after"
                  >
                    <Icon icon={PlusSignIcon} size={14} />
                  </Button>

                  {/* Remove */}
                  {ingredients.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-xs"
                      className="h-7 w-7 shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => removeIngredient(ing.id)}
                      aria-label={`Remove ${ing.name || "ingredient"}`}
                      title="Remove ingredient"
                    >
                      <Icon icon={Delete01Icon} size={14} />
                    </Button>
                  )}
                  {(errors.ingredientNames[ing.id] ||
                    errors.ingredientAmounts[ing.id]) && (
                    <p
                      id={
                        errors.ingredientNames[ing.id]
                          ? `ingredient-name-error-${ing.id}`
                          : `ingredient-amount-error-${ing.id}`
                      }
                      className="col-span-full text-xs text-destructive"
                    >
                      {errors.ingredientNames[ing.id] ||
                        errors.ingredientAmounts[ing.id]}
                    </p>
                  )}
                </motion.div>
              ))}
              </div>
            </div>
          </div>

          {/* Save */}
          <Button
            type="submit"
            className="w-full"
            disabled={isSaving}
          >
            {isEdit
              ? "Save changes"
              : isDuplicate
                ? "Save duplicate"
                : "Save recipe"}
          </Button>
        </form>
      )}
    </BottomSheet>
  );
}
