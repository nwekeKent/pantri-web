import { motion } from "motion/react";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Icon } from "@/components/ui/icon";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Add01Icon,
  Delete01Icon,
  DragDropVerticalIcon,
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
    addIngredient,
    addIngredientAfter,
    handleSave,
  } = useRecipeForm({ open, recipeId, mode, onSuccess: onClose });

  return (
    <BottomSheet
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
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
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">
              Recipe name
            </label>
            <Input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jollof rice, Egusi soup…"
              className="h-11 rounded-xl"
            />
          </div>

          {/* Servings */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">
              Base servings
            </label>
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

            <div className="flex flex-col rounded-xl border border-border bg-card overflow-hidden">
              {ingredients.map((ing) => (
                <motion.div
                  key={ing.id}
                  layout
                  className="flex items-center gap-2 px-3 py-2.5 border-b border-border last:border-b-0"
                >
                  {/* Drag handle */}
                  <div className="shrink-0 text-para/40">
                    <Icon icon={DragDropVerticalIcon} size={16} />
                  </div>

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

                  {/* Amount */}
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
                    placeholder="Amt"
                    className="h-9 w-16 bg-background"
                  />

                  {/* Unit */}
                  <Select
                    value={ing.unit ?? ""}
                    onValueChange={(v) =>
                      updateIngredient(ing.id, {
                        unit: v === "none" ? null : v,
                      })
                    }
                  >
                    <SelectTrigger className="h-9 w-20 bg-background">
                      <SelectValue placeholder="—" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">—</SelectItem>
                      {RECIPE_UNITS.map((unit) => (
                        <SelectItem key={unit} value={unit}>
                          {unit}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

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
