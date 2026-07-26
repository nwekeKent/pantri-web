import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function RequiredLabel({
  children,
  className,
  ...props
}: ComponentProps<"label">) {
  return (
    <label className={cn("text-xs text-para", className)} {...props}>
      {children} <span aria-hidden="true" className="text-destructive">*</span>
    </label>
  );
}
