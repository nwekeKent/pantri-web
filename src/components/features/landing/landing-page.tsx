import { FaqSection } from "./sections/faq/faq-section";
import { FinalCtaSection } from "./sections/final-cta/final-cta-section";
import { FeaturesSection } from "./sections/features/features-section";
import { HeaderSection } from "./sections/header/header-section";
import { HeroSection } from "./sections/hero/hero-section";
import { MobileReadySection } from "./sections/mobile-ready/mobile-ready-section";
import { ProofRowSection } from "./sections/proof-row/proof-row-section";
import { WhySection } from "./sections/why/why-section";
import { FooterSection } from "./sections/footer/footer-section";
import "./landing.css";

export function LandingPage() {
  return (
    <main className="min-h-screen bg-[#eef1ea] text-[#142016]">
      <div className="mx-auto min-h-screen max-w-[1280px] border-x border-[#224a2d]/15 bg-[#f7f4ea]/55">
        <HeaderSection />
        <HeroSection />
        <ProofRowSection />
        <WhySection />
        <FeaturesSection />
        <MobileReadySection />
        <FaqSection />
        <FinalCtaSection />
        <FooterSection />
      </div>
    </main>
  );
}
