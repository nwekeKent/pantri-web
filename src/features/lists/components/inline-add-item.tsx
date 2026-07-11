import { useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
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

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="mx-auto flex w-full items-center gap-2 rounded-lg border border-border bg-card p-2 shadow-sm">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-1 bg-transparent px-3 py-2 text-sm text-foreground placeholder:text-para outline-none"
        />
        <Button
          size="icon"
          className="h-9 w-9 shrink-0 rounded-xl"
          onClick={handleSubmit}
          disabled={!value.trim()}
        >
          <Icon icon={Add01Icon} size={18} />
        </Button>
      </div>
    </motion.div>
  );
}
