import { useEffect, useState } from "react";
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
  const [resendSeconds, setResendSeconds] = useState(0);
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

  const submit = handleSubmit(async (data) => {
    const formData = new FormData();
    formData.set("email", data.email);
    formData.set("redirectTo", "/app");

    try {
      await signIn("resend", formData);
      setSentTo(data.email);
      setResendSeconds(30);
    } catch (err) {
      toast.error(`Could not send magic link: ${getErrorMessage(err)}`);
    }
  });

  return (
    <AuthLayout>
      <section className="w-full">
        <h1 className="sr-only">Sign in to Pantri</h1>
        {sentTo ? (
          <div className="flex flex-col gap-6 text-left">
            <div className="border-l-2 border-primary pl-4">
              <p className="text-sm font-semibold text-foreground">
                Check your email
              </p>
              <p className="mt-1 text-sm leading-6 text-para">
                We sent a sign-in link to {sentTo}. Open it on this device to
                continue.
              </p>
            </div>
            <div className="flex flex-col gap-2">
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
          <form noValidate onSubmit={submit} className="flex flex-col gap-3 text-left">
            <div className="flex flex-col gap-1">
              <RequiredLabel htmlFor="login-email" className="sr-only">Email</RequiredLabel>
              <Input
                id="login-email"
                type="email"
                {...register("email")}
                placeholder="Enter your email"
                autoComplete="email"
                required
                aria-required="true"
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
            <Button type="submit" className="mt-1 h-11 w-full" disabled={isSubmitting}>
              {isSubmitting ? "Sending…" : "Send magic link"}
            </Button>
          </form>
        )}
      </section>
    </AuthLayout>
  );
}
