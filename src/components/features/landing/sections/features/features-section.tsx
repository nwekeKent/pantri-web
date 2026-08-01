import { cn } from "@/lib/utils";
import { SectionLabel } from "../../components";
import { featureSections } from "./feature-data";
import { FeatureMockup } from "./feature-mockups";

export function FeaturesSection() {
  return (
    <div id="features">
      {featureSections.map((feature, index) => (
        <section
          key={feature.id}
          id={feature.id}
          className="grid gap-10 border-b border-border px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24"
        >
          <div
            className={cn(
              "flex flex-col justify-center gap-7",
              index % 2 === 1 && "lg:order-2",
            )}
          >
            <SectionLabel>{feature.eyebrow}</SectionLabel>
            <div className="flex flex-col gap-5">
              <h2 className="max-w-xl text-balance font-heading text-4xl font-medium leading-[1.05] tracking-[-0.035em] sm:text-5xl">
                {feature.title}
              </h2>
              <p className="max-w-xl text-pretty text-base leading-relaxed text-para">
                {feature.copy}
              </p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {feature.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-center gap-3 text-sm leading-relaxed text-para"
                >
                  <span className="size-1.5 rounded-full bg-primary" />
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
