import { Outlet, useLocation } from "@tanstack/react-router";
import { motion } from "motion/react";
import { AppHeader } from "@/components/layouts/app/app-header";
import { AppNav } from "@/components/layouts/app/app-nav";
import { SheetManager } from "@/components/layouts/sheet-manager";

export const AppLayout = () => {
  const { pathname } = useLocation();

  return (
    <div className="flex flex-col min-h-dvh">
      <AppHeader />
      <main className="flex-1 pt-20 px-4 md:px-[10%] pb-24 overflow-y-scroll">
        <motion.div
          key={pathname}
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
