import { LandingAssetSkeleton } from "../../components";
import heroDark from "@/assets/pantri-mockups/hero-collage.webp";
import heroLight from "@/assets/pantri-mockups/hero-collage-light.webp";

export function HeroMockup() {
  return (
    <div className="landing-page-reveal landing-page-reveal-delay-1 w-full max-w-5xl">
      <LandingAssetSkeleton
        label="Hero product collage"
        detail="Pantry, shopping list, and recipe screens"
        variant="hero"
        lightSrc={heroLight}
        darkSrc={heroDark}
        className="min-h-[280px] sm:min-h-[420px]"
      />
    </div>
  );
}
