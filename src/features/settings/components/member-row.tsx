import { useState } from "react";
import { toast } from "sonner";
import { Delete01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icon";
import { SelectInput } from "@/components/ui/select-input";
import { getErrorMessage } from "@/lib/utils";
import type { Id } from "@/convex/_generated/dataModel";
import { useChangeMemberRole, useRemoveMember } from "../api";
import type { HouseholdMember, HouseholdRole } from "../types";
import { AvatarInitials } from "./avatar-initials";
import { RoleBadge } from "./role-badge";

const ROLE_OPTIONS: { value: HouseholdRole; label: string }[] = [
  { value: "owner", label: "Owner" },
  { value: "editor", label: "Editor" },
  { value: "viewer", label: "Viewer" },
];

export function MemberRow({
  member,
  householdId,
  isOwner,
  isCurrentUser,
}: {
  member: HouseholdMember;
  householdId: string;
  isOwner: boolean;
  isCurrentUser: boolean;
}) {
  const [removeConfirmOpen, setRemoveConfirmOpen] = useState(false);
  const changeRole = useChangeMemberRole();
  const removeMember = useRemoveMember();
  const [isUpdatingRole, setIsUpdatingRole] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const handleRoleChange = async (role: string) => {
    setIsUpdatingRole(true);
    try {
      await toast.promise(
        changeRole({
          householdId: householdId as Id<"households">,
          memberId: member._id as Id<"householdMembers">,
          role: role as HouseholdRole,
        }),
        {
          loading: "Updating role…",
          success: "Role updated",
          error: (err) => `Could not update role: ${getErrorMessage(err)}`,
        },
      );
    } finally {
      setIsUpdatingRole(false);
    }
  };

  const handleRemove = async () => {
    setIsRemoving(true);
    try {
      await toast.promise(
        removeMember({
          householdId: householdId as Id<"households">,
          memberId: member._id as Id<"householdMembers">,
        }),
        {
          loading: "Removing member…",
          success: "Member removed",
          error: (err) => `Could not remove member: ${getErrorMessage(err)}`,
        },
      );
    } finally {
      setIsRemoving(false);
    }
  };

  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3">
      <AvatarInitials name={member.name} image={member.image} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium text-foreground">
            {member.name ?? "Anonymous"}
          </p>
          {isCurrentUser ? (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-para">
              You
            </span>
          ) : null}
        </div>
        <p className="mt-0.5 text-xs text-para">
          Joined {new Date(member.joinedAt).toLocaleDateString()}
        </p>
      </div>

      {isOwner && !isCurrentUser ? (
        <div className="flex shrink-0 items-center gap-2">
          <SelectInput
            value={member.role}
            onValueChange={handleRoleChange}
            options={ROLE_OPTIONS}
            aria-label={`Role for ${member.name ?? "member"}`}
            className="w-28"
            disabled={isUpdatingRole || isRemoving}
          />
          <Button
            variant="destructive"
            size="icon-sm"
            aria-label={`Remove ${member.name ?? "member"}`}
            onClick={() => setRemoveConfirmOpen(true)}
            disabled={isUpdatingRole || isRemoving}
          >
            <Icon icon={Delete01Icon} size={14} />
          </Button>
        </div>
      ) : (
        <RoleBadge role={member.role} />
      )}
      <ConfirmDialog
        open={removeConfirmOpen}
        onOpenChange={setRemoveConfirmOpen}
        title={`Remove ${member.name ?? "this member"}?`}
        description="They will immediately lose access to this household's pantry, lists, and recipes."
        confirmLabel="Remove member"
        onConfirm={handleRemove}
      />
    </div>
  );
}
