"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";
import { ChevronRight, Shield, CheckCircle2 } from "lucide-react";

/* ── Animation helpers ── */
const transition = {
  duration: 0.8,
  ease: [0.25, 0.46, 0.45, 0.94] as const,
};

/* ── Pipeline card data ── */
const pipelineCards = [
  {
    label: "Agent Request",
    rows: [
      { key: "agent", value: "sales-copilot" },
      { key: "action", value: "update_deal" },
      { key: "resource", value: "crm:deal:123" },
    ],
    status: { text: "incoming", color: "amber" as const },
  },
  {
    label: "Policy Evaluation",
    rows: [
      { key: "decision", value: "requires_approval" },
      { key: "risk", value: "high" },
      { key: "policy", value: "v3 — deal-updates" },
    ],
    status: { text: "review", color: "amber" as const },
  },
  {
    label: "Signed Receipt",
    rows: [
      { key: "receipt", value: "rct_8f3a…e91d" },
      { key: "decision", value: "approved" },
      { key: "signature", value: "hmac-sha256:9c1f…" },
    ],
    status: { text: "verified", color: "green" as const },
  },
] as const;

/* ── Pipeline Card component ── */
function PipelineCard({
  card,
  index,
  reduceMotion,
}: {
  card: (typeof pipelineCards)[number];
  index: number;
  reduceMotion: boolean;
}) {
  const offsets = [
    { rotate: -2, x: -8, y: 0 },
    { rotate: 1, x: 12, y: 0 },
    { rotate: -0.5, x: 0, y: 0 },
  ];
  const offset = offsets[index];

  return (
    <motion.div
      initial={
        reduceMotion
          ? { opacity: 1, y: 0 }
          : { opacity: 0, y: 30, rotate: 0 }
      }
      animate={{
        opacity: 1,
        y: 0,
        rotate: offset.rotate,
        x: offset.x,
      }}
      transition={{ ...transition, delay: 0.3 + index * 0.15 }}
      className={cn(
        "relative rounded-2xl border border-white/[0.06] bg-white/[0.03] backdrop-blur-sm",
        "px-5 py-4 shadow-lg shadow-black/20"
      )}
    >
      {/* Card header */}
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-400">
          {card.label}
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5",
            "text-[10px] font-semibold uppercase tracking-wider",
            card.status.color === "amber" &&
              "bg-amber-400/10 text-amber-400",
            card.status.color === "green" &&
              "bg-emerald-400/10 text-emerald-400"
          )}
        >
          {card.status.color === "green" ? (
            <CheckCircle2 className="h-3 w-3" />
          ) : (
            <Shield className="h-3 w-3" />
          )}
          {card.status.text}
        </span>
      </div>

      {/* Card rows */}
      <div className="space-y-1.5">
        {card.rows.map((row) => (
          <div
            key={row.key}
            className="flex items-center justify-between gap-4"
          >
            <span className="text-[11px] text-neutral-500">{row.key}</span>
            <span className="truncate text-[12px] font-medium text-neutral-300 font-mono">
              {row.value}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

/* ── Trust line items ── */
const trustItems = [
  "Least-privilege policies",
  "Slack approvals",
  "Audit-ready, verifiable receipts",
];

/* ── Main component ── */
export function HeroSection() {
  const reduceMotion = useReducedMotion() ?? false;
  const m = (delay = 0) => ({
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { ...transition, delay },
  });

  return (
    <section
      className="relative overflow-hidden bg-neutral-950"
      aria-labelledby="hero-heading"
    >
      {/* ── Subtle radial glow from visual side ── */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
      >
        <div className="absolute right-[-10%] top-[10%] h-[80%] w-[60%] rounded-full bg-amber-400/[0.03] blur-[120px]" />
        <div className="absolute right-[5%] top-[30%] h-[40%] w-[30%] rounded-full bg-amber-300/[0.02] blur-[80px]" />
      </div>

      {/* ── Film grain ── */}
      <div className="hero-grain" aria-hidden />

      {/* ── Content ── */}
      <Container
        size="wide"
        className="relative z-10 pb-20 pt-36 sm:pt-40 md:pt-44 lg:pb-28 lg:pt-48"
      >
        <div className="grid items-center gap-16 lg:grid-cols-[1fr_0.7fr] lg:gap-20">
          {/* ── Left column: text ── */}
          <div className="max-w-2xl">
            {/* Announcement pill */}
            <motion.div {...m(0)}>
              <Link
                href="/request-access"
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-4 py-1.5",
                  "border border-white/[0.12] bg-white/[0.06] backdrop-blur-sm",
                  "text-[11px] font-semibold uppercase tracking-[0.15em] text-neutral-300",
                  "hover:bg-white/[0.1] transition-colors"
                )}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full bg-amber-400"
                  aria-hidden
                />
                Now accepting design partners
                <ChevronRight className="h-3 w-3 text-neutral-500" />
              </Link>
            </motion.div>

            {/* Headline */}
            <motion.h1
              id="hero-heading"
              {...m(0.1)}
              className={cn(
                "mt-8 font-sans font-semibold leading-[1.08] tracking-tight text-white",
                "text-[2.25rem] sm:text-[2.75rem] md:text-5xl lg:text-[3.5rem] xl:text-6xl"
              )}
            >
              Govern agent write actions,{" "}
              <span className="text-white/50">starting with CRM and ticketing.</span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              {...m(0.2)}
              className="mt-6 max-w-lg text-base leading-relaxed text-neutral-400 sm:text-lg"
            >
            Relynt is a policy gateway for AI agents that controls write actions into CRM and 
            ticketing systems (and more), with approvals and audit-ready receipts.
            </motion.p>

            {/* CTA */}
            <motion.div
              {...m(0.3)}
              className="mt-9"
            >
              <Link
                href="/request-access"
                className={cn(
                  "inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-medium text-neutral-950",
                  "hover:bg-neutral-200 transition-colors",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
                )}
              >
                Request access
                <ChevronRight className="h-4 w-4" />
              </Link>
            </motion.div>

            {/* Trust line */}
            <motion.div
              {...m(0.4)}
              className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2"
            >
              {trustItems.map((item, i) => (
                <span
                  key={item}
                  className="flex items-center gap-2 text-[12px] text-neutral-500"
                >
                  {i > 0 && (
                    <span
                      className="hidden sm:inline-block h-0.5 w-0.5 rounded-full bg-neutral-600"
                      aria-hidden
                    />
                  )}
                  <svg
                    className="h-3.5 w-3.5 text-neutral-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  {item}
                </span>
              ))}
            </motion.div>
          </div>

          {/* ── Right column: pipeline card stack ── */}
          <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
            {/* Glow behind cards */}
            <div
              className="pointer-events-none absolute -inset-8 rounded-3xl bg-amber-400/[0.04] blur-2xl"
              aria-hidden
            />

            <div className="relative space-y-4">
              {pipelineCards.map((card, i) => (
                <PipelineCard
                  key={card.label}
                  card={card}
                  index={i}
                  reduceMotion={reduceMotion}
                />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
