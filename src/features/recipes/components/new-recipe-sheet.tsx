import { useCallback } from "react";
import { motion } from "motion/react";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  recipeId,
  mode,
}: {
  open: boolean;
  onClose: () => void;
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
    canSave,
    isLoadingExisting,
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
      title={sheetTitle}
      snapPoints={["auto", 0.92]}
    >
      {isLoadingExisting ? (
        <div className="py-12 text-center text-sm text-para">
          Loading recipe…
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Name */}
          <div className="flex flex-col gap-1">
            <label className="text-xs text-para">Name</label>
            <Input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jollof rice, Egusi soup…"
            />
          </div>

          {/* Servings */}
          <div className="flex flex-col gap-1">
            <label className="text-xs text-para">Servings</label>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setServings((s) => Math.max(1, s - 1))}
              >
                <Icon icon={MinusSignIcon} size={16} />
              </Button>
              <span className="min-w-[2ch] text-center text-sm font-semibold text-foreground">
                {servings}
              </span>
              <Button
                variant="outline"
                size="icon"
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
              Ingredients
            </h3>

            <div className="flex flex-col rounded-xl border border-border bg-card overflow-hidden">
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
                    className="h-9 flex-1 min-w-0 bg-background"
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
                    className="h-9 w-16 bg-background"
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
                    className="h-9 w-20 bg-background"
                  />

                  {/* Add after */}
                  <Button
                    variant="outline"
                    size="icon-xs"
                    className="h-7 w-7 shrink-0"
                    onClick={() => addIngredientAfter(ing.id)}
                    title="Add ingredient after"
                  >
                    <Icon icon={PlusSignIcon} size={14} />
                  </Button>

                  {/* Remove */}
                  {ingredients.length > 1 && (
                    <Button
                      variant="outline"
                      size="icon-xs"
                      className="h-7 w-7 shrink-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => removeIngredient(ing.id)}
                      title="Remove ingredient"
                    >
                      <Icon icon={Delete01Icon} size={14} />
                    </Button>
                  )}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Save */}
          <Button
            className="w-full"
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
