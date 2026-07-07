import { Controller } from "react-hook-form";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SelectInput } from "@/components/ui/select-input";
import { cn } from "@/lib/utils";
import { UNIT_OPTIONS, isCustomUnit } from "@/lib/constants";
import { type PantryItemFormValues } from "@/lib/validations";
import { useEditItemForm } from "../hooks/use-edit-item-form";
import type { PantryItem } from "../types";

const UNIT_SELECT_OPTIONS = UNIT_OPTIONS.map((u) => ({
  value: u.value,
  label: u.label,
}));

interface PantryItemExpandedProps {
  item: PantryItem;
  categoryId: string;
  onSave: (data: PantryItemFormValues) => void;
  onCancel: () => void;
}

export function PantryItemExpanded({
  item,
  categoryId,
  onSave,
  onCancel,
}: PantryItemExpandedProps) {
  const {
    register,
    control,
    errors,
    showCustomUnit,
    setShowCustomUnit,
    submit,
  } = useEditItemForm({ item, categoryId, onSave });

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
            "rounded-2xl border bg-card p-4",
            item.amount <= item.threshold
              ? "border-amber-500/30"
              : "border-primary/30",
          )}
        >
          <div className="flex flex-col gap-3">
            {/* Name */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-para">Name</label>
              <Input type="text" {...register("name")} />
              {errors.name && (
                <p className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Amount + Unit row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs text-para">Amount</label>
                <Input
                  type="number"
                  min={0}
                  step={0.01}
                  {...register("amount", { valueAsNumber: true })}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs text-para">Unit</label>
                <Controller
                  control={control}
                  name="unit"
                  render={({ field: fp }) => (
                    <>
                      <SelectInput
                        value={
                          showCustomUnit
                            ? "_other"
                            : fp.value != null
                              ? fp.value
                              : "_none"
                        }
                        onValueChange={(val) => {
                          if (val === "_other") {
                            setShowCustomUnit(true);
                            fp.onChange(null);
                          } else if (val === "_none") {
                            setShowCustomUnit(false);
                            fp.onChange(null);
                          } else {
                            setShowCustomUnit(false);
                            fp.onChange(val);
                          }
                        }}
                        placeholder="—"
                        options={UNIT_SELECT_OPTIONS}
                      />
                      {showCustomUnit && (
                        <Input
                          type="text"
                          placeholder="Enter custom unit"
                          value={
                            fp.value && isCustomUnit(fp.value) ? fp.value : ""
                          }
                          onChange={(e) => {
                            fp.onChange(e.target.value || null);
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
              <label className="text-xs text-para">Low stock threshold</label>
              <Input
                type="number"
                min={0}
                {...register("threshold", { valueAsNumber: true })}
              />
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
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${
                      fp.value ? "bg-primary" : "bg-muted-foreground/30"
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 rounded-full bg-background shadow-sm transition-transform ${
                        fp.value ? "translate-x-5" : "translate-x-0.5"
                      }`}
                    />
                  </button>
                )}
              />
            </div>

            {/* Expiry date */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-para">Expiry date</label>
              <Input type="date" {...register("expiryDate")} />
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={onCancel}
              >
                Cancel
              </Button>
              <Button type="submit" className="flex-1">
                Save
              </Button>
            </div>
          </div>
        </form>
      </motion.div>
    </AnimatePresence>
  );
}
