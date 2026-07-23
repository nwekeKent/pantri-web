import { Button } from "@/components/ui/button";
import { BracketButton, FrameMarker, SectionLabel } from "../../components";
import { HeroMockup } from "./hero-mockup";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-[#224a2d]/15 px-4 py-20 sm:px-8 sm:py-28 lg:px-10 lg:py-32">
      <FrameMarker className="-bottom-1.5 -left-1.5 hidden sm:block" />
      <FrameMarker className="-bottom-1.5 -right-1.5 hidden sm:block" />
      <div className="grid items-center gap-12 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="flex max-w-3xl flex-col gap-9">
          <div className="flex flex-col gap-6 landing-page-reveal">
            <SectionLabel>Shared pantry for real households</SectionLabel>
            <h1 className="max-w-4xl font-heading text-[3.5rem] font-semibold leading-[0.88] tracking-[-0.065em] text-[#111911] sm:text-7xl lg:text-[7.25rem]">
              Your household pantry, finally in sync.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-[#4d5e50] sm:text-lg">
              Track what you have, catch what is running low, and turn recipes
              into shopping lists. Pantri keeps everyone in your household
              working from the same pantry.
            </p>
          </div>
          <div className="flex flex-col gap-3 landing-page-reveal landing-page-reveal-delay-2 sm:flex-row sm:items-center">
            <BracketButton to="/login" size="lg">
              Open Pantri
            </BracketButton>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-[#224a2d]/20 bg-transparent text-[#142016] hover:bg-[#224a2d]/5"
            >
              <a href="#why">How it works</a>
            </Button>
          </div>
        </div>
        <HeroMockup />
      </div>
    </section>
  );
}
