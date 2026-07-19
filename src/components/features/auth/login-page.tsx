import { useState } from "react";
import type { FormEvent } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthLayout } from "@/components/features/auth/auth-layout";
import { getErrorMessage } from "@/lib/utils";

export function LoginPage() {
  const { signIn } = useAuthActions();
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail) return;

    const formData = new FormData();
    formData.set("email", trimmedEmail);
    formData.set("redirectTo", "/app");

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
    <AuthLayout>
      <section className="w-full max-w-md rounded-lg border border-border bg-card p-4 shadow-sm">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium uppercase tracking-wider text-primary">
            Welcome to Pantri
          </p>
          <h1 className="text-xl font-semibold text-foreground">
            Sign in with email
          </h1>
          <p className="text-sm text-para">
            We'll send you a secure link to open your household pantry.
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
      </section>
    </AuthLayout>
  );
}
