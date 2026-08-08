import { Link, useRouter } from "@tanstack/react-router";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthLayout } from "@/components/features/auth/auth-layout";
import { EmailOtpForm } from "@/components/features/auth/email-otp-form";
import { api } from "@/convex/_generated/api";
import { getErrorMessage } from "@/lib/utils";

export function JoinPage({
  invite: inviteParam,
  code,
}: {
  invite?: string;
  code?: string;
}) {
  const router = useRouter();
  const rawInviteCode = inviteParam ?? code;
  const normalizedCode = rawInviteCode?.trim().toUpperCase() ?? "";
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const [isAccepting, setIsAccepting] = useState(false);
  const [acceptAfterAuthentication, setAcceptAfterAuthentication] =
    useState(false);
  const acceptanceInFlight = useRef(false);
  const invitePreview = useQuery(
    api.households.validateInvite,
    normalizedCode ? { code: normalizedCode } : "skip",
  );
  const acceptInvite = useMutation(api.households.acceptInvite);

  const isLoading = Boolean(normalizedCode) && invitePreview === undefined;

  const joinHousehold = async () => {
    if (acceptanceInFlight.current) return;
    acceptanceInFlight.current = true;
    setIsAccepting(true);
    try {
      await toast.promise(acceptInvite({ code: normalizedCode }), {
        loading: "Joining household…",
        success: "Joined household",
        error: (err) =>
          getErrorMessage(
            err,
            "We couldn't join this household. Please try again.",
          ),
      });
      await router.navigate({ to: "/app", replace: true });
    } catch (err) {
      setIsAccepting(false);
      acceptanceInFlight.current = false;
      throw err;
    }
  };

  const joinAfterAuthentication = useEffectEvent(() => {
    void joinHousehold().catch(() => undefined);
  });

  useEffect(() => {
    if (
      !acceptAfterAuthentication ||
      authLoading ||
      !isAuthenticated ||
      !invitePreview?.valid
    ) {
      return;
    }

    const timer = window.setTimeout(joinAfterAuthentication, 0);
    return () => window.clearTimeout(timer);
  }, [
    acceptAfterAuthentication,
    authLoading,
    invitePreview?.valid,
    isAuthenticated,
  ]);

  if (!normalizedCode) {
    return (
      <AuthLayout description="Join your household pantry with a secure invite link.">
        <JoinMessage
          title="Invite link is missing"
          description="Ask the household owner to send you a new invite link."
        >
          <Button asChild variant="outline" className="w-full">
            <Link to="/">Back to Pantri</Link>
          </Button>
        </JoinMessage>
      </AuthLayout>
    );
  }

  if (isLoading) {
    return (
      <AuthLayout description="Checking your household invite…">
        <div className="flex w-full flex-col gap-3">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mt-3 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-3/4" />
          <Skeleton className="mt-5 h-10 w-full rounded-lg" />
        </div>
      </AuthLayout>
    );
  }

  if (!invitePreview?.valid) {
    const description = getInvalidInviteCopy(invitePreview?.reason);
    return (
      <AuthLayout description="Join your household pantry with a secure invite link.">
        <JoinMessage title="Invite unavailable" description={description}>
          <Button asChild variant="secondary" className="w-full ">
            <Link to="/">Back to Pantri</Link>
          </Button>
        </JoinMessage>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout description="You have been invited to keep this household pantry in sync.">
      <section className="w-full text-left">
        <div className="flex flex-col gap-1 text-center">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
            Household invite
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-foreground">
            Join {invitePreview.householdName}
          </h1>
          <p className="text-sm leading-6 text-para">
            You have been invited as {invitePreview.role === "editor" ? "an" : "a"} {invitePreview.role}.
          </p>
        </div>

        <div className="mx-auto mt-6 max-w-xs border-y border-border py-3 text-center">
          <p className="text-xs text-para">Invite code</p>
          <p className="mt-1 font-mono text-sm font-medium text-foreground">
            {normalizedCode}
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-2">
          {authLoading || isAuthenticated ? (
            <Button
              className="w-full"
              disabled={isAccepting || authLoading}
              onClick={() => void joinHousehold().catch(() => undefined)}
            >
              {isAccepting
                ? "Joining household…"
                : authLoading
                  ? "Checking sign in…"
                  : "Join household"}
            </Button>
          ) : (
            <EmailOtpForm
              emailPlaceholder="you@example.com"
              submitLabel="Join household"
              onVerified={() => setAcceptAfterAuthentication(true)}
            />
          )}
          <Button asChild variant="secondary" className="w-full">
            <Link to="/">Cancel</Link>
          </Button>
        </div>
      </section>
    </AuthLayout>
  );
}

function JoinMessage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="w-full text-center">
      <h1 className="text-lg font-semibold text-foreground">{title}</h1>
      <p className="mt-1 text-sm text-para">{description}</p>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function getInvalidInviteCopy(reason: string | undefined) {
  switch (reason) {
    case "expired":
      return "This invite has expired. Ask the household owner to generate a new one.";
    case "used":
      return "This invite has already been used. Ask the household owner for a new invite.";
    default:
      return "This invite could not be found. Check the link or ask for a new invite.";
  }
}
