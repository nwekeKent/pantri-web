import { useState } from "react";
import { toast } from "sonner";
import {
  MultiplicationSignIcon,
  PencilEdit01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { RequiredLabel } from "@/components/ui/required-label";
import type { Doc } from "@/convex/_generated/dataModel";
import { getErrorMessage } from "@/lib/utils";
import { profileSchema } from "@/lib/validations";
import { useUpdateProfile } from "../api";
import { AvatarInitials } from "./avatar-initials";

export function ProfileCard({ user }: { user: Doc<"users"> | null }) {
  const displayName = user?.name ?? "Anonymous";
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(displayName);
  const [nameError, setNameError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const updateProfile = useUpdateProfile();

  const handleSave = async () => {
    const result = profileSchema.safeParse({ displayName: name });
    if (!result.success) {
      setNameError(result.error.issues[0]?.message ?? "Display name is required");
      return;
    }

    setIsSaving(true);
    try {
      await toast.promise(updateProfile(result.data.displayName), {
        loading: "Saving profile…",
        success: "Profile updated",
        error: (err) => `Could not save: ${getErrorMessage(err)}`,
      });
      setNameError(null);
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center gap-3 rounded-lg bg-background/60 p-3">
        <AvatarInitials name={displayName} image={user?.image} className="h-12 w-12" />
        <div className="min-w-0 flex-1">
          {isEditing ? (
            <div className="flex flex-col gap-2">
              <RequiredLabel htmlFor="profile-display-name">Display name</RequiredLabel>
              <div className="flex items-center gap-2">
                <Input
                  id="profile-display-name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setNameError(null);
                  }}
                  aria-label="Display name"
                  aria-invalid={!!nameError}
                  aria-describedby={nameError ? "profile-display-name-error" : undefined}
                />
                <Button
                  variant="outline"
                  size="icon-lg"
                  aria-label="Cancel profile edit"
                  onClick={() => {
                    setName(displayName);
                    setNameError(null);
                    setIsEditing(false);
                  }}
                >
                  <Icon icon={MultiplicationSignIcon} size={16} />
                </Button>
                <Button
                  size="icon-lg"
                  aria-label="Save profile"
                  onClick={handleSave}
                  disabled={isSaving}
                >
                  <Icon icon={Tick02Icon} size={16} />
                </Button>
              </div>
              {nameError && (
                <p id="profile-display-name-error" className="text-xs text-destructive">
                  {nameError}
                </p>
              )}
            </div>
          ) : (
            <>
              <p className="truncate text-sm font-semibold text-foreground">
                {displayName}
              </p>
              <p className="mt-0.5 truncate text-xs text-para">
                {user?.email ?? "No email"}
              </p>
            </>
          )}
        </div>
        {!isEditing ? (
          <Button
            variant="outline"
            size="icon"
            aria-label="Edit profile name"
            onClick={() => {
              setName(displayName);
              setIsEditing(true);
            }}
          >
            <Icon icon={PencilEdit01Icon} size={16} />
          </Button>
        ) : null}
      </div>
    </section>
  );
}
