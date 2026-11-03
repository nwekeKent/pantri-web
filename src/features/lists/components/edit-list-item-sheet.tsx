import { useState } from "react";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RequiredLabel } from "@/components/ui/required-label";
import { SelectInput } from "@/components/ui/select-input";
import type { PantryCategory } from "@/features/pantry/types";
import type { ListItem } from "../types";

export type ListItemUpdates = {
  name: string;
  amount: number | null;
  unit: string | null;
  categoryId: string | null;
};

const NO_CATEGORY = "_none";

export function EditListItemSheet({
  item,
  categories,
  unitNames,
  onClose,
  onSave,
}: {
  /** The row being edited; null closes the sheet. */
  item: ListItem | null;
  categories: PantryCategory[];
  unitNames: string[];
  onClose: () => void;
  onSave: (itemId: string, updates: ListItemUpdates) => Promise<void>;
}) {
  return (
    <BottomSheet
      open={item !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Edit item"
      snapPoints={["auto", 0.92]}
    >
      {item ? (
        // Keyed so the form resets when a different row is opened.
        <EditForm
          key={item._id}
          item={item}
          categories={categories}
          unitNames={unitNames}
          onClose={onClose}
          onSave={onSave}
        />
      ) : null}
    </BottomSheet>
  );
}

function EditForm({
  item,
  categories,
  unitNames,
  onClose,
  onSave,
}: {
  item: ListItem;
  categories: PantryCategory[];
  unitNames: string[];
  onClose: () => void;
  onSave: (itemId: string, updates: ListItemUpdates) => Promise<void>;
}) {
  const [name, setName] = useState(item.name);
  const [amount, setAmount] = useState(
    item.amount !== undefined ? String(item.amount) : "",
  );
  const [unit, setUnit] = useState(item.unit ?? "");
  const [categoryId, setCategoryId] = useState(item.categoryId ?? NO_CATEGORY);
  const [isSaving, setIsSaving] = useState(false);

  const parsedAmount = amount.trim() === "" ? null : Number(amount);
  const amountInvalid =
    parsedAmount !== null && (!Number.isFinite(parsedAmount) || parsedAmount < 0);
  const nameInvalid = name.trim() === "";

  const categoryOptions = [
    { value: NO_CATEGORY, label: "No category" },
    ...categories.map((cat) => ({
      value: cat._id,
      label: `${cat.emoji} ${cat.name}`,
    })),
  ];

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (nameInvalid || amountInvalid) return;
    setIsSaving(true);
    try {
      await onSave(item._id, {
        name: name.trim(),
        amount: parsedAmount,
        unit: unit.trim() || null,
        categoryId: categoryId === NO_CATEGORY ? null : categoryId,
      });
      onClose();
    } catch {
      // The caller shows the error toast; keep the form open to retry.
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 rounded-lg border border-border bg-background p-4">
        <div className="flex flex-col gap-1">
          <RequiredLabel htmlFor="list-item-name">Name</RequiredLabel>
          <Input
            id="list-item-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={nameInvalid}
            autoFocus
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="list-item-amount" className="text-xs text-para">
              Qty
            </label>
            <Input
              id="list-item-amount"
              type="number"
              inputMode="decimal"
              min={0}
              step={0.01}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              aria-invalid={amountInvalid}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="list-item-unit" className="text-xs text-para">
              Unit
            </label>
            <Input
              id="list-item-unit"
              list="list-item-unit-options"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="e.g. kg"
            />
            <datalist id="list-item-unit-options">
              {unitNames.map((u) => (
                <option key={u} value={u} />
              ))}
            </datalist>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs text-para">Category</span>
          <SelectInput
            aria-label="Category"
            value={categoryId}
            onValueChange={setCategoryId}
            options={categoryOptions}
          />
        </div>
        {item.pantryItemId ? (
          <p className="text-xs text-para">
            Linked to a pantry item. Keep the same unit so finishing your shop
            restocks it.
          </p>
        ) : null}
      </div>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={onClose}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="flex-1"
          disabled={isSaving || nameInvalid || amountInvalid}
        >
          {isSaving ? "Saving…" : "Save"}
        </Button>
      </div>
    </form>
  );
}
