import { Controller } from "react-hook-form";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SelectInput } from "@/components/ui/select-input";
import { Icon } from "@/components/ui/icon";
import { Add01Icon, Delete01Icon } from "@hugeicons/core-free-icons";
import { isCustomUnit } from "@/lib/constants";
import { usePantryCategories } from "../hooks/use-pantry-categories";
import { useAddItemsForm } from "../hooks/use-add-items-form";

export function AddItemsSheet({
  open,
  onClose,
  defaultCategoryId,
  householdId,
}: {
  open: boolean;
  onClose: () => void;
  defaultCategoryId?: string;
  householdId?: string;
}) {
  const categories = usePantryCategories(householdId) ?? [];

  const categoryOptions = categories.map((cat) => ({
    value: cat._id,
    label: `${cat.emoji} ${cat.name}`,
  }));

  const {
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
  } = useAddItemsForm({ defaultCategoryId, householdId, onClose });

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleClose}
      title="Add items"
      snapPoints={["auto", 0.92]}
    >
      <form onSubmit={submit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-4">
          {fields.map((field, index) => {
            const fieldId = field.id;
            return (
              <div
                key={fieldId}
                className="relative rounded-2xl border border-border p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-medium text-para">
                    Item {index + 1}
                  </span>

                  <div>
                    <Button
                      variant="outline"
                      size="icon-xs"
                      className="text-para mr-2"
                      type="button"
                      onClick={handleAppend}
                    >
                      <Icon icon={Add01Icon} size={24} />
                    </Button>
                    {fields.length > 1 && (
                      <Button
                        variant="outline"
                        size="icon-xs"
                        className="text-para"
                        type="button"
                        onClick={() => handleRemove(fieldId, index)}
                      >
                        <Icon icon={Delete01Icon} size={24} className="text-destructive" />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  {/* Name */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-para">Name</label>
                    <Input
                      type="text"
                      {...register(`items.${index}.name`)}
                      placeholder="e.g. Cheddar cheese"
                    />
                    {errors.items?.[index]?.name && (
                      <p className="text-xs text-destructive">
                        {errors.items[index].name?.message}
                      </p>
                    )}
                  </div>

                  {/* Category + Amount row */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-para">Category</label>
                      <Controller
                        control={control}
                        name={`items.${index}.categoryId`}
                        render={({ field: fp }) => (
                          <SelectInput
                            value={fp.value}
                            onValueChange={fp.onChange}
                            placeholder="Select"
                            options={categoryOptions}
                          />
                        )}
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-para">Amount</label>
                      <Input
                        type="number"
                        min={0}
                        step={0.01}
                        {...register(`items.${index}.amount`, {
                          valueAsNumber: true,
                        })}
                      />
                    </div>
                  </div>

                  {/* Unit */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-para">Unit</label>
                    <Controller
                      control={control}
                      name={`items.${index}.unit`}
                      render={({ field: fp }) => (
                        <>
                          <SelectInput
                            value={
                              customUnits[fieldId]
                                ? "_other"
                                : fp.value != null
                                  ? fp.value
                                  : "_none"
                            }
                            onValueChange={(val) => {
                              if (val === "_other") {
                                setCustomUnits((prev) => ({
                                  ...prev,
                                  [fieldId]: true,
                                }));
                                fp.onChange(undefined);
                              } else if (val === "_none") {
                                setCustomUnits((prev) => ({
                                  ...prev,
                                  [fieldId]: false,
                                }));
                                fp.onChange(undefined);
                              } else {
                                setCustomUnits((prev) => ({
                                  ...prev,
                                  [fieldId]: false,
                                }));
                                fp.onChange(val);
                              }
                            }}
                            placeholder="—"
                            options={unitOptions}
                          />
                          {customUnits[fieldId] && (
                            <Input
                              type="text"
                              placeholder="Enter custom unit"
                              value={
                                fp.value && isCustomUnit(fp.value)
                                  ? fp.value
                                  : ""
                              }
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

                  {/* Threshold */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-para">
                      Low stock threshold
                    </label>
                    <Input
                      type="number"
                      min={0}
                      {...register(`items.${index}.threshold`, {
                        valueAsNumber: true,
                      })}
                    />
                  </div>

                  {/* Auto-restock toggle */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-para">
                      Auto-add to restock list when low
                    </span>
                    <Controller
                      control={control}
                      name={`items.${index}.autoRestock`}
                      render={({ field: fp }) => (
                        <button
                          type="button"
                          role="switch"
                          aria-checked={fp.value}
                          onClick={() => fp.onChange(!fp.value)}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 ${
                            fp.value
                              ? "bg-primary"
                              : "bg-muted-foreground/30"
                          }`}
                        >
                          <span
                            className={`inline-block h-5 w-5 rounded-full bg-background shadow-sm transition-transform ${
                              fp.value
                                ? "translate-x-5"
                                : "translate-x-0.5"
                            }`}
                          />
                        </button>
                      )}
                    />
                  </div>

                  {/* Expiry date */}
                  {/*<div className="flex flex-col gap-1">
                    <label className="text-xs text-para">Expiry date</label>
                    <Input
                      type="date"
                      {...register(`items.${index}.expiryDate`)}
                      className="[color-scheme:dark]"
                    />
                  </div>*/}
                </div>
              </div>
            );
          })}

          {errors.items && !Array.isArray(errors.items) && (
            <p className="text-xs text-destructive">
              {errors.items.message}
            </p>
          )}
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
            Save all items
          </Button>
        </div>
      </form>
    </BottomSheet>
  );
}
