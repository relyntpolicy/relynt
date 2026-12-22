import { Preloader } from "@/components/landing/Preloader";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProblemsSection } from "@/components/sections/ProblemsSection";
import { WhatRelyntDoesSection } from "@/components/sections/WhatRelyntDoesSection";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { ProductPreviewSection } from "@/components/sections/ProductPreviewSection";
import { BlogSection } from "@/components/sections/BlogSection";
import { FAQSection } from "@/components/sections/FAQSection";
import { CTASection } from "@/components/sections/CTASection";
import { LandingFooter } from "@/components/landing/LandingFooter";

export default function SitePage() {
  return (
    <main data-landing="true" className="s-page relative min-h-screen">
      <Preloader />
      <HeroSection />
      <ProblemsSection />
      <WhatRelyntDoesSection />
      <HowItWorksSection />
      <ProductPreviewSection />
      <BlogSection />
      <FAQSection />
      <CTASection />
      <LandingFooter />
    </main>
  );
}
