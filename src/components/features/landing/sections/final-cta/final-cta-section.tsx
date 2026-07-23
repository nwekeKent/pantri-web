import { BracketButton, SectionLabel } from "../../components";

export function FinalCtaSection() {
  return (
    <section className="relative px-4 py-16 text-center sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-7">
        <SectionLabel>Start with your kitchen</SectionLabel>
        <h2 className="font-heading text-5xl font-semibold leading-[0.92] tracking-[-0.05em] sm:text-7xl">
          Make your pantry easier to share, shop, and maintain.
        </h2>
        <p className="max-w-xl text-base leading-7 text-[#4d5e50]">
          Start with what is already in your kitchen. Pantri helps your
          household keep the rest organized.
        </p>
        <BracketButton to="/login" size="lg">
          Open Pantri
        </BracketButton>
      </div>
    </section>
  );
}
