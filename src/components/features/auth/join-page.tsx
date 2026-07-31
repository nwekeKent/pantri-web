import { Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useAuthActions, useConvexAuth } from "@convex-dev/auth/react";
import { useMutation, useQuery } from "convex/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RequiredLabel } from "@/components/ui/required-label";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthLayout } from "@/components/features/auth/auth-layout";
import { api } from "@/convex/_generated/api";
import { getErrorMessage } from "@/lib/utils";
import {
  emailAuthSchema,
  type EmailAuthFormValues,
} from "@/lib/validations";

export function JoinPage({
  invite: inviteParam,
  code,
}: {
  invite?: string;
  code?: string;
}) {
  const router = useRouter();
  const { signIn } = useAuthActions();
  const rawInviteCode = inviteParam ?? code;
  const normalizedCode = rawInviteCode?.trim().toUpperCase() ?? "";
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [isAccepting, setIsAccepting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EmailAuthFormValues>({
    resolver: zodResolver(emailAuthSchema),
    defaultValues: { email: "" },
  });

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setInterval(
      () => setResendSeconds((seconds) => Math.max(0, seconds - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [resendSeconds]);
  const invitePreview = useQuery(
    api.households.validateInvite,
    normalizedCode ? { code: normalizedCode } : "skip",
  );
  const acceptInvite = useMutation(api.households.acceptInvite);

  const isLoading = Boolean(normalizedCode) && invitePreview === undefined;
  const invitePath = `/join?invite=${normalizedCode}`;

  useEffect(() => {
    if (
      authLoading ||
      !isAuthenticated ||
      !invitePreview?.valid ||
      isAccepting
    ) {
      return;
    }

    const joinHousehold = async () => {
      setIsAccepting(true);
      try {
        await toast.promise(acceptInvite({ code: normalizedCode }), {
        loading: "Joining household…",
        success: "Joined household",
        error: (err) => `Could not join: ${getErrorMessage(err)}`,
        });
        await router.navigate({ to: "/app", replace: true });
      } catch {
        setIsAccepting(false);
      }
    };

    void joinHousehold();
  }, [
    acceptInvite,
    authLoading,
    invitePreview?.valid,
    isAccepting,
    isAuthenticated,
    normalizedCode,
    router,
  ]);

  const submit = handleSubmit(async (data) => {
    const formData = new FormData();
    formData.set("email", data.email);
    formData.set("redirectTo", invitePath);

    try {
      await signIn("resend", formData);
      setSentTo(data.email);
      setResendSeconds(30);
    } catch (err) {
      toast.error(`Could not send magic link: ${getErrorMessage(err)}`);
    }
  });

  if (!normalizedCode) {
    return (
      <AuthLayout description="Join your household pantry with a secure invite link.">
        <JoinMessage
          title="Invite link is missing"
          description="Ask the household owner to send you a new invite link."
        >
          <Button asChild variant="outline" className="w-full">
            <Link to="/app">Back to Pantri</Link>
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
            <Link to="/app">Back to Pantri</Link>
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
            <Button disabled className="w-full">
              {isAccepting ? "Joining household…" : "Checking sign in…"}
            </Button>
          ) : sentTo ? (
            <div className="flex flex-col gap-6 border-l-2 border-primary pl-4">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Check your email
                </p>
                <p className="mt-1 text-sm leading-6 text-para">
                  We sent a sign-in link to {sentTo}. Open it to join this
                  household.
                </p>
              </div>
              <div className="-ml-4 flex flex-col gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    reset({ email: sentTo });
                    setSentTo(null);
                    setResendSeconds(0);
                  }}
                >
                  Use a different email
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  disabled={isSubmitting || resendSeconds > 0}
                  onClick={() => void submit()}
                >
                  {resendSeconds > 0 ? `Resend in ${resendSeconds}s` : "Resend link"}
                </Button>
              </div>
            </div>
          ) : (
            <form noValidate onSubmit={submit} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <RequiredLabel htmlFor="join-email" className="sr-only">Email</RequiredLabel>
                <Input
                  id="join-email"
                  type="email"
                  {...register("email")}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  aria-required="true"
                  aria-invalid={!!errors.email}
                  aria-describedby={
                    errors.email ? "join-email-error" : undefined
                  }
                />
                {errors.email && (
                  <p id="join-email-error" className="text-xs text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </div>
              <Button type="submit" className="h-11 w-full" disabled={isSubmitting}>
                {isSubmitting ? "Sending…" : "Join household"}
              </Button>
            </form>
          )}
          <Button asChild variant="secondary" className="w-full">
            <Link to="/app">Cancel</Link>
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
