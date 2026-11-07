import { Link } from "@tanstack/react-router";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/motion/theme-toggle";
import LogoLight from "@/assets/branding/pantri-logo-light.svg";
import LogoDark from "@/assets/branding/pantri-logo.svg";

export function HeaderSection() {
  const { resolvedTheme } = useTheme();
  const logoSrc = resolvedTheme === "dark" ? LogoLight : LogoDark;

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/20 backdrop-blur-xl backdrop-saturate-150">
      <div className="relative flex h-[72px] items-center justify-between px-4 sm:px-8 lg:px-10">
        <Link to="/" aria-label="Pantri home">
          <img src={logoSrc} alt="Pantri" width={78} height={24} className="h-8 w-auto" />
        </Link>
        <nav className="hidden items-center gap-7 text-sm font-medium text-para md:flex">
          <a href="#why" className="landing-nav-link transition-colors hover:text-foreground">
            Why it works
          </a>
          <a href="#features" className="landing-nav-link transition-colors hover:text-foreground">
            Features
          </a>
          <a href="#households" className="landing-nav-link transition-colors hover:text-foreground">
            Households
          </a>
          <a href="#faq" className="landing-nav-link transition-colors hover:text-foreground">
            FAQ
          </a>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle
            variant="circle-blur"
            start="bottom-up"
            className="rounded-lg border border-border bg-background p-2.5 text-para hover:text-foreground"
            iconClassName="h-5 w-5"
          />
          <Button asChild size="default" className="landing-pressable">
            <Link to="/login">Open Pantri</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
