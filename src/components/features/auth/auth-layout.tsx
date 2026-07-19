import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/motion/theme-toggle";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-dvh items-center justify-center bg-background px-4 py-10 text-foreground">
      <div className="absolute right-4 top-4 md:right-6 md:top-6">
        <ThemeToggle
          variant="circle-blur"
          start="bottom-up"
          className="rounded-lg border border-border bg-background p-2.5 text-para hover:text-foreground"
          iconClassName="h-5 w-5"
        />
      </div>
      <div className="w-full max-w-md">{children}</div>
    </main>
  );
}
