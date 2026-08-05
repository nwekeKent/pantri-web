import { LandingAssetSkeleton, SectionLabel } from "../../components";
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
        <SectionLabel>When you&apos;re shopping</SectionLabel>
        <h2 className="max-w-xl text-balance font-heading text-4xl font-medium leading-[1.05] tracking-[-0.035em] sm:text-5xl">
          Take Pantri into the aisle.
        </h2>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-6">
          <p className="max-w-xl text-pretty text-base leading-relaxed text-para">
            Install Pantri on your phone, check what you have when the connection
            drops, and make changes when you&apos;re back online.
          </p>
          <LandingAssetSkeleton
            label="Offline pantry state"
            detail="Your pantry, even when the connection drops"
            variant="screen"
            lightSrc={offlineLight}
            darkSrc={offlineDark}
          />
        </div>
        <div className="grid content-start gap-3 text-sm leading-relaxed text-para">
          {mobileReadyItems.map((item) => (
            <div
              key={item}
              className="rounded-lg border border-border bg-card px-4 py-3"
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
