import { Outlet } from "@tanstack/react-router";
import { motion } from "motion/react";
import { AppHeader } from "@/components/layouts/app/app-header";
import { AppNav } from "@/components/layouts/app/app-nav";
import { OfflineBanner } from "@/components/layouts/app/offline-banner";
import { SheetManager } from "@/components/layouts/sheet-manager";

export const AppLayout = () => {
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
