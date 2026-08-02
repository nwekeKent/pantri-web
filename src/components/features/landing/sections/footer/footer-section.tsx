import { Link } from "@tanstack/react-router";

export function FooterSection() {
  return (
    <footer className="border-t border-border px-4 py-8 sm:px-8 lg:px-10">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex max-w-xs flex-col gap-3">
          <Link to="/" className="font-heading text-2xl font-medium tracking-tight text-foreground">
            Pantri
          </Link>
          <p className="text-sm leading-relaxed text-para">
            Your pantry shouldn&apos;t live in one person&apos;s head.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-para">
          <a href="#why" className="hover:text-foreground">Why Pantri</a>
          <a href="#features" className="hover:text-foreground">Features</a>
          <a href="#faq" className="hover:text-foreground">FAQ</a>
          <Link to="/login" className="hover:text-foreground">Open Pantri</Link>
        </div>
      </div>
      <p className="mt-12 text-xs text-para">© 2026 Pantri · Built for shared kitchens</p>
    </footer>
  );
}
