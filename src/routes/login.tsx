import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useAuthActions, useConvexAuth } from "@convex-dev/auth/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getErrorMessage } from "@/lib/utils";

type LoginSearch = {
  redirect?: string;
};

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>): LoginSearch => ({
    redirect: typeof search.redirect === "string" ? search.redirect : undefined,
  }),
  component: LoginPage,
});

function LoginPage() {
  const router = useRouter();
  const { redirect } = Route.useSearch();
  const { signIn } = useAuthActions();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const redirectTo = getSafeRedirect(redirect);

  useEffect(() => {
    if (isLoading || !isAuthenticated) return;
    void router.navigate({ href: redirectTo, replace: true });
  }, [isAuthenticated, isLoading, redirectTo, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail) return;

    const formData = new FormData();
    formData.set("email", trimmedEmail);
    formData.set("redirectTo", redirectTo);

    setIsSubmitting(true);
    try {
      await signIn("resend", formData);
      setSentTo(trimmedEmail);
    } catch (err) {
      toast.error(`Could not send magic link: ${getErrorMessage(err)}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10 text-foreground">
      <section className="w-full max-w-md rounded-lg border border-border bg-card p-4 shadow-sm">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">
            Welcome to Pantri
          </p>
          <h1 className="text-xl font-semibold text-foreground">
            Sign in with email
          </h1>
          <p className="text-sm text-para">
            We’ll send you a secure link to open your household pantry.
          </p>
        </div>

        {sentTo ? (
          <div className="mt-5 rounded-lg border border-primary/20 bg-primary/10 p-3">
            <p className="text-sm font-medium text-foreground">Check your email</p>
            <p className="mt-1 text-sm text-para">
              We sent a sign-in link to {sentTo}. Open it on this device to continue.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-para">Email</label>
              <Input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
            <Button type="submit" disabled={!email.trim() || isSubmitting}>
              {isSubmitting ? "Sending…" : "Send magic link"}
            </Button>
          </form>
        )}

        <Button asChild variant="outline" className="mt-3 w-full">
          <Link to="/join" search={{}}>Have an invite code?</Link>
        </Button>
      </section>
    </main>
  );
}

function getSafeRedirect(redirect: string | undefined) {
  if (!redirect || !redirect.startsWith("/") || redirect.startsWith("//")) {
    return "/app";
  }

  if (redirect === "/login" || redirect.startsWith("/login?")) {
    return "/app";
  }

  return redirect;
}
