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

export function ProofRowSection() {
  return (
    <section className="grid border-b border-border sm:grid-cols-3">
      {proofItems.map((item) => (
        <article
          key={item.value}
          className="flex min-h-36 flex-col justify-between gap-6 border-b border-border px-4 py-6 last:border-b-0 sm:border-r sm:px-6 sm:last:border-r-0 lg:px-8"
        >
          <p className="font-heading text-2xl font-medium leading-tight tracking-[-0.01em] text-foreground">
            {item.value}
          </p>
          <p className="max-w-52 text-sm leading-relaxed text-para">
            {item.label}
          </p>
        </article>
      ))}
    </section>
  );
}
