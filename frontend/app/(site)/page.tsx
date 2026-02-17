import { HeroSection } from "@/components/sections/HeroSection";
import { ProblemsSection } from "@/components/sections/ProblemsSection";
import { WhatRelyntDoesSection } from "@/components/sections/WhatRelyntDoesSection";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { BlogSection } from "@/components/sections/BlogSection";
import { FAQSection } from "@/components/sections/FAQSection";
import { CTASection } from "@/components/sections/CTASection";
import { Footer } from "@/components/site/Footer";

export default function SitePage() {
  return (
    <main className="relative min-h-screen overflow-x-hidden">
      <HeroSection />
      <ProblemsSection />
      <WhatRelyntDoesSection />
      <HowItWorksSection />
      <BlogSection />
      <FAQSection />
      <CTASection />
      <Footer />
    </main>
  );
}
