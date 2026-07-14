import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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

  const handleLeave = async () => {
    await toast.promise(
      leaveHousehold(householdId as Id<"households">),
      {
        loading: "Leaving household…",
        success: "You left the household",
        error: (err) => `Could not leave: ${getErrorMessage(err)}`,
      },
    );
  };

  return (
    <section className="rounded-2xl border border-destructive/20 bg-card p-4 shadow-sm">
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
          <Button variant="destructive" onClick={handleLeave}>
            Leave household
          </Button>
        </div>
      )}
    </section>
  );
}
