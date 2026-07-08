import { useState, useCallback } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  addMultiplePantryItemsSchema,
  type AddMultiplePantryItemsFormValues,
} from "@/lib/validations";
import { toast } from "@/lib/toast";
import { getErrorMessage } from "@/lib/toast-utils";
import { isCustomUnit } from "@/lib/constants";
import { useAddItems } from "./use-add-items";
import { useCustomUnits } from "./use-custom-units";
import type { Id } from "@/convex/_generated/dataModel";

const EMPTY_ITEM = {
  name: "",
  categoryId: "",
  amount: 0,
  unit: null as string | null,
  threshold: 0,
  autoRestock: true,
  expiryDate: null as string | null,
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
  } = useForm<AddMultiplePantryItemsFormValues>({
    resolver: zodResolver(addMultiplePantryItemsSchema),
    defaultValues: {
      items: [{ ...EMPTY_ITEM, categoryId: defaultCategoryId ?? "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const addItems = useAddItems();
  const { unitOptions, customUnitNames, addCustomUnit } =
    useCustomUnits(householdId);

  const [customUnits, setCustomUnits] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClose = useCallback(() => {
    reset();
    setCustomUnits({});
    onClose();
  }, [reset, onClose]);

  const handleAppend = () =>
    append({ ...EMPTY_ITEM, categoryId: defaultCategoryId ?? "" });

  const handleRemove = (fieldId: string, index: number) => {
    setCustomUnits((prev) => {
      const next = { ...prev };
      delete next[fieldId];
      return next;
    });
    remove(index);
  };

  const submit = handleSubmit(async (data) => {
    if (!householdId) return;
    setIsSubmitting(true);
    try {
      await toast.promise(
        addItems(
          householdId as Id<"households">,
          data.items.map((item) => ({
            name: item.name,
            categoryId: item.categoryId,
            amount: item.amount,
            unit: item.unit ?? null,
            threshold: item.threshold,
            autoRestock: item.autoRestock,
            expiryDate: item.expiryDate ?? null,
          })),
        ),
        {
          loading: "Saving items…",
          success: `${data.items.length} item${data.items.length !== 1 ? "s" : ""} added`,
          error: (err) => `Could not add items: ${getErrorMessage(err)}`,
        },
      );

      for (const item of data.items) {
        if (
          item.unit &&
          isCustomUnit(item.unit) &&
          !customUnitNames.includes(item.unit)
        ) {
          await addCustomUnit(item.unit);
        }
      }
    } catch {
      // mutation will surface error via Convex
    }
    setIsSubmitting(false);
    handleClose();
  });

  return {
    register,
    control,
    errors,
    fields,
    unitOptions,
    customUnits,
    setCustomUnits,
    isSubmitting,
    submit,
    handleClose,
    handleAppend,
    handleRemove,
  };
}
