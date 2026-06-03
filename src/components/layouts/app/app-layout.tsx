import { Outlet } from "@tanstack/react-router";
import { AppHeader } from "@/components/layouts/app/app-header";
import { AppNav } from "@/components/layouts/app/app-nav";

export const AppLayout = () => {
  return (
    <div className="flex flex-col h-screen px-[5%] lg:px-[10%]">
      <AppHeader />
      <main className="flex-1 pb-20">
        <Outlet />
      </main>
      <AppNav />
    </div>
  );
};
