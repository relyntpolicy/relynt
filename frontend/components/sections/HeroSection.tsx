"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { ArrowRight, Shield, CheckCircle2, AlertTriangle } from "lucide-react";

/* ── Animation helpers ── */
const transition = {
  duration: 0.8,
  ease: [0.25, 0.46, 0.45, 0.94] as const,
};

/* ── Flow cards data ── */
const flowCards = [
  {
    title: "AGENT REQUEST",
    badge: "INCOMING",
    badgeColor: "text-amber-400 border-amber-400/30 bg-amber-400/10",
    icon: AlertTriangle,
    rows: [
      { label: "agent", value: "sales-copilot" },
      { label: "action", value: "update_deal" },
      { label: "resource", value: "crm:deal:123" },
    ],
  },
  {
    title: "POLICY EVALUATION",
    badge: "REVIEW",
    badgeColor: "text-orange-400 border-orange-400/30 bg-orange-400/10",
    icon: Shield,
    rows: [
      { label: "decision", value: "requires_approval" },
      { label: "risk", value: "high" },
      { label: "policy", value: "v3 — deal-updates" },
    ],
  },
  {
    title: "SIGNED RECEIPT",
    badge: "VERIFIED",
    badgeColor: "text-orange-300 border-orange-300/30 bg-orange-300/10",
    icon: CheckCircle2,
    rows: [
      { label: "receipt", value: "rct_8f3a…e91d" },
      { label: "decision", value: "approved" },
      { label: "signature", value: "hmac-sha256:9c1f…" },
    ],
  },
] as const;

/* ── Main component ── */
export function HeroSection() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const reduceMotion = useReducedMotion() ?? false;
  const m = (delay = 0) => ({
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { ...transition, delay },
  });

  return (
    <section
      className="relative min-h-screen overflow-hidden"
      aria-labelledby="hero-heading"
    >
      {/* Background image on non-home pages */}
      {!isHome && (
        <Image
          src="/images/hero-image.png"
          alt=""
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
          quality={90}
        />
      )}

      {/* Overlays */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {!isHome && (
          <>
            <div className="absolute inset-0 bg-black/15" />
            <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/40 to-transparent" />
          </>
        )}
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-neutral-950 via-neutral-950/70 to-transparent" />
      </div>

      {/* Film grain */}
      <div className="hero-grain" aria-hidden />

      {/* Content */}
      <div className="relative z-10 flex min-h-screen flex-col justify-center px-6 sm:px-10 md:px-14 lg:px-16 pt-28 pb-16 sm:pt-32 sm:pb-20">
        <div className="mx-auto w-full max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left — glass card with text content */}
          <motion.div
            {...m(0.1)}
            className={cn(
              "hero-glass rounded-2xl p-6 sm:p-8",
              "border border-white/[0.12]",
              "bg-white/[0.06] backdrop-blur-xl"
            )}
          >
            {/* Top edge highlight */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px rounded-t-2xl bg-gradient-to-r from-transparent via-white/20 to-transparent" />

            <h1
              id="hero-heading"
              className={cn(
                "hero-title font-sans font-bold tracking-tight",
                "text-3xl sm:text-4xl md:text-5xl lg:text-5xl xl:text-6xl",
                "leading-[1.08] text-white"
              )}
            >
              Govern Agent Write Actions
            </h1>

            <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-white/50 max-w-lg">
              Policy gateway for AI agent write actions. Control writes into CRM
              and ticketing systems, with human approvals and audit-ready signed
              receipts.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/request-access"
                className={cn(
                  "hero-cta-primary group/cta inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold",
                  "transition-all duration-300",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                )}
                style={{
                  backgroundColor: "var(--color-brand)",
                  color: "var(--color-brand-foreground)",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor =
                    "var(--color-brand-muted)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor =
                    "var(--color-brand)")
                }
              >
                Request access
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/cta:translate-x-0.5" />
              </Link>
              <Link
                href="/#product"
                className={cn(
                  "inline-flex h-11 items-center gap-1.5 text-sm font-medium text-white/70",
                  "hover:text-white transition-colors duration-300"
                )}
              >
                Learn more
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.div>

          {/* Right — flow cards */}
          <motion.div
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ ...transition, delay: 0.3 }}
            className="hidden lg:flex flex-col gap-4"
          >
            {flowCards.map((card, i) => (
              <motion.div
                key={card.title}
                initial={
                  reduceMotion
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 12 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...transition, delay: 0.35 + i * 0.12 }}
                className={cn(
                  "rounded-2xl p-5",
                  "border border-white/[0.08]",
                  "bg-white/[0.04] backdrop-blur-xl"
                )}
              >
                {/* Top edge highlight */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px rounded-t-2xl bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                {/* Header row */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[11px] font-bold tracking-[0.15em] text-white/60 uppercase">
                    {card.title}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase",
                      card.badgeColor
                    )}
                  >
                    <card.icon className="h-3 w-3" />
                    {card.badge}
                  </span>
                </div>

                {/* Data rows */}
                <div className="space-y-2.5">
                  {card.rows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between"
                    >
                      <span className="text-sm text-white/35 font-medium">
                        {row.label}
                      </span>
                      <span className="text-sm font-mono text-white/80">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
