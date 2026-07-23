import { cn } from "@/lib/utils";
import { FrameMarker, SectionLabel } from "../../components";
import { featureSections } from "./feature-data";
import { FeatureMockup } from "./feature-mockups";

export function FeaturesSection() {
  return (
    <div id="features">
      {featureSections.map((feature, index) => (
        <section
          key={feature.id}
          id={feature.id}
          className="relative grid gap-10 border-b border-[#224a2d]/15 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24"
        >
          <FrameMarker className="-bottom-1.5 -left-1.5 hidden sm:block" />
          <FrameMarker className="-bottom-1.5 -right-1.5 hidden sm:block" />
          <div
            className={cn(
              "flex flex-col justify-center gap-7",
              index % 2 === 1 && "lg:order-2",
            )}
          >
            <SectionLabel index={String(index + 2).padStart(2, "0")}>{feature.eyebrow}</SectionLabel>
            <div className="flex flex-col gap-5">
              <h2 className="max-w-xl font-heading text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-5xl">
                {feature.title}
              </h2>
              <p className="max-w-xl text-base leading-7 text-[#4d5e50]">
                {feature.copy}
              </p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {feature.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-center gap-3 text-sm text-[#314136]"
                >
                  <span className="size-1.5 rounded-full bg-[#1d9e75]" />
                  {bullet}
                </li>
              ))}
            </ul>
          </div>
          <FeatureMockup type={feature.visual} />
        </section>
      ))}
    </div>
  );
}
