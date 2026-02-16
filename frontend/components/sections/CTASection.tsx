"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AsciiSphere } from "@/components/landing/ascii-sphere";

export function CTASection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div
          className={`relative rounded-2xl overflow-hidden transition-all duration-1000 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          {/* Background */}
          <div className="absolute inset-0 bg-foreground" />
          <div className="absolute inset-0 grid-pattern opacity-10" />

          <div className="relative z-10 px-8 lg:px-16 py-16 lg:py-0.5">
            <div className="flex items-center justify-between gap-8">
              <div className="max-w-2xl">
                <h2 className="text-3xl lg:text-5xl font-heading font-semibold tracking-tight mb-6 text-background text-balance">
                  Ready to govern your AI agents?
                </h2>

                <p className="text-lg text-background/70 mb-8 leading-relaxed max-w-lg">
                  Policy-driven authorization, optional human approval in Slack,
                  and a signed receipt for every decision. Get the gateway your AI agents need.
                </p>

                <div className="flex flex-col sm:flex-row items-start gap-4">
                  <Link
                    href="/request-access"
                    className="inline-flex items-center gap-2 bg-background hover:bg-background/90 text-foreground px-6 h-12 text-sm font-medium rounded-lg group transition-colors"
                  >
                    Request access
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                  <Link
                    href="https://docs.relyntpolicy.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 h-12 px-6 text-sm font-medium border border-background/30 text-background hover:bg-background/10 bg-transparent rounded-lg transition-colors"
                  >
                    Read the docs
                  </Link>
                </div>

                <p className="text-sm text-background/50 mt-6 font-mono">
                  Free to start. No credit card required.
                </p>
              </div>

              {/* Animated ASCII Sphere */}
              <div className="hidden lg:block opacity-40">
                <AsciiSphere />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
