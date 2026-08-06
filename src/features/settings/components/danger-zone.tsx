import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useAuthActions } from "@convex-dev/auth/react";
import { Delete01Icon, Logout01Icon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { clearOfflineCache } from "@/lib/offline-cache";
import { getErrorMessage } from "@/lib/utils";
import type { Id } from "@/convex/_generated/dataModel";
import { useDeleteHousehold, useLeaveHousehold } from "../api";

export function DangerZone({
  householdId,
  householdName,
  isOwner,
}: {
  householdId: string;
  householdName: string;
  isOwner: boolean;
}) {
  const router = useRouter();
  const { signOut } = useAuthActions();
  const leaveHousehold = useLeaveHousehold();
  const deleteHousehold = useDeleteHousehold();
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [isLeaving, setIsLeaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const finishAccessChange = async () => {
    clearOfflineCache();
    await signOut();
    await router.navigate({ to: "/login", replace: true });
  };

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
      await finishAccessChange();
    } finally {
      setIsLeaving(false);
    }
  };

  const handleDelete = async (event: React.MouseEvent) => {
    event.preventDefault();
    setIsDeleting(true);
    try {
      await toast.promise(
        deleteHousehold({
          householdId: householdId as Id<"households">,
          confirmation,
        }),
        {
          loading: "Deleting household…",
          success: "Household deletion started",
          error: (err) => `Could not delete: ${getErrorMessage(err)}`,
        },
      );
      setDeleteConfirmOpen(false);
      await finishAccessChange();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="rounded-lg border border-destructive/20 bg-card p-4 shadow-sm">
      <h2 className="text-base font-semibold text-destructive">Danger zone</h2>
      <div className="mt-2 flex flex-col gap-3">
        <p className="text-sm text-para">
          {isOwner
            ? "Permanently delete this household and all of its pantry, list, and recipe data."
            : "Leave this household and lose access to its pantry, lists, and recipes."}
        </p>
        {isOwner ? (
          <Button
            variant="destructive"
            onClick={() => setDeleteConfirmOpen(true)}
            disabled={isDeleting}
          >
            <Icon icon={Delete01Icon} size={16} data-icon="inline-start" />
            Delete household
          </Button>
        ) : (
          <Button
            variant="destructive"
            onClick={() => setLeaveConfirmOpen(true)}
            disabled={isLeaving}
          >
            <Icon icon={Logout01Icon} size={16} data-icon="inline-start" />
            Leave household
          </Button>
        )}
      </div>

      <ConfirmDialog
        open={leaveConfirmOpen}
        onOpenChange={setLeaveConfirmOpen}
        title="Leave this household?"
        description="You will lose access to this pantry, its shopping lists, and recipes. Your current sessions will be signed out."
        confirmLabel="Leave household"
        onConfirm={handleLeave}
      />

      <AlertDialog
        open={deleteConfirmOpen}
        onOpenChange={(open) => {
          setDeleteConfirmOpen(open);
          if (!open) setConfirmation("");
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {householdName}?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently deletes the household and signs out every member.
              This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="delete-household-confirmation" className="text-sm text-foreground">
              Type <span className="font-semibold">{householdName}</span> to confirm
            </label>
            <Input
              id="delete-household-confirmation"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              autoComplete="off"
              disabled={isDeleting}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isDeleting || confirmation.trim() !== householdName}
              onClick={handleDelete}
            >
              <Icon icon={Delete01Icon} size={16} data-icon="inline-start" />
              {isDeleting ? "Deleting…" : "Delete household"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
