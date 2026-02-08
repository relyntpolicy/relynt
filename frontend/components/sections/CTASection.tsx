"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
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
        {/* CTA block — two columns */}
        <motion.div
          {...fadeIn}
          className="py-section-mobile lg:py-section"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20 items-start">
            {/* Left: label + headline */}
            <div>
              <div className="flex items-center gap-2.5 mb-6">
                <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden />
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">
                  Get started
                </span>
              </div>
              <h2
                id="cta-heading"
                className="font-display font-bold text-white text-3xl sm:text-4xl lg:text-[2.75rem] xl:text-5xl leading-[1.15]"
              >
                Ready to ship agents that can write?
              </h2>
            </div>

            {/* Right: description + button */}
            <div className="lg:pt-12">
              <p className="text-neutral-400 text-base sm:text-lg leading-relaxed max-w-lg">
                Policy-driven authorization, optional human approval in Slack, and a signed receipt for every decision. Get the gateway your AI agents need.
              </p>
              <div className="mt-8">
                <Link
                  href="/request-access"
                  className={cn(
                    "inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-medium text-neutral-950",
                    "hover:bg-neutral-200 transition-colors",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
                  )}
                >
                  Talk to us
                </Link>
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
