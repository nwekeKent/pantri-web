import { useState } from "react";
import { toast } from "sonner";
import { PencilEdit01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { RequiredLabel } from "@/components/ui/required-label";
import { getErrorMessage } from "@/lib/utils";
import { householdNameSchema } from "@/lib/validations";
import type { Id } from "@/convex/_generated/dataModel";
import { useEditHousehold } from "../api";
import type { HouseholdMember, HouseholdProfile, HouseholdRole } from "../types";
import { AvatarInitials } from "./avatar-initials";
import { RoleBadge } from "./role-badge";

export function HouseholdSummaryCard({
  profile,
  members,
  role,
}: {
  profile: HouseholdProfile;
  members: HouseholdMember[];
  role: HouseholdRole | null;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [nameError, setNameError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const editHousehold = useEditHousehold();
  const isOwner = role === "owner";

  const saveName = async () => {
    const result = householdNameSchema.safeParse({ name });
    if (!result.success) {
      setNameError(result.error.issues[0]?.message ?? "Household name is required");
      return;
    }

    setIsSaving(true);
    try {
      await toast.promise(
        editHousehold(profile._id as Id<"households">, result.data.name),
        {
          loading: "Saving household…",
          success: "Household updated",
          error: (err) => `Could not save: ${getErrorMessage(err)}`,
        },
      );
      setNameError(null);
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wider text-para">
            Shared pantry
          </p>
          {isEditing ? (
            <div className="mt-2 flex flex-col gap-1">
              <RequiredLabel htmlFor="household-name">
                Household name
              </RequiredLabel>
              <div className="flex gap-2">
                <Input
                  id="household-name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setNameError(null);
                  }}
                  aria-label="Household name"
                  aria-invalid={!!nameError}
                  aria-describedby={nameError ? "household-name-error" : undefined}
                />
                <Button size="icon" aria-label="Save household name" onClick={saveName} disabled={isSaving}>
                  <Icon icon={Tick02Icon} size={16} />
                </Button>
              </div>
              {nameError && (
                <p id="household-name-error" className="text-xs text-destructive">
                  {nameError}
                </p>
              )}
            </div>
          ) : (
            <h1 className="mt-1 truncate text-2xl font-semibold text-foreground">
              {profile.name}
            </h1>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-para">
            <span>{profile.memberCount} members</span>
            {role ? <RoleBadge role={role} /> : null}
          </div>
        </div>
        {isOwner && !isEditing ? (
          <Button
            variant="outline"
            size="icon"
            aria-label="Edit household name"
            onClick={() => setIsEditing(true)}
          >
            <Icon icon={PencilEdit01Icon} size={16} />
          </Button>
        ) : null}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-border bg-background/60 px-3 py-2">
        <div>
          <p className="text-xs text-para">Owner</p>
          <p className="text-sm font-medium text-foreground">
            {profile.ownerName ?? "Anonymous"}
          </p>
        </div>
        <div className="flex -space-x-2">
          {members.slice(0, 5).map((member) => (
            <AvatarInitials
              key={member._id}
              name={member.name}
              image={member.image}
              className="h-8 w-8 ring-2 ring-card"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
