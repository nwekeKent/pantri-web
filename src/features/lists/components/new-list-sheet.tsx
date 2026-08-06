import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RequiredLabel } from "@/components/ui/required-label";
import {
  shoppingListSchema,
  type ShoppingListFormInput,
  type ShoppingListFormValues,
} from "@/lib/validations";

export function NewListSheet({
  open,
  onClose,
  onExitComplete,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onExitComplete?: () => void;
  onCreate?: (name: string) => void | Promise<void>;
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ShoppingListFormInput, unknown, ShoppingListFormValues>({
    resolver: zodResolver(shoppingListSchema),
    defaultValues: { name: "", type: "custom", groupBy: "category" },
  });

  const submit = handleSubmit(async (data) => {
    await onCreate?.(data.name);
    reset();
    onClose();
  });

  const handleOpenChange = (value: boolean) => {
    if (!value) onClose();
  };

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleOpenChange}
      onExitComplete={onExitComplete}
      title="New list"
      snapPoints={[0.32]}
    >
      <form noValidate onSubmit={submit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <RequiredLabel htmlFor="new-list-name" className="text-sm font-medium text-foreground">
            Name
          </RequiredLabel>
          <Input
            id="new-list-name"
            type="text"
            {...register("name")}
            placeholder="Weekend BBQ, Thanksgiving..."
            required
            aria-required="true"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "new-list-name-error" : undefined}
          />
          {errors.name && (
            <p id="new-list-name-error" className="text-xs text-destructive">
              {errors.name.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting}
        >
          Create list
        </Button>
      </form>
    </BottomSheet>
  );
}
