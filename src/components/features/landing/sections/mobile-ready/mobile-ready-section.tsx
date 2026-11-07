import { ClipReveal, LandingAssetSkeleton, Reveal, SectionLabel } from "../../components";
import offlineDark from "@/assets/pantri-mockups/offline-dark.webp";
import offlineLight from "@/assets/pantri-mockups/offline-light.webp";

const mobileReadyItems = [
  "Install Pantri on your phone",
  "Works in the aisle, even without signal",
  "Changes wait until you're back online",
];

export function MobileReadySection() {
  return (
    <section className="grid gap-10 border-b border-border px-4 py-16 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8 lg:py-24">
      <div className="flex flex-col gap-5">
        <Reveal>
          <SectionLabel>When you're shopping</SectionLabel>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="max-w-xl text-balance font-heading text-4xl font-medium leading-[1.05] tracking-[-0.035em] sm:text-5xl">
            Take Pantri into the aisle.
          </h2>
        </Reveal>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-6">
          <Reveal delay={0.16}>
            <p className="max-w-xl text-pretty text-base leading-relaxed text-para">
              Install Pantri on your phone, check what you have when the connection
              drops, and make changes when you're back online.
            </p>
          </Reveal>
          <ClipReveal delay={0.2}>
            <LandingAssetSkeleton
              label="Offline pantry state"
              detail="Your pantry, even when the connection drops"
              variant="screen"
              lightSrc={offlineLight}
              darkSrc={offlineDark}
              imageClassName="landing-mockup-zoom"
            />
          </ClipReveal>
        </div>
        <div className="grid content-start gap-3 text-sm leading-relaxed text-para">
          {mobileReadyItems.map((item, index) => (
            <Reveal key={item} delay={0.24 + index * 0.06}>
              <div className="landing-card rounded-lg border border-border bg-card px-4 py-3">
                {item}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
