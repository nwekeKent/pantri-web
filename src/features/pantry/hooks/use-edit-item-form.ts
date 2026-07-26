import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";
import { pantryItemSchema, type PantryItemFormValues } from "@/lib/validations";
import { useUnits } from "../api/use-units";
import type { PantryItem } from "../types";

export function useEditItemForm({
  item,
  categoryId,
  householdId,
  onSave,
}: {
  item: PantryItem;
  categoryId: string;
  householdId?: string;
  onSave: (data: PantryItemFormValues) => void;
}) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PantryItemFormValues>({
    resolver: zodResolver(pantryItemSchema),
    defaultValues: {
      name: item.name,
      categoryId,
      amount: item.amount,
      unit: item.unit ?? undefined,
      threshold: item.threshold,
      autoRestock: item.autoRestock,
    },
  });

  const { unitOptions, unitNames, addUnit } = useUnits(householdId);
  const [showCustomUnit, setShowCustomUnit] = useState(false);

  const submit = handleSubmit(async (data) => {
    await toast.promise(
      (async () => {
        if (data.unit && !unitNames.includes(data.unit)) {
          await addUnit(data.unit);
        }
        await onSave(data);
      })(),
      {
        loading: "Saving…",
        success: "Item updated",
        error: (err) => `Could not update item: ${getErrorMessage(err)}`,
      },
    );
  });

  return {
    register,
    control,
    errors,
    isSubmitting,
    unitOptions,
    showCustomUnit,
    setShowCustomUnit,
    submit,
  };
}
