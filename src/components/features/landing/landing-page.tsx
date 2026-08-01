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
    <main className="landing-page min-h-screen bg-background text-foreground">
      <div className="mx-auto min-h-screen max-w-[1280px] border-x border-border bg-background">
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
