import { Controller } from "react-hook-form";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RequiredLabel } from "@/components/ui/required-label";
import { SelectInput } from "@/components/ui/select-input";
import { cn } from "@/lib/utils";
import { type PantryItemFormValues } from "@/lib/validations";
import { useEditItemForm } from "../hooks/use-edit-item-form";
import type { PantryItem } from "../types";

interface PantryItemExpandedProps {
  item: PantryItem;
  categoryId: string;
  householdId?: string;
  onSave: (data: PantryItemFormValues) => void;
  onCancel: () => void;
}

export function PantryItemExpanded({
  item,
  categoryId,
  householdId,
  onSave,
  onCancel,
}: PantryItemExpandedProps) {
  const {
    register,
    control,
    errors,
    isSubmitting,
    unitOptions,
    showCustomUnit,
    setShowCustomUnit,
    submit,
  } = useEditItemForm({ item, categoryId, householdId, onSave });

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`expanded-${item._id}`}
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={{ opacity: 0, height: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="overflow-hidden"
      >
        <form
          onSubmit={submit}
          className={cn(
            "rounded-lg border bg-card p-4",
          )}
        >
          <div className="flex flex-col gap-3">
            {/* Name */}
            <div className="flex flex-col gap-1">
              <RequiredLabel htmlFor={`edit-item-name-${item._id}`}>Name</RequiredLabel>
              <Input
                id={`edit-item-name-${item._id}`}
                type="text"
                {...register("name")}
                required
                aria-required="true"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? `edit-item-name-error-${item._id}` : undefined}
              />
              {errors.name && (
                <p id={`edit-item-name-error-${item._id}`} className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Amount + Unit row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <RequiredLabel htmlFor={`edit-item-amount-${item._id}`}>Amount</RequiredLabel>
                <Input
                  id={`edit-item-amount-${item._id}`}
                  type="number"
                  min={0}
                  step={0.01}
                  {...register("amount", { valueAsNumber: true })}
                  required
                  aria-required="true"
                  aria-invalid={!!errors.amount}
                  aria-describedby={errors.amount ? `edit-item-amount-error-${item._id}` : undefined}
                />
                {errors.amount && (
                  <p id={`edit-item-amount-error-${item._id}`} className="text-xs text-destructive">
                    {errors.amount.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs text-para">Unit</label>
                <Controller
                  control={control}
                  name="unit"
                  render={({ field: fp }) => (
                    <>
                      <SelectInput
                        value={showCustomUnit ? "_other" : (fp.value ?? "")}
                        onValueChange={(val) => {
                          if (val === "_other") {
                            setShowCustomUnit(true);
                            fp.onChange(undefined);
                          } else {
                            setShowCustomUnit(false);
                            fp.onChange(val);
                          }
                        }}
                        placeholder="—"
                        options={unitOptions}
                      />
                      {showCustomUnit && (
                        <Input
                          type="text"
                          placeholder="Enter custom unit"
                          value={fp.value ?? ""}
                          onChange={(e) => {
                            fp.onChange(e.target.value || undefined);
                          }}
                          className="mt-2"
                        />
                      )}
                    </>
                  )}
                />
              </div>
            </div>

            {/* Threshold */}
            <div className="flex flex-col gap-1">
              <RequiredLabel htmlFor={`edit-item-threshold-${item._id}`}>
                Low stock threshold
              </RequiredLabel>
              <Input
                id={`edit-item-threshold-${item._id}`}
                type="number"
                min={0}
                {...register("threshold", { valueAsNumber: true })}
                required
                aria-required="true"
                aria-invalid={!!errors.threshold}
                aria-describedby={errors.threshold ? `edit-item-threshold-error-${item._id}` : undefined}
              />
              {errors.threshold && (
                <p id={`edit-item-threshold-error-${item._id}`} className="text-xs text-destructive">
                  {errors.threshold.message}
                </p>
              )}
            </div>

            {/* Auto-restock toggle */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-para">
                Auto-add to restock list when low
              </span>
              <Controller
                control={control}
                name="autoRestock"
                render={({ field: fp }) => (
                  <button
                    type="button"
                    role="switch"
                    aria-checked={fp.value}
                    onClick={() => fp.onChange(!fp.value)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${fp.value ? "bg-primary" : "bg-muted-foreground/30"}`}
                  >
                    <span
                      className={`inline-block h-5 w-5 rounded-full bg-background shadow-sm transition-transform ${fp.value ? "translate-x-5" : "translate-x-0.5"}`}
                    />
                  </button>
                )}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={onCancel}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" className="flex-1" disabled={isSubmitting}>
                {isSubmitting ? "Saving…" : "Save"}
              </Button>
            </div>
          </div>
        </form>
      </motion.div>
    </AnimatePresence>
  );
}
