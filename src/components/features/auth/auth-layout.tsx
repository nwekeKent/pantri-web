import type { ReactNode } from "react";
import { useTheme } from "next-themes";
import { ThemeToggle } from "@/components/motion/theme-toggle";
import LogoLight from "@/assets/branding/pantri-logo-light.svg";
import LogoDark from "@/assets/branding/pantri-logo.svg";

export function AuthLayout({
  children,
  description = "The shared pantry for everyone who shares the kitchen.",
}: {
  children: ReactNode;
  description?: string;
}) {
  const { resolvedTheme } = useTheme();
  const logoSrc = resolvedTheme === "dark" ? LogoLight : LogoDark;

  return (
    <main className="relative flex min-h-[var(--app-viewport-height)] items-center justify-center bg-background px-5 pb-[calc(3rem+env(safe-area-inset-bottom))] pt-[calc(3rem+env(safe-area-inset-top))] text-foreground sm:px-6">
      <div className="absolute right-4 top-4 md:right-6 md:top-6">
        <ThemeToggle
          variant="circle-blur"
          start="bottom-up"
          className="rounded-lg border border-border bg-background p-2.5 text-para hover:text-foreground"
          iconClassName="h-5 w-5"
        />
      </div>
      <div className="flex w-full max-w-sm flex-col items-center gap-8 text-center">
        <div className="flex flex-col items-center gap-5">
          <img src={logoSrc} alt="Pantri" className="h-11 w-auto" />
          <p className="max-w-xs text-sm leading-6 text-para">{description}</p>
        </div>
        <div className="w-full">{children}</div>
      </div>
    </main>
  );
}
