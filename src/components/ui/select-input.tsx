import type { ComponentProps, ReactNode } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
import { cn } from "@/lib/utils";

type SelectOption = { value: string; label: ReactNode };

type SelectInputProps = Omit<
  ComponentProps<typeof SelectTrigger>,
  "children"
> & {
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
};

export function SelectInput({
  value,
  onValueChange,
  options,
  placeholder,
  className,
  disabled,
  ...triggerProps
}: SelectInputProps) {
  return (
    <Select
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
    >
      <SelectTrigger
        {...triggerProps}
        className={cn(
          "h-10 w-full rounded-lg border-border bg-card data-[size=default]:h-10",
          className,
        )}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
