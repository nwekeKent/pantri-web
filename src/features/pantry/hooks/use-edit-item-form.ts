import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { isCustomUnit } from "@/lib/constants";
import { toast } from "@/lib/toast";
import { getErrorMessage } from "@/lib/toast-utils";
import { pantryItemSchema, type PantryItemFormValues } from "@/lib/validations";
import { useCustomUnits } from "./use-custom-units";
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
    formState: { errors },
  } = useForm<PantryItemFormValues>({
    resolver: zodResolver(pantryItemSchema),
    defaultValues: {
      name: item.name,
      categoryId,
      amount: item.amount,
      unit: item.unit ?? undefined,
      threshold: item.threshold,
      autoRestock: item.autoRestock,
      expiryDate: item.expiryDate
        ? new Date(item.expiryDate).toISOString().slice(0, 10)
        : null,
    },
  });

  const { unitOptions, customUnitNames, addCustomUnit } =
    useCustomUnits(householdId);

  const [showCustomUnit, setShowCustomUnit] = useState(
    isCustomUnit(item.unit),
  );

  const submit = handleSubmit(async (data) => {
    await toast.promise(
      (async () => {
        if (
          data.unit &&
          isCustomUnit(data.unit) &&
          !customUnitNames.includes(data.unit)
        ) {
          await addCustomUnit(data.unit);
        }
        onSave(data);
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
    unitOptions,
    showCustomUnit,
    setShowCustomUnit,
    submit,
  };
}
