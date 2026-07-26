import { Outlet } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useConvexAuth } from "@convex-dev/auth/react";
import { useRouter } from "@tanstack/react-router";
import { motion } from "motion/react";
import { AppHeader } from "@/components/layouts/app/app-header";
import { AppNav } from "@/components/layouts/app/app-nav";
import { OfflineBanner } from "@/components/layouts/app/offline-banner";
import { SheetManager } from "@/components/layouts/sheet-manager";
import { GlobalSearchDialog } from "@/components/features/search";
import { AppErrorBoundary } from "./app-error-boundary";

export const AppLayout = () => {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    if (isLoading || isAuthenticated) return;

    void router.navigate({
      to: "/login",
      replace: true,
    });
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background px-4 text-center text-sm text-para">
        Checking sign in…
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-dvh">
      <AppHeader onOpenSearch={() => setSearchOpen(true)} />
      <GlobalSearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      <OfflineBanner />
      <main className="flex-1 pt-[calc(6rem+env(safe-area-inset-top))] px-4 md:px-[10%] pb-24">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="h-full"
        >
          <AppErrorBoundary>
            <Outlet />
          </AppErrorBoundary>
        </motion.div>
      </main>
      <AppNav />
      <SheetManager />
    </div>
  );
};
