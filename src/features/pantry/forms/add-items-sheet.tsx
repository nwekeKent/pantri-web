import { Controller, useWatch } from "react-hook-form";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RequiredLabel } from "@/components/ui/required-label";
import { SelectInput } from "@/components/ui/select-input";
import { usePantryCategories } from "../api/use-pantry-categories";
import { usePantryItems } from "../api/use-pantry-items";
import { useAddItemsForm } from "../hooks/use-add-items-form";
import { useHousehold } from "@/hooks/use-household";

export function AddItemsSheet({
  open,
  onClose,
  onExitComplete,
  defaultCategoryId,
}: {
  open: boolean;
  onClose: () => void;
  onExitComplete?: () => void;
  defaultCategoryId?: string;
}) {
  const { household } = useHousehold();
  const householdId = household?._id;
  const categories = usePantryCategories(householdId) ?? [];

  const categoryOptions = categories.map((cat) => ({
    value: cat._id,
    label: `${cat.emoji} ${cat.name}`,
  }));

  const {
    register,
    control,
    errors,
    unitOptions,
    showCustomUnit,
    setShowCustomUnit,
    isSubmitting,
    submit,
    handleClose,
  } = useAddItemsForm({ defaultCategoryId, householdId, onClose });

  const { items: pantryItems } = usePantryItems(householdId);
  const typedName = useWatch({ control, name: "name" }) ?? "";
  const typedKey = typedName.trim().toLowerCase();
  const existing = typedKey
    ? pantryItems.find((item) => item.name.trim().toLowerCase() === typedKey)
    : undefined;
  const existingCategory = existing
    ? categories.find((cat) => cat._id === existing.categoryId)
    : undefined;

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleClose}
      onExitComplete={onExitComplete}
      title="Add pantry item"
      snapPoints={["auto", 0.92]}
    >
      <form onSubmit={submit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-4 rounded-lg border border-border bg-background p-4">
          <div className="flex flex-col gap-1">
              <RequiredLabel htmlFor="pantry-item-name">Name</RequiredLabel>
              <Input
                id="pantry-item-name"
                type="text"
                {...register("name")}
                placeholder="e.g. Cheddar cheese"
                required
                aria-required="true"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "pantry-item-name-error" : undefined}
              />
              {errors.name && (
                <p id="pantry-item-name-error" className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
              {existing && !errors.name && (
                <p role="status" className="text-xs text-amber-600 dark:text-amber-400">
                  You already have {existing.name} ({existing.amount}
                  {existing.unit ? ` ${existing.unit}` : ""})
                  {existingCategory ? ` in ${existingCategory.name}` : ""}. Saving
                  adds a separate item; to top it up, use its + button instead.
                </p>
              )}
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)_6.5rem] gap-3">
            <div className="flex flex-col gap-1">
              <RequiredLabel htmlFor="pantry-item-category">Category</RequiredLabel>
              <Controller
                control={control}
                name="categoryId"
                render={({ field: fp }) => (
                  <SelectInput
                    value={fp.value}
                    onValueChange={fp.onChange}
                    placeholder="Select"
                    options={categoryOptions}
                    disabled={!!defaultCategoryId}
                    id="pantry-item-category"
                    aria-required={true}
                    aria-invalid={!!errors.categoryId}
                  />
                )}
              />
              {errors.categoryId && (
                <p className="text-xs text-destructive">
                  {errors.categoryId.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1">
                <RequiredLabel htmlFor="pantry-item-amount">Qty</RequiredLabel>
                <Input
                  id="pantry-item-amount"
                  type="number"
                  min={0}
                  step={0.01}
                  {...register("amount", { valueAsNumber: true })}
                  required
                  aria-required="true"
                  aria-invalid={!!errors.amount}
                  aria-describedby={errors.amount ? "pantry-item-amount-error" : undefined}
                />
                {errors.amount && (
                <p id="pantry-item-amount-error" className="text-xs text-destructive">
                  {errors.amount.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="pantry-item-unit" className="text-xs text-para">
                Unit
              </label>
              <Controller
                control={control}
                name="unit"
                render={({ field: fp }) => (
                  <>
                    <SelectInput
                      id="pantry-item-unit"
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
                        placeholder="Custom unit"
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

            <div className="flex flex-col gap-1">
              <RequiredLabel htmlFor="pantry-item-threshold">Threshold</RequiredLabel>
              <Input
                id="pantry-item-threshold"
                type="number"
                min={0}
                {...register("threshold", { valueAsNumber: true })}
                required
                aria-required="true"
                aria-invalid={!!errors.threshold}
                aria-describedby={errors.threshold ? "pantry-item-threshold-error" : undefined}
              />
              {errors.threshold && (
                <p id="pantry-item-threshold-error" className="text-xs text-destructive">
                  {errors.threshold.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span id="pantry-auto-restock-label" className="text-xs text-para">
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
                  aria-labelledby="pantry-auto-restock-label"
                  onClick={() => fp.onChange(!fp.value)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${fp.value ? "bg-primary" : "bg-muted-foreground/30"}`}
                >
                  <span
                    className={`inline-block h-5 w-5 rounded-full bg-background shadow-sm transition-transform motion-reduce:transition-none ${fp.value ? "translate-x-5" : "translate-x-0.5"}`}
                  />
                </button>
              )}
            />
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={handleClose}
          >
            Cancel
          </Button>
          <Button type="submit" className="flex-1" disabled={isSubmitting}>
            Add item
          </Button>
        </div>
      </form>
    </BottomSheet>
  );
}
