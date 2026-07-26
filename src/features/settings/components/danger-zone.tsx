import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { getErrorMessage } from "@/lib/utils";
import type { Id } from "@/convex/_generated/dataModel";
import { useLeaveHousehold } from "../api";

export function DangerZone({
  householdId,
  isOwner,
}: {
  householdId: string;
  isOwner: boolean;
}) {
  const leaveHousehold = useLeaveHousehold();
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const handleLeave = async () => {
    setIsLeaving(true);
    try {
      await toast.promise(
        leaveHousehold(householdId as Id<"households">),
        {
          loading: "Leaving household…",
          success: "You left the household",
          error: (err) => `Could not leave: ${getErrorMessage(err)}`,
        },
      );
    } finally {
      setIsLeaving(false);
    }
  };

  return (
    <section className="rounded-lg border border-destructive/20 bg-card p-4 shadow-sm">
      <h2 className="text-base font-semibold text-destructive">
        Danger zone
      </h2>
      {isOwner ? (
        <div className="mt-2 flex flex-col gap-3">
          <p className="text-sm text-para">
            Household deletion needs a full data cleanup flow. This action is
            disabled for now.
          </p>
          <Button variant="destructive" disabled>
            Delete household
          </Button>
        </div>
      ) : (
        <div className="mt-2 flex flex-col gap-3">
          <p className="text-sm text-para">
            You will lose access to this pantry, its lists, and recipes.
          </p>
          <Button variant="destructive" onClick={() => setLeaveConfirmOpen(true)} disabled={isLeaving}>
            Leave household
          </Button>
          <ConfirmDialog
            open={leaveConfirmOpen}
            onOpenChange={setLeaveConfirmOpen}
            title="Leave this household?"
            description="You will lose access to this pantry, its shopping lists, and recipes. You will need a new invite to return."
            confirmLabel="Leave household"
            onConfirm={handleLeave}
          />
        </div>
      )}
    </section>
  );
}
