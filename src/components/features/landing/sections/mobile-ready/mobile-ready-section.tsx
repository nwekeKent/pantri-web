import { FrameMarker, SectionLabel } from "../../components";

const mobileReadyItems = [
  "Installable PWA",
  "Mobile-first layout",
  "Cached read-only data",
  "Clear offline state",
];

export function MobileReadySection() {
  return (
    <section className="relative grid gap-10 border-b border-[#224a2d]/15 px-4 py-16 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8 lg:py-24">
      <FrameMarker className="-bottom-1.5 -left-1.5 hidden sm:block" />
      <FrameMarker className="-bottom-1.5 -right-1.5 hidden sm:block" />
      <div className="flex flex-col gap-5">
        <SectionLabel index="06">Mobile ready</SectionLabel>
        <h2 className="max-w-xl font-heading text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-5xl">
          Check your pantry from the aisle.
        </h2>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <p className="text-base leading-7 text-[#4d5e50]">
          Pantri is built as a mobile-friendly web app. Recently loaded data
          remains visible when the connection drops, and saving changes waits
          until you are back online.
        </p>
        <div className="grid gap-3 text-sm text-[#314136]">
          {mobileReadyItems.map((item) => (
            <div
              key={item}
              className="border border-[#224a2d]/15 bg-[#f7f4ea] px-4 py-3"
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
