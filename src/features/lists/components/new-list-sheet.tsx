import { useState } from "react";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { GroupBy } from "../types";

export function NewListSheet({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate?: (name: string, groupBy: GroupBy) => void;
}) {
  const [name, setName] = useState("");
  const [groupBy, setGroupBy] = useState<GroupBy>("category");

  const handleCreate = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onCreate?.(trimmed, groupBy);
    setName("");
    setGroupBy("category");
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onOpenChange={onClose}
      title="New list"
      snapPoints={[0.45]}
    >
      <div className="flex flex-col gap-5">
        {/* Name input */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-foreground">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Weekend BBQ, Thanksgiving..."
            className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground placeholder:text-para outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
          />
        </div>

        {/* Group by toggle */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-foreground">
            Group items by
          </label>
          <div className="flex gap-1 rounded-xl border border-border bg-card p-1">
            <button
              onClick={() => setGroupBy("category")}
              className={cn(
                "flex-1 rounded-lg py-2 text-sm font-medium transition-colors",
                groupBy === "category"
                  ? "bg-foreground text-background"
                  : "text-para hover:text-foreground",
              )}
            >
              Category
            </button>
            <button
              onClick={() => setGroupBy("aisle")}
              className={cn(
                "flex-1 rounded-lg py-2 text-sm font-medium transition-colors",
                groupBy === "aisle"
                  ? "bg-foreground text-background"
                  : "text-para hover:text-foreground",
              )}
            >
              Aisle
            </button>
          </div>
        </div>

        {/* Create button */}
        <Button
          className="w-full rounded-xl"
          onClick={handleCreate}
          disabled={!name.trim()}
        >
          Create list
        </Button>
      </div>
    </BottomSheet>
  );
}
