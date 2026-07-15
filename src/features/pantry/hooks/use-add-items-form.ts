import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  pantryItemSchema,
  type PantryItemFormValues,
} from "@/lib/validations";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { useAddItems } from "../api/use-add-items";
import { useUnits } from "../api/use-units";
import type { Id } from "@/convex/_generated/dataModel";

const EMPTY_ITEM = {
  name: "",
  categoryId: "",
  amount: 1,
  unit: null as string | null,
  threshold: 0,
  autoRestock: true,
};

export function useAddItemsForm({
  defaultCategoryId,
  householdId,
  onClose,
}: {
  defaultCategoryId?: string;
  householdId?: string;
  onClose: () => void;
}) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PantryItemFormValues>({
    resolver: zodResolver(pantryItemSchema),
    defaultValues: { ...EMPTY_ITEM, categoryId: defaultCategoryId ?? "" },
  });

  const addItems = useAddItems();
  const { unitOptions, unitNames, addUnit } = useUnits(householdId);

  const [showCustomUnit, setShowCustomUnit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClose = useCallback(() => {
    setShowCustomUnit(false);
    onClose();
  }, [onClose]);

  const submit = handleSubmit(async (data) => {
    if (!householdId) return;
    setIsSubmitting(true);
    try {
      await toast.promise(
        (async () => {
          await addItems(householdId as Id<"households">, [
            {
              name: data.name,
              categoryId: data.categoryId,
              amount: data.amount,
              unit: data.unit ?? null,
              threshold: data.threshold,
              autoRestock: data.autoRestock,
            },
          ]);

          if (data.unit && !unitNames.includes(data.unit)) {
            await addUnit(data.unit);
          }
        })(),
        {
          loading: "Adding item…",
          success: `${data.name} added`,
          error: (err) => `Could not add item: ${getErrorMessage(err)}`,
        },
      );

      reset({
        ...EMPTY_ITEM,
        categoryId: data.categoryId,
        autoRestock: data.autoRestock,
      });
      setShowCustomUnit(false);
      setIsSubmitting(false);
    } catch {
      setIsSubmitting(false);
      /* mutation will surface error via Convex */
    }
  });

  return {
    register,
    control,
    errors,
    unitOptions,
    showCustomUnit,
    setShowCustomUnit,
    isSubmitting,
    submit,
    handleClose,
  };
}
