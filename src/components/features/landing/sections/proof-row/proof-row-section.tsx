const proofItems = [
  {
    value: "One shared view",
    label: "Inventory, lists, and recipes stay connected.",
  },
  {
    value: "No more buying what you already have",
    label: "Check what is already at home before you shop.",
  },
  {
    value: "Built for shared kitchens",
    label: "Invite partners, roommates, or family.",
  },
];

import { Reveal } from "../../components";

export function ProofRowSection() {
  return (
    <section className="grid border-b border-border sm:grid-cols-3">
      {proofItems.map((item, index) => (
        <Reveal
          key={item.value}
          delay={index * 0.07}
          className="border-b border-border last:border-b-0 sm:border-r sm:last:border-r-0"
        >
          <article className="flex min-h-36 flex-col justify-between gap-6 px-4 py-6 sm:px-6 lg:px-8">
            <p className="font-heading text-2xl font-medium leading-tight tracking-[-0.01em] text-foreground">
              {item.value}
            </p>
            <p className="max-w-52 text-sm leading-relaxed text-para">
              {item.label}
            </p>
          </article>
        </Reveal>
      ))}
    </section>
  );
}
