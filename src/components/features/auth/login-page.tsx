import { useState } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RequiredLabel } from "@/components/ui/required-label";
import { AuthLayout } from "@/components/features/auth/auth-layout";
import { getErrorMessage } from "@/lib/utils";
import {
  emailAuthSchema,
  type EmailAuthFormValues,
} from "@/lib/validations";

export function LoginPage() {
  const { signIn } = useAuthActions();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EmailAuthFormValues>({
    resolver: zodResolver(emailAuthSchema),
    defaultValues: { email: "" },
  });

  const submit = handleSubmit(async (data) => {
    const formData = new FormData();
    formData.set("email", data.email);
    formData.set("redirectTo", "/app");

    try {
      await signIn("resend", formData);
      setSentTo(data.email);
    } catch (err) {
      toast.error(`Could not send magic link: ${getErrorMessage(err)}`);
    }
  });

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
          <form noValidate onSubmit={submit} className="mt-5 flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <RequiredLabel htmlFor="login-email">
                Email
              </RequiredLabel>
              <Input
                id="login-email"
                type="email"
                {...register("email")}
                placeholder="you@example.com"
                autoComplete="email"
                aria-invalid={!!errors.email}
                aria-describedby={
                  errors.email ? "login-email-error" : undefined
                }
              />
              {errors.email && (
                <p id="login-email-error" className="text-xs text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Sending…" : "Send magic link"}
            </Button>
          </form>
        )}
      </section>
    </AuthLayout>
  );
}
