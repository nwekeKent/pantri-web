import { Outlet } from "@tanstack/react-router";
import { useEffect } from "react";
import { useConvexAuth } from "@convex-dev/auth/react";
import { useLocation, useRouter } from "@tanstack/react-router";
import { motion } from "motion/react";
import { AppHeader } from "@/components/layouts/app/app-header";
import { AppNav } from "@/components/layouts/app/app-nav";
import { OfflineBanner } from "@/components/layouts/app/offline-banner";
import { SheetManager } from "@/components/layouts/sheet-manager";

export const AppLayout = () => {
  const router = useRouter();
  const location = useLocation();
  const { isAuthenticated, isLoading } = useConvexAuth();

  useEffect(() => {
    if (isLoading || isAuthenticated) return;

    const redirect = location.pathname.startsWith("/app")
      ? location.href
      : "/app";

    void router.navigate({
      to: "/login",
      search: { redirect },
      replace: true,
    });
  }, [isAuthenticated, isLoading, location.href, location.pathname, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background px-4 text-center text-sm text-para">
        Checking sign in…
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-dvh">
      <AppHeader />
      <OfflineBanner />
      <main className="flex-1 pt-[calc(6rem+env(safe-area-inset-top))] px-4 md:px-[10%] pb-24">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="h-full"
        >
          <Outlet />
        </motion.div>
      </main>
      <AppNav />
      <SheetManager />
    </div>
  );
};
