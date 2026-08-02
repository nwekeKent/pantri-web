import { useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Add01Icon } from "@hugeicons/core-free-icons";

interface InlineAddItemProps {
  onAdd: (name: string) => void;
  placeholder?: string;
}

export function InlineAddItem({
  onAdd,
  placeholder = "Add item...",
}: InlineAddItemProps) {
  const [value, setValue] = useState("");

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
        className="mx-auto flex w-full items-center gap-2 rounded-lg border border-border bg-card p-2 shadow-sm"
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
    </motion.div>
  );
}
