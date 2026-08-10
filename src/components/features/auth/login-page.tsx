import { useRouter } from "@tanstack/react-router";
import { useEffect, useEffectEvent, useState } from "react";
import { useConvexAuth } from "convex/react";
import { AuthLayout } from "@/components/features/auth/auth-layout";
import { EmailOtpForm } from "@/components/features/auth/email-otp-form";

export function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const [navigateAfterAuthentication, setNavigateAfterAuthentication] =
    useState(false);

  const navigateToApp = useEffectEvent(() => {
    void router.navigate({ to: "/app", replace: true });
  });

  useEffect(() => {
    if (!navigateAfterAuthentication || authLoading || !isAuthenticated) {
      return;
    }

    const timer = window.setTimeout(navigateToApp, 0);
    return () => window.clearTimeout(timer);
  }, [authLoading, isAuthenticated, navigateAfterAuthentication]);

  return (
    <AuthLayout>
      <section className="w-full">
        <h1 className="sr-only">Sign in to Pantri</h1>
        <EmailOtpForm
          onVerified={() => setNavigateAfterAuthentication(true)}
        />
      </section>
    </AuthLayout>
  );
}
