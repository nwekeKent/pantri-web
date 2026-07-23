import { FrameMarker } from "../../components";

const proofItems = [
  {
    value: "Real-time",
    label: "Household updates sync across devices.",
  },
  {
    value: "Shared",
    label: "Invite the people who use the pantry.",
  },
  {
    value: "Restock-ready",
    label: "Low items can move into shopping lists.",
  },
  {
    value: "Recipe-aware",
    label: "Send recipe ingredients to a list.",
  },
];

export function ProofRowSection() {
  return (
    <section className="relative grid border-b border-[#224a2d]/15 sm:grid-cols-2 lg:grid-cols-4">
      <FrameMarker className="-bottom-1.5 -left-1.5 hidden sm:block" />
      <FrameMarker className="-bottom-1.5 -right-1.5 hidden sm:block" />
      {proofItems.map((item) => (
        <article
          key={item.value}
          className="flex min-h-36 flex-col justify-between gap-6 border-b border-[#224a2d]/15 px-4 py-6 last:border-b-0 sm:border-r sm:px-6 sm:last:border-r-0 lg:border-b-0 lg:px-8"
        >
          <p className="font-heading text-2xl font-semibold tracking-tight text-[#142016]">
            {item.value}
          </p>
          <p className="max-w-52 text-sm leading-6 text-[#4d5e50]">
            {item.label}
          </p>
        </article>
      ))}
    </section>
  );
}
