import { useState } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { Logout01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { getErrorMessage } from "@/lib/utils";
import { clearOfflineCache } from "@/lib/offline-cache";

export function AccountActionsCard() {
  const router = useRouter();
  const { signOut } = useAuthActions();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await toast.promise(signOut(), {
        loading: "Signing out…",
        success: "Signed out",
        error: (err) => `Could not sign out: ${getErrorMessage(err)}`,
      });
      clearOfflineCache();
      await router.navigate({ to: "/login", replace: true });
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
      <h2 className="text-base font-semibold text-foreground">Account</h2>
      <p className="mt-1 text-sm text-para">
        Sign out of this device when you're done.
      </p>
      <Button
        variant="destructive"
        className="mt-4 w-full"
        disabled={isSigningOut}
        onClick={handleSignOut}
      >
        <Icon icon={Logout01Icon} size={16} data-icon="inline-start" />
        {isSigningOut ? "Signing out…" : "Sign out"}
      </Button>
    </section>
  );
}
