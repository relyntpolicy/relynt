"use client";

import * as React from "react";
import Image from "next/image";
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
      className="relative overflow-hidden py-section-mobile lg:py-section"
      aria-labelledby="cta-heading"
    >
      {/* Background image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/nature1.jpeg"
          alt=""
          fill
          className="object-cover object-center"
          sizes="100vw"
          priority={false}
        />
        {/* Dark overlay for text contrast — stronger at bottom for footer */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-neutral-950/80 via-neutral-950/78 to-neutral-950/95"
          aria-hidden
        />
        {/* Subtle warm glow in center (above footer) */}
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_35%,rgba(251,191,36,0.08)_0%,transparent_55%)]"
          aria-hidden
        />
        {/* Extra darkening at bottom for footer readability */}
        <div
          className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-neutral-950/90 to-transparent"
          aria-hidden
        />
      </div>

      {/* Subtle border frame */}
      <div
        className="absolute inset-x-4 inset-y-8 sm:inset-x-6 sm:inset-y-10 lg:inset-x-8 lg:inset-y-12 rounded-2xl border border-white/[0.08] pointer-events-none z-[1]"
        aria-hidden
      />

      <Container size="wide" className="relative z-10">
        <motion.div
          {...fadeIn}
          className="max-w-2xl mx-auto text-center"
        >
          <div className="mx-auto max-w-3xl rounded-xl bg-white/30 backdrop-blur-md border border-white/20 shadow-md px-5 py-5 sm:px-6 sm:py-6">
            <h2
              id="cta-heading"
              className="font-display font-bold text-neutral-900 text-3xl sm:text-4xl lg:text-5xl leading-tight"
            >
              Ship agents that can write, without losing control.
            </h2>
            <p className="mt-4 text-neutral-900 text-base sm:text-lg leading-relaxed">
              Policy-driven authorization, optional human approval in Slack, and a signed receipt for every decision. Get the gateway your AI agents need.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/request-access"
              className={cn(
                "inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-medium text-neutral-900 border border-neutral-200",
                "hover:bg-neutral-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950",
                "transition-colors"
              )}
            >
              Request access
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
            <Link
              href="/docs"
              className={cn(
                "inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-medium text-neutral-900 border border-neutral-200",
                "hover:bg-neutral-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950",
                "transition-colors"
              )}
            >
              Read the docs
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </motion.div>

        <div className="mt-16 lg:mt-20">
          <Footer />
        </div>
      </Container>
    </section>
  );
}
