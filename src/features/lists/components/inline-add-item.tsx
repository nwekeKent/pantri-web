import { useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Add01Icon } from "@hugeicons/core-free-icons";

interface DuplicateHint {
  name: string;
  /** Bump the existing row instead of adding a new one. */
  onIncrease?: () => void;
}

interface InlineAddItemProps {
  onAdd: (name: string) => void;
  placeholder?: string;
  /** Return the existing row matching the typed name, if any. */
  findDuplicate?: (name: string) => DuplicateHint | null;
}

export function InlineAddItem({
  onAdd,
  placeholder = "Add item...",
  findDuplicate,
}: InlineAddItemProps) {
  const [value, setValue] = useState("");
  const duplicate = findDuplicate?.(value) ?? null;

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setValue("");
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <form
        className="mx-auto flex w-full items-center gap-2 rounded-xl border border-border bg-card p-2 shadow-sm"
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        <Input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="flex-1 border-0 bg-transparent px-3 text-base shadow-none focus-visible:ring-0 md:text-sm"
        />
        <Button
          type="submit"
          size="icon"
          className="size-9 shrink-0"
          disabled={!value.trim()}
          aria-label="Add item"
        >
          <Icon icon={Add01Icon} size={18} />
        </Button>
      </form>
      {duplicate ? (
        <div
          role="status"
          className="mt-2 flex items-center justify-between gap-3 rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-300"
        >
          <span className="min-w-0 truncate">
            &ldquo;{duplicate.name}&rdquo; is already on this list.
          </span>
          {duplicate.onIncrease ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 shrink-0 bg-card"
              onClick={() => {
                duplicate.onIncrease?.();
                setValue("");
              }}
            >
              Add 1 more instead
            </Button>
          ) : null}
        </div>
      ) : null}
    </motion.div>
  );
}
