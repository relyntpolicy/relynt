import { HeroSection } from "@/components/sections/HeroSection";
import { ProblemsSection } from "@/components/sections/ProblemsSection";
import { WhatRelyntDoesSection } from "@/components/sections/WhatRelyntDoesSection";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { BlogSection } from "@/components/sections/BlogSection";
import { FAQSection } from "@/components/sections/FAQSection";
import { CTASection } from "@/components/sections/CTASection";
import { Footer } from "@/components/site/Footer";
import { LandingEnhancements } from "./_components/LandingEnhancements";
import { LiveMetricsStrip } from "./_components/LiveMetricsStrip";
import { WaveDivider } from "./_components/WaveDivider";
import { FloatingShapes } from "./_components/FloatingShapes";

export default function SitePage() {
  return (
    <main data-landing="true" className="fx-site-shell relative min-h-screen overflow-x-hidden">
      {/* Decorative layers */}
      <div className="fx-decor-layer" aria-hidden>
        <span className="fx-blob fx-blob-a fx-float" />
        <span className="fx-blob fx-blob-b fx-float" />
        <span className="fx-blob fx-blob-c fx-float" />
      </div>
      <FloatingShapes />

      {/* Enhancement controller */}
      <LandingEnhancements />

      {/* Sections */}
      <HeroSection />
      <LiveMetricsStrip />

      <div className="relative">
        <ProblemsSection />
        <WaveDivider color="oklch(0.1 0.015 260 / 0.3)" />
      </div>

      <WhatRelyntDoesSection />

      <div className="relative">
        <HowItWorksSection />
        <WaveDivider color="var(--color-background)" />
      </div>

      <BlogSection />

      <div className="relative">
        <FAQSection />
        <WaveDivider color="var(--color-background)" />
      </div>

      <CTASection />
      <Footer />
    </main>
  );
}
