import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import LogoDark from "@/assets/branding/pantri-logo.svg";

export function HeaderSection() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-xl">
      <div className="relative flex h-[72px] items-center justify-between px-4 sm:px-8 lg:px-10">
        <Link to="/" aria-label="Pantri home">
          <img src={LogoDark} alt="Pantri" className="h-8 w-auto" />
        </Link>
        <nav className="hidden items-center gap-7 text-sm font-medium text-para md:flex">
          <a href="#why" className="transition-colors hover:text-foreground">
            Why it works
          </a>
          <a href="#features" className="transition-colors hover:text-foreground">
            Features
          </a>
          <a href="#households" className="transition-colors hover:text-foreground">
            Households
          </a>
          <a href="#faq" className="transition-colors hover:text-foreground">
            FAQ
          </a>
        </nav>
        <Button asChild size="sm">
          <Link to="/login">Open Pantri</Link>
        </Button>
      </div>
    </header>
  );
}
