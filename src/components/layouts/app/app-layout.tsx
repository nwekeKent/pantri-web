import { Outlet } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useConvexAuth } from "convex/react";
import { useRouter } from "@tanstack/react-router";
import { motion } from "motion/react";
import { AppHeader } from "@/components/layouts/app/app-header";
import { AppNav } from "@/components/layouts/app/app-nav";
import { OfflineBanner } from "@/components/layouts/app/offline-banner";
import { SheetManager } from "@/components/layouts/sheet-manager";
import { GlobalSearchDialog } from "@/components/features/search";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { clearOfflineCache } from "@/lib/offline-cache";
import { OfflineQueueSync } from "@/components/providers/offline-queue-sync";
import { AppErrorBoundary } from "./app-error-boundary";

export const AppLayout = () => {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { isOnline } = useOnlineStatus();
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    if (isLoading || isAuthenticated || !isOnline) return;

    clearOfflineCache();
    void router.navigate({
      to: "/login",
      replace: true,
    });
  }, [isAuthenticated, isLoading, isOnline, router]);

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

  return (
    <div className="flex min-h-[var(--app-viewport-height)] flex-col">
      <AppHeader onOpenSearch={() => setSearchOpen(true)} />
      <GlobalSearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      <OfflineBanner />
      <main className="flex-1 px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-[calc(6rem+env(safe-area-inset-top))] md:px-[10%]">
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
      <OfflineQueueSync />
    </div>
  );
};
