import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { useHousehold } from "@/hooks/use-household";
import { useRecipeDetail } from "../api";
import { useCreateRecipe } from "../api/use-create-recipe";
import { useEditRecipe } from "../api/use-edit-recipe";
import { getErrorMessage } from "@/lib/utils";
import type { Id } from "@/convex/_generated/dataModel";

export interface FormIngredient {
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

interface UseRecipeFormProps {
  open: boolean;
  recipeId?: string;
  mode?: string;
  onSuccess?: () => void;
}

export function useRecipeForm({
  open,
  recipeId,
  mode,
  onSuccess,
}: UseRecipeFormProps) {
  const { household } = useHousehold();
  const householdId = household?._id;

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

  // Sync form state when the sheet opens/closes or when existing recipe loads.
  // Deferred via setTimeout to avoid synchronous setState-in-effect warnings.
  useEffect(() => {
    const timer = setTimeout(() => {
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
    }, 0);

    return () => clearTimeout(timer);
  }, [open, existingRecipe, isEdit, isDuplicate]);

  const canSave = name.trim() && ingredients.some((i) => i.name.trim());
  const isLoadingExisting = isFetchRecipe && recipeLoading;

  const updateIngredient = useCallback(
    (id: string, updates: Partial<FormIngredient>) => {
      setIngredients((prev) =>
        prev.map((i) => (i.id === id ? { ...i, ...updates } : i)),
      );
    },
    [],
  );

  const removeIngredient = useCallback((id: string) => {
    setIngredients((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const addIngredient = useCallback(() => {
    setIngredients((prev) => [...prev, makeIngredient()]);
  }, []);

  const addIngredientAfter = useCallback((afterId: string) => {
    setIngredients((prev) => {
      const index = prev.findIndex((i) => i.id === afterId);
      const next = [...prev];
      next.splice(index + 1, 0, makeIngredient());
      return next;
    });
  }, []);

  const handleSave = useCallback(async () => {
    if (!canSave || !householdId) return;

    setIsSaving(true);
    const ingredientInputs = ingredients
      .filter((i) => i.name.trim())
      .map((i) => ({
        name: i.name.trim(),
        amount: i.amount ?? undefined,
        unit: i.unit ?? undefined,
        categoryId: i.categoryId
          ? (i.categoryId as Id<"categories">)
          : undefined,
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
      onSuccess?.();
    } finally {
      setIsSaving(false);
    }
  }, [
    canSave,
    householdId,
    ingredients,
    isEdit,
    recipeId,
    name,
    servings,
    editRecipe,
    createRecipe,
    onSuccess,
  ]);

  const sheetTitle = isEdit
    ? "Edit recipe"
    : isDuplicate
      ? "Duplicate recipe"
      : "New recipe";

  return {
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
  };
}
