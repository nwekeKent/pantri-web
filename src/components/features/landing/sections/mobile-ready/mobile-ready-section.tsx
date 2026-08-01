import { LandingAssetSkeleton, SectionLabel } from "../../components";

const mobileReadyItems = [
  "Installable PWA",
  "Mobile-first layout",
  "Cached read-only data",
  "Clear offline status in the header",
];

export function MobileReadySection() {
  return (
    <section className="grid gap-10 border-b border-border px-4 py-16 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8 lg:py-24">
      <div className="flex flex-col gap-5">
        <SectionLabel>Mobile and offline</SectionLabel>
        <h2 className="max-w-xl text-balance font-heading text-4xl font-medium leading-[1.05] tracking-[-0.035em] sm:text-5xl">
          Take Pantri into the aisle.
        </h2>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-6">
          <p className="max-w-xl text-pretty text-base leading-relaxed text-para">
            Install Pantri on your phone, check recently loaded pantry data when
            the connection drops, and make changes when you&apos;re back online.
          </p>
          <LandingAssetSkeleton
            label="Offline pantry state"
            detail="Cached data with the read-only header status"
            variant="screen"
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
