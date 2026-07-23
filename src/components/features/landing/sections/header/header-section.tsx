import { Link } from "@tanstack/react-router";
import { BracketButton, FrameMarker } from "../../components";

export function HeaderSection() {
  return (
    <header className="sticky top-0 z-20 border-b border-[#224a2d]/15 bg-[#eef1ea]/90 backdrop-blur-xl">
      <div className="relative flex h-[72px] items-center justify-between px-4 sm:px-8 lg:px-10">
        <FrameMarker className="-bottom-1.5 -left-1.5 hidden sm:block" />
        <FrameMarker className="-bottom-1.5 -right-1.5 hidden sm:block" />
        <Link to="/" className="flex items-center gap-2 font-heading text-xl font-semibold tracking-tight">
          <span className="grid size-7 place-items-center rounded-full bg-[#1d9e75] text-sm text-white">P</span>
          Pantri
        </Link>
        <nav className="hidden items-center gap-7 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#4d5e50] md:flex">
          <a href="#why" className="transition-colors hover:text-[#142016]">
            Why
          </a>
          <a href="#features" className="transition-colors hover:text-[#142016]">
            Features
          </a>
          <a href="#households" className="transition-colors hover:text-[#142016]">
            Households
          </a>
          <a href="#faq" className="transition-colors hover:text-[#142016]">
            FAQ
          </a>
        </nav>
        <BracketButton to="/login">Web App</BracketButton>
      </div>
    </header>
  );
}
