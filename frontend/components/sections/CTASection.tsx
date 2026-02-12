"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Container } from "@/components/ui/Container";
import { Footer } from "@/components/site/Footer";

const transition = { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const };

export function CTASection() {
  const reduceMotion = useReducedMotion() ?? false;

  const fadeIn = {
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition,
  };

  return (
    <section
      className="relative bg-neutral-950 border-t border-white/[0.04]"
      aria-labelledby="cta-heading"
    >
      <Container size="wide" className="relative z-10">
        {/* CTA card */}
        <motion.div
          {...fadeIn}
          className="py-section-mobile lg:py-section"
        >
          <div
            className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.03] px-8 py-14 sm:px-12 sm:py-16 lg:px-16 lg:py-20"
          >
            {/* Subtle brand-tinted gradient */}
            <div
              className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_70%_50%,oklch(0.70_0.11_55_/_0.08),transparent_70%)]"
              aria-hidden
            />
            <div
              className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent"
              aria-hidden
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-10 lg:gap-16 items-center">
              {/* Left: text + CTA */}
              <div>
                <h2
                  id="cta-heading"
                  className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl leading-[1.1] text-white"
                >
                  Ready to govern your AI agents?
                </h2>
                <p className="mt-5 text-base sm:text-lg leading-relaxed max-w-lg text-neutral-400">
                  Policy-driven authorization, optional human approval in Slack, and a signed receipt for every decision. Get the gateway your AI agents need.
                </p>
                <div className="mt-8">
                  <Link
                    href="/request-access"
                    className="inline-flex h-12 items-center gap-2 rounded-full px-7 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2"
                    style={{
                      backgroundColor: "var(--color-brand)",
                      color: "var(--color-brand-foreground)",
                    }}
                  >
                    Talk to us
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </div>

              {/* Right: decorative SVG blob */}
              <div className="hidden lg:flex items-center justify-center" aria-hidden>
                <svg
                  viewBox="0 0 400 320"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-full max-w-sm opacity-[0.06]"
                >
                  <path
                    d="M320 40c40 30 60 80 50 130s-50 100-100 130-110 30-160 10S30 250 20 200s0-110 30-150S110 10 160 5s120 5 160 35Z"
                    fill="var(--color-brand)"
                  />
                  <path
                    d="M280 80c30 25 50 60 45 100s-35 80-75 105-85 25-125 10S55 240 45 200s5-85 25-115 55-55 85-60 95 30 125 55Z"
                    fill="var(--color-brand)"
                    opacity="0.5"
                  />
                </svg>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Footer */}
        <Footer />
      </Container>
    </section>
  );
}
