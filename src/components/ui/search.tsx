import { Search01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui/icon";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

interface SearchProps extends Omit<
  React.ComponentProps<typeof InputGroupInput>,
  "placeholder"
> {
  placeholder?: string;
}

export function Search({
  className,
  placeholder = "Search...",
  ...props
}: SearchProps) {
  return (
    <InputGroup className={cn("max-w-sm", className)}>
      <InputGroupAddon align="inline-start">
        <Icon icon={Search01Icon} size={16} />
      </InputGroupAddon>
      <InputGroupInput placeholder={placeholder} {...props} />
      <InputGroupAddon align="inline-end">
        <kbd className="flex items-center gap-0.5 rounded-[calc(var(--radius)-5px)] border border-border bg-background px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
          ⌘<span className="text-[10px]">K</span>
        </kbd>
      </InputGroupAddon>
    </InputGroup>
  );
}
