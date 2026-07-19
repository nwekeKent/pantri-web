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
import type { Doc } from "@/convex/_generated/dataModel";
import { getErrorMessage } from "@/lib/utils";
import { useUpdateProfile } from "../api";
import { AvatarInitials } from "./avatar-initials";

export function ProfileCard({ user }: { user: Doc<"users"> | null }) {
  const displayName = user?.name ?? "Anonymous";
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(displayName);
  const updateProfile = useUpdateProfile();

  const handleSave = async () => {
    await toast.promise(updateProfile(name), {
      loading: "Saving profile…",
      success: "Profile updated",
      error: (err) => `Could not save: ${getErrorMessage(err)}`,
    });
    setIsEditing(false);
  };

  return (
    <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center gap-3 rounded-lg bg-background/60 p-3">
        <AvatarInitials name={displayName} image={user?.image} className="h-12 w-12" />
        <div className="min-w-0 flex-1">
          {isEditing ? (
            <div className="flex flex-col gap-2">
              <label className="text-xs text-para">Display name</label>
              <div className="flex items-center gap-2">
                <Input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  aria-label="Display name"
                />
                <Button
                  variant="outline"
                  size="icon-lg"
                  aria-label="Cancel profile edit"
                  onClick={() => {
                    setName(displayName);
                    setIsEditing(false);
                  }}
                >
                  <Icon icon={MultiplicationSignIcon} size={16} />
                </Button>
                <Button
                  size="icon-lg"
                  aria-label="Save profile"
                  onClick={handleSave}
                >
                  <Icon icon={Tick02Icon} size={16} />
                </Button>
              </div>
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
