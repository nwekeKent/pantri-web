import { useState } from "react";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function NewListSheet({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate?: (name: string) => void;
}) {
  const [name, setName] = useState("");

  const handleCreate = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onCreate?.(trimmed);
    setName("");
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onOpenChange={onClose}
      title="New list"
      snapPoints={[0.32]}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-foreground">Name</label>
          <Input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Weekend BBQ, Thanksgiving..."
          />
        </div>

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
