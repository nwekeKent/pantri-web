import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useConvexAuth } from "@convex-dev/auth/react";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/convex/_generated/api";
import { getErrorMessage } from "@/lib/utils";

type JoinSearch = {
  invite?: string;
  code?: string;
};

export const Route = createFileRoute("/join")({
  validateSearch: (search: Record<string, unknown>): JoinSearch => ({
    invite: typeof search.invite === "string" ? search.invite : undefined,
    code: typeof search.code === "string" ? search.code : undefined,
  }),
  component: JoinPage,
});

function JoinPage() {
  const router = useRouter();
  const { invite: inviteParam, code } = Route.useSearch();
  const rawInviteCode = inviteParam ?? code;
  const normalizedCode = rawInviteCode?.trim().toUpperCase() ?? "";
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const invitePreview = useQuery(
    api.households.validateInvite,
    normalizedCode ? { code: normalizedCode } : "skip",
  );
  const acceptInvite = useMutation(api.households.acceptInvite);

  const isLoading = Boolean(normalizedCode) && invitePreview === undefined;
  const signInHref = `/login?redirect=${encodeURIComponent(`/join?invite=${normalizedCode}`)}`;

  const handleAccept = async () => {
    if (!normalizedCode) return;

    await toast.promise(acceptInvite({ code: normalizedCode }), {
      loading: "Joining household…",
      success: "Joined household",
      error: (err) => `Could not join: ${getErrorMessage(err)}`,
    });
    await router.navigate({ to: "/app" });
  };

  if (!normalizedCode) {
    return (
      <JoinShell>
        <JoinMessage
          title="Invite link is missing"
          description="Ask the household owner to send you a new invite link."
        >
          <Button asChild variant="outline" className="w-full">
            <Link to="/app">Back to Pantri</Link>
          </Button>
        </JoinMessage>
      </JoinShell>
    );
  }

  if (isLoading) {
    return (
      <JoinShell>
        <div className="rounded-lg border border-border bg-card p-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mt-3 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-3/4" />
          <Skeleton className="mt-5 h-10 w-full rounded-lg" />
        </div>
      </JoinShell>
    );
  }

  if (!invitePreview?.valid) {
    const description = getInvalidInviteCopy(invitePreview?.reason);
    return (
      <JoinShell>
        <JoinMessage title="Invite unavailable" description={description}>
          <Button asChild variant="outline" className="w-full">
            <Link to="/app">Back to Pantri</Link>
          </Button>
        </JoinMessage>
      </JoinShell>
    );
  }

  return (
    <JoinShell>
      <section className="rounded-lg border border-border bg-card p-4 shadow-sm">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">
            Household invite
          </p>
          <h1 className="text-xl font-semibold text-foreground">
            Join {invitePreview.householdName}
          </h1>
          <p className="text-sm text-para">
            You have been invited as {invitePreview.role === "editor" ? "an" : "a"} {invitePreview.role}.
          </p>
        </div>

        <div className="mt-4 rounded-lg border border-border bg-background/60 p-3">
          <p className="text-xs text-para">Invite code</p>
          <p className="mt-1 font-mono text-sm font-medium text-foreground">
            {normalizedCode}
          </p>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          {authLoading ? (
            <Button disabled className="w-full">
              Checking sign in…
            </Button>
          ) : isAuthenticated ? (
            <Button className="w-full" onClick={handleAccept}>
              Join household
            </Button>
          ) : (
            <Button asChild className="w-full">
              <a href={signInHref}>Sign in to join</a>
            </Button>
          )}
          <Button asChild variant="outline" className="w-full">
            <Link to="/app">Cancel</Link>
          </Button>
        </div>
      </section>
    </JoinShell>
  );
}

function JoinShell({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-md">{children}</div>
    </main>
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
    <section className="rounded-lg border border-border bg-card p-4 text-center shadow-sm">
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
