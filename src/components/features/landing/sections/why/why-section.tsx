import { FrameMarker, SectionLabel } from "../../components";

const whyItems = [
  "Know what is in stock",
  "Catch low items early",
  "Avoid duplicate purchases",
  "Keep lists connected to inventory",
];

export function WhySection() {
  return (
    <section
      id="why"
      className="relative grid gap-10 border-b border-[#224a2d]/15 px-4 py-16 sm:px-6 lg:grid-cols-[0.75fr_1.25fr] lg:px-8 lg:py-24"
    >
      <FrameMarker className="-bottom-1.5 -left-1.5 hidden sm:block" />
      <FrameMarker className="-bottom-1.5 -right-1.5 hidden sm:block" />
      <div className="flex flex-col gap-4">
        <SectionLabel index="01">Why Pantri</SectionLabel>
        <p className="max-w-sm text-sm leading-6 text-[#4d5e50]">
          Pantry knowledge usually lives in memory, notes, and scattered texts.
        </p>
      </div>
      <div className="flex flex-col gap-8">
        <h2 className="max-w-3xl font-heading text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">
          Stop shopping from memory.
        </h2>
        <p className="max-w-3xl text-base leading-7 text-[#4d5e50] sm:text-lg">
          Pantri gives everyone one shared place to check before they shop, so
          the basics are easier to maintain and duplicate purchases are easier
          to avoid.
        </p>
        <div className="grid gap-px overflow-hidden border border-[#224a2d]/15 bg-[#224a2d]/15 sm:grid-cols-2">
          {whyItems.map((item, index) => (
            <div key={item} className="landing-hover-lift bg-[#f7f4ea] p-5">
              <span className="mb-8 block text-[10px] font-semibold tracking-[0.2em] text-[#6b7b6f]">0{index + 1}</span>
              <p className="font-heading text-xl font-semibold tracking-tight">
                {item}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
