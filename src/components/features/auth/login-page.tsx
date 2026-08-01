import { useRouter } from "@tanstack/react-router";
import { AuthLayout } from "@/components/features/auth/auth-layout";
import { EmailOtpForm } from "@/components/features/auth/email-otp-form";

export function LoginPage() {
  const router = useRouter();

  return (
    <AuthLayout>
      <section className="w-full">
        <h1 className="sr-only">Sign in to Pantri</h1>
        <EmailOtpForm
          onVerified={() =>
            router.navigate({ to: "/app", replace: true })
          }
        />
      </section>
    </AuthLayout>
  );
}
