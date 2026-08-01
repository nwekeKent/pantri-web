import { LandingAssetSkeleton } from "../../components";

export function HeroMockup() {
  return (
    <div className="landing-page-reveal landing-page-reveal-delay-1 w-full max-w-5xl">
      <LandingAssetSkeleton
        label="Hero product collage"
        detail="Pantry, shopping list, and recipe screens"
        variant="hero"
        className="min-h-[280px] sm:min-h-[420px]"
      />
    </div>
  );
}
