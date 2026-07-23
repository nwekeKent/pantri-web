import { Link } from "@tanstack/react-router";

export function FooterSection() {
  return (
    <footer className="border-t border-[#224a2d]/15 px-4 py-8 sm:px-8 lg:px-10">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex max-w-xs flex-col gap-3">
          <Link to="/" className="font-heading text-2xl font-semibold tracking-tight">
            Pantri
          </Link>
          <p className="text-sm leading-6 text-[#4d5e50]">
            A shared pantry for the people who share the kitchen.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#4d5e50]">
          <a href="#why" className="hover:text-[#142016]">Why Pantri</a>
          <a href="#features" className="hover:text-[#142016]">Features</a>
          <a href="#faq" className="hover:text-[#142016]">FAQ</a>
          <Link to="/login" className="hover:text-[#142016]">Web App</Link>
        </div>
      </div>
      <p className="mt-12 text-[10px] uppercase tracking-[0.18em] text-[#6b7b6f]">© 2026 Pantri · Built for shared kitchens</p>
    </footer>
  );
}
