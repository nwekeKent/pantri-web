import { SectionLabel } from "../../components";

const whyItems = [
  "See what is already in stock",
  "Notice what is running low",
  "Avoid buying the same thing twice",
  "Keep pantry items connected to lists",
];

export function WhySection() {
  return (
    <section
      id="why"
      className="grid gap-10 border-b border-border px-4 py-16 sm:px-6 lg:grid-cols-[0.75fr_1.25fr] lg:px-8 lg:py-24"
    >
      <div className="flex flex-col gap-4">
        <SectionLabel>Why Pantri</SectionLabel>
        <p className="max-w-sm text-sm leading-relaxed text-para">
          A shared kitchen works better when everyone can see the same thing.
        </p>
      </div>
      <div className="flex flex-col gap-8">
        <h2 className="max-w-2xl text-balance font-heading text-4xl font-medium leading-[1.05] tracking-[-0.035em] sm:text-5xl">
          Your pantry shouldn&apos;t live in one person&apos;s head.
        </h2>
        <p className="max-w-2xl text-pretty text-base leading-relaxed text-para sm:text-lg">
          When one person knows what&apos;s left, everyone else has to guess. Pantri
          gives the household one current place to check, update, and shop from.
        </p>
        <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
          {whyItems.map((item) => (
            <div key={item} className="landing-hover-lift bg-card p-5">
              <span className="mb-8 block size-2 rounded-full bg-primary" aria-hidden="true" />
              <p className="font-heading text-xl font-medium leading-snug tracking-[-0.01em] text-card-foreground">
                {item}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
