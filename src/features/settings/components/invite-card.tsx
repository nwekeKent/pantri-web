import { useState } from "react";
import { toast } from "sonner";
import { Copy01Icon, Tick02Icon, Link01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { RequiredLabel } from "@/components/ui/required-label";
import { SelectInput } from "@/components/ui/select-input";
import { getErrorMessage } from "@/lib/utils";
import {
  ActionSwapBlurButton,
  type ActionSwapItem,
} from "@/components/motion/action-swap-blur";
import type { Id } from "@/convex/_generated/dataModel";
import { useGenerateInvite } from "../api";
import type { GeneratedInvite } from "../types";

export function InviteCard({ householdId }: { householdId: string }) {
  const [role, setRole] = useState<"editor" | "viewer">("editor");
  const [expiryDays, setExpiryDays] = useState("7");
  const [invite, setInvite] = useState<GeneratedInvite | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const generateInvite = useGenerateInvite();
  const inviteUrl = invite
    ? `${window.location.origin}/join?invite=${invite.code}`
    : null;

  const handleGenerate = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    try {
      const invitePromise = generateInvite({
        householdId: householdId as Id<"households">,
        role,
        expiryDays: Number(expiryDays),
      });
      await toast.promise(invitePromise, {
        loading: "Creating invite…",
        success: "Invite created",
        error: (err) => `Could not create invite: ${getErrorMessage(err)}`,
      });
      const result = await invitePromise;
      setInvite(result);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!inviteUrl) return;
    await navigator.clipboard.writeText(inviteUrl);
  };

  const copyItems: ActionSwapItem[] = [
    {
      id: "copy",
      label: "Copy link",
      icon: <Icon icon={Copy01Icon} size={14} />,
      ariaLabel: "Copy invite link",
    },
    {
      id: "copied",
      label: "Copied!",
      icon: <Icon icon={Tick02Icon} size={14} />,
      ariaLabel: "Invite link copied",
    },
  ];

  return (
    <section className="rounded-lg border border-primary/20 bg-card p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary">
          <Icon icon={Link01Icon} size={16} />
        </div>
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Invite people
          </h2>
          <p className="text-sm text-para">
            Choose what they can do before sharing the link.
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <RequiredLabel htmlFor="invite-role">Invite role</RequiredLabel>
          <SelectInput
            id="invite-role"
            value={role}
            onValueChange={(value) => setRole(value as "editor" | "viewer")}
            options={[
              { value: "editor", label: "Editor" },
              { value: "viewer", label: "Viewer" },
            ]}
          />
        </div>
        <div className="flex flex-col gap-1">
          <RequiredLabel htmlFor="invite-expiry">Expires</RequiredLabel>
          <SelectInput
            id="invite-expiry"
            value={expiryDays}
            onValueChange={setExpiryDays}
            options={[
              { value: "1", label: "1 day" },
              { value: "7", label: "7 days" },
              { value: "30", label: "30 days" },
            ]}
          />
        </div>
      </div>

      <Button className="mt-4 w-full" onClick={handleGenerate} disabled={isGenerating}>
        {isGenerating ? "Creating invite…" : "Generate invite"}
      </Button>

      {inviteUrl ? (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-border bg-background/60 p-2">
          <p className="min-w-0 flex-1 truncate text-xs text-para">
            {inviteUrl}
          </p>
          <ActionSwapBlurButton
            items={copyItems}
            variant="outline"
            size="sm"
            className="shrink-0 rounded-lg"
            onClick={handleCopy}
          />
        </div>
      ) : null}
    </section>
  );
}
