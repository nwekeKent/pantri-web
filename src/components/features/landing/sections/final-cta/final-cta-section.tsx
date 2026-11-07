import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Reveal, SectionLabel } from "../../components";

export function FinalCtaSection() {
  return (
    <section className="px-4 py-16 text-center sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-7">
        <Reveal>
          <SectionLabel>Start with what you have</SectionLabel>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="text-balance font-heading text-5xl font-medium leading-[1] tracking-[-0.035em] sm:text-6xl">
            Make every shop easier than the last.
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="max-w-xl text-pretty text-base leading-relaxed text-para">
            Start with the pantry you have. Keep the household in sync from there.
          </p>
        </Reveal>
        <Reveal delay={0.24}>
          <Button asChild size="lg" className="landing-pressable">
            <Link to="/login">Open Pantri</Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
