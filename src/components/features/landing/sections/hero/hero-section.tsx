import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { SectionLabel } from "../../components";
import { HeroMockup } from "./hero-mockup";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border px-4 py-20 sm:px-8 sm:py-28 lg:px-10 lg:py-32">
      <div className="flex flex-col items-center gap-14 text-center">
        <div className="flex max-w-4xl flex-col items-center gap-7 landing-page-reveal">
          <SectionLabel>For the people who share a kitchen</SectionLabel>
          <h1 className="max-w-5xl text-balance font-heading text-5xl font-medium leading-[1] tracking-[-0.04em] text-foreground sm:text-[5rem] lg:text-[6rem]">
            Know what&apos;s in the kitchen before you shop.
          </h1>
          <p className="max-w-xl text-pretty text-base leading-relaxed text-para sm:text-lg">
            Pantri connects your pantry, shopping lists, and recipes so everyone
            can see what&apos;s running low, what&apos;s already on the list, and what
            dinner needs.
          </p>
          <div className="flex flex-col gap-3 landing-page-reveal landing-page-reveal-delay-2 sm:flex-row sm:items-center">
            <Button asChild size="lg">
              <Link to="/login">Start using Pantri</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <a href="#why">See how it works</a>
            </Button>
          </div>
        </div>
        <HeroMockup />
      </div>
    </section>
  );
}
