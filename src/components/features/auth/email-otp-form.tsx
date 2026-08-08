import { useEffect, useRef, useState } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { OTPInput } from "@/components/motion/otp-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RequiredLabel } from "@/components/ui/required-label";
import { getErrorMessage } from "@/lib/utils";
import {
  emailAuthSchema,
  type EmailAuthFormValues,
} from "@/lib/validations";

type EmailOtpFormProps = {
  submitLabel?: string;
  emailPlaceholder?: string;
  onVerified: (email: string) => Promise<void> | void;
};

export function EmailOtpForm({
  submitLabel = "Continue",
  emailPlaceholder = "Enter your email",
  onVerified,
}: EmailOtpFormProps) {
  const { signIn } = useAuthActions();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [resendSeconds, setResendSeconds] = useState(0);
  const [isVerifying, setIsVerifying] = useState(false);
  const isVerifyingRef = useRef(false);
  const [verificationError, setVerificationError] = useState<string | null>(
    null,
  );
  const {
    register,
    handleSubmit,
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

  const sendCode = handleSubmit(async ({ email }) => {
    const formData = new FormData();
    formData.set("email", email);

    try {
      await signIn("resend-otp", formData);
      setSentTo(email);
      setCode("");
      setVerificationError(null);
      setResendSeconds(30);
    } catch (err) {
      toast.error(
        getErrorMessage(
          err,
          "We couldn't send a verification code. Please try again.",
        ),
      );
    }
  });

  const verifyCode = async (value = code) => {
    if (!sentTo || isVerifyingRef.current) return;
    const normalizedCode = value.replace(/\D/g, "").slice(0, 6);
    if (normalizedCode.length !== 6) {
      setVerificationError("Enter the 6-digit code from your email.");
      return;
    }

    isVerifyingRef.current = true;
    setIsVerifying(true);
    setVerificationError(null);

    const formData = new FormData();
    formData.set("email", sentTo);
    formData.set("code", normalizedCode);

    try {
      await signIn("resend-otp", formData);
      await onVerified(sentTo);
    } catch (err) {
      setVerificationError(
        getErrorMessage(
          err,
          "That code could not be verified. Request a new code and try again.",
        ),
      );
    } finally {
      isVerifyingRef.current = false;
      setIsVerifying(false);
    }
  };

  if (sentTo) {
    return (
      <div className="flex flex-col gap-3">
        <p className="mt-1 text-center text-sm leading-6 text-para">
          We sent a 6-digit code to
          <span className="text-primary"> {sentTo}.</span> Enter it here to
          continue.
        </p>

        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void verifyCode();
          }}
          className="flex flex-col items-center gap-4"
        >
          <OTPInput
            value={code}
            onChange={setCode}
            onComplete={(value) => void verifyCode(value)}
            status={verificationError ? "error" : "idle"}
            errorMessage={verificationError ?? undefined}
            autoFocus
            disabled={isVerifying}
            className="mt-4 w-full items-center"
          />
          <Button
            type="submit"
            className="mt-4 h-11 w-full"
            disabled={isVerifying}
          >
            {isVerifying ? "Verifying…" : submitLabel}
          </Button>

          <Button
            type="button"
            variant="ghost"
            className="w-full"
            disabled={isSubmitting || isVerifying || resendSeconds > 0}
            onClick={() => void sendCode()}
          >
            {resendSeconds > 0
              ? `Resend code in ${resendSeconds}s`
              : "Resend code"}
          </Button>
        </form>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={sendCode} className="flex flex-col gap-3 text-left">
      <div className="flex flex-col gap-1">
        <RequiredLabel htmlFor="auth-email" className="sr-only">
          Email
        </RequiredLabel>
        <Input
          id="auth-email"
          type="email"
          {...register("email")}
          placeholder={emailPlaceholder}
          autoComplete="email"
          required
          aria-required="true"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "auth-email-error" : undefined}
        />
        {errors.email && (
          <p id="auth-email-error" className="text-xs text-destructive">
            {errors.email.message}
          </p>
        )}
      </div>
      <Button type="submit" className="mt-1 h-11 w-full" disabled={isSubmitting}>
        {isSubmitting ? "Sending code…" : "Email me a code"}
      </Button>
    </form>
  );
}
