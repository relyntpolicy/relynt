"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";
import {
  Fingerprint,
  ShieldCheck,
  FileCheck2,
  ArrowRight,
  Check,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: Fingerprint,
    step: "01",
    title: "Agent Identity",
    description:
      "Every request is tied to a verifiable agent and instance.",
    bullets: [
      "Every agent gets a unique identity (agent_id + instance_id)",
      "Track which agent instance made each request",
    ],
    badge: "Identity-first audit trail",
  },
  {
    icon: ShieldCheck,
    step: "02",
    title: "Authorization & Approvals",
    description:
      "Policy gates run before tools, with human review when needed.",
    bullets: [
      "Policy-driven access control per action and resource",
      "High-risk actions routed to Slack for human approval",
    ],
    badge: "Policy → approve → execute",
  },
  {
    icon: FileCheck2,
    step: "03",
    title: "Signed Action Receipts",
    description:
      "Every decision is signed and stored for compliance.",
    bullets: [
      "HMAC-SHA256 signed receipt for every decision",
      "Append-only audit log for compliance",
    ],
    badge: "Tamper-evident record",
  },
] as const;

const transition = {
  duration: 0.5,
  ease: [0.25, 0.46, 0.45, 0.94] as const,
};

export function WhatRelyntDoesSection() {
  const reduceMotion = useReducedMotion() ?? false;

  const fadeIn = {
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-100px" },
    transition,
  };

  const staggerContainer = {
    initial: {},
    whileInView: {
      transition: { staggerChildren: reduceMotion ? 0 : 0.1 },
    },
    viewport: { once: true, margin: "-100px" },
  };

  const staggerItem = {
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 },
    whileInView: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  };

  return (
    <section
      className="relative overflow-hidden bg-neutral-950 py-section-mobile lg:py-section border-t border-white/[0.04]"
      aria-labelledby="what-relynt-does-heading"
    >
      <Container size="wide" className="relative z-10">
        {/* Section header */}
        <motion.header {...fadeIn} className="max-w-3xl mb-12 lg:mb-16">
          <div className="inline-flex items-center gap-2 rounded-md border border-white/[0.10] bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-neutral-400">
            <Sparkles
              className="h-3.5 w-3.5"
              style={{ color: "var(--color-brand)" }}
            />
            The Solution
          </div>
          <h2
            id="what-relynt-does-heading"
            className="mt-5 font-display font-bold text-white text-3xl sm:text-4xl lg:text-5xl leading-tight"
          >
            What Relynt does
          </h2>
          <p className="mt-4 text-base sm:text-lg text-neutral-500 leading-relaxed">
            A policy-first gateway that turns agent intent into controlled,
            auditable actions.
          </p>
        </motion.header>

        {/* Two-column layout: features left, visual right */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-16 items-start">
          {/* Feature cards */}
          <motion.div
            {...staggerContainer}
            className="space-y-5"
          >
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <motion.article
                  key={feature.title}
                  {...staggerItem}
                  className={cn(
                    "group relative overflow-hidden rounded-2xl",
                    "p-6 sm:p-8",
                    "border border-white/[0.10]",
                    "bg-gradient-to-br from-white/[0.06] via-white/[0.03] to-transparent",
                    "backdrop-blur-sm",
                    "transition-all duration-300",
                    "hover:border-white/[0.16] hover:from-white/[0.08]"
                  )}
                >
                  {/* Warm gradient overlay */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-40 group-hover:opacity-60 transition-opacity duration-300"
                    style={{
                      background:
                        "radial-gradient(ellipse 60% 50% at 10% 20%, oklch(0.70 0.11 55 / 0.12), transparent 70%)",
                    }}
                    aria-hidden
                  />
                  {/* Top highlight */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.15] to-transparent" />

                  {/* Header: icon + title + badge */}
                  <div className="relative z-10 flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div
                        className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{
                          background:
                            "linear-gradient(135deg, oklch(0.70 0.11 55 / 0.25), oklch(0.70 0.11 55 / 0.10))",
                          borderWidth: "1px",
                          borderStyle: "solid",
                          borderColor: "oklch(0.70 0.11 55 / 0.20)",
                        }}
                      >
                        <Icon
                          className="w-5 h-5"
                          strokeWidth={1.8}
                          style={{ color: "var(--color-brand)" }}
                        />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">
                          {feature.step}
                        </p>
                        <h3 className="font-bold text-lg text-white">
                          {feature.title}
                        </h3>
                      </div>
                    </div>
                    <span
                      className="hidden sm:inline-flex shrink-0 rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider"
                      style={{
                        borderWidth: "1px",
                        borderStyle: "solid",
                        borderColor: "oklch(0.70 0.11 55 / 0.25)",
                        backgroundColor: "oklch(0.70 0.11 55 / 0.08)",
                        color: "var(--color-brand)",
                      }}
                    >
                      {feature.badge}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="relative z-10 mt-4 text-sm sm:text-[15px] text-neutral-400 leading-relaxed">
                    {feature.description}
                  </p>

                  {/* Bullet points */}
                  <ul className="relative z-10 mt-5 grid gap-3">
                    {feature.bullets.map((bullet, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 text-sm text-neutral-400 leading-relaxed"
                      >
                        <span
                          className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                          style={{
                            background:
                              "linear-gradient(135deg, oklch(0.70 0.11 55 / 0.15), oklch(0.70 0.11 55 / 0.05))",
                            borderWidth: "1px",
                            borderStyle: "solid",
                            borderColor: "oklch(0.70 0.11 55 / 0.15)",
                          }}
                        >
                          <Check
                            className="h-3 w-3"
                            strokeWidth={2.5}
                            style={{ color: "var(--color-brand)" }}
                          />
                        </span>
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </motion.article>
              );
            })}
          </motion.div>

          {/* Visual callout: Request pipeline + schema */}
          <motion.div
            {...fadeIn}
            transition={{ ...transition, delay: 0.2 }}
            className="relative"
          >
            <div
              className={cn(
                "group relative rounded-3xl overflow-hidden",
                "p-6 lg:p-8 min-h-[360px]",
                "border border-white/[0.10]",
                "bg-gradient-to-br from-white/[0.06] via-white/[0.03] to-transparent",
                "backdrop-blur-sm"
              )}
            >
              {/* Warm gradient overlay */}
              <div
                className="pointer-events-none absolute inset-0 opacity-40"
                style={{
                  background:
                    "radial-gradient(ellipse 70% 60% at 80% 20%, oklch(0.70 0.11 55 / 0.10), transparent 70%)",
                }}
                aria-hidden
              />
              {/* Top highlight */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.15] to-transparent" />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2 mb-6">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: "var(--color-brand)" }}
                    />
                    <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                      Policy Pipeline
                    </span>
                  </div>
                  <span
                    className="rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider"
                    style={{
                      borderWidth: "1px",
                      borderStyle: "solid",
                      borderColor: "oklch(0.70 0.11 55 / 0.25)",
                      backgroundColor: "oklch(0.70 0.11 55 / 0.08)",
                      color: "var(--color-brand)",
                    }}
                  >
                    live flow
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <PipelineStep index="1" title="Request" detail="Agent intent + payload" />
                  <PipelineStep index="2" title="Authorize" detail="Policy + approval" isMain />
                  <PipelineStep index="3" title="Execute" detail="Connector + receipt" />
                </div>

                <div className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                      Sample Request
                    </span>
                    <span
                      className="rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
                      style={{
                        borderWidth: "1px",
                        borderStyle: "solid",
                        borderColor: "oklch(0.70 0.11 55 / 0.25)",
                        backgroundColor: "oklch(0.70 0.11 55 / 0.08)",
                        color: "var(--color-brand)",
                      }}
                    >
                      signed
                    </span>
                  </div>
                  <pre className="mt-3 overflow-x-auto rounded-xl bg-neutral-900/80 p-4 text-[12px] leading-relaxed text-neutral-300 border border-white/[0.06]">
{`{
  "agent_id": "sales-copilot",
  "instance_id": "inst_abc123",
  "action": "update:deal",
  "resource": "crm:deal:456",
  "payload": {
    "stage": "closed_won",
    "amount": 50000
  }
}`}
                  </pre>
                </div>
              </div>
            </div>

            {/* Decorative glow */}
            <div
              className="absolute -inset-6 -z-10 rounded-3xl blur-2xl opacity-70"
              style={{
                background:
                  "linear-gradient(to bottom right, oklch(0.70 0.11 55 / 0.08), transparent, oklch(0.70 0.11 55 / 0.08))",
              }}
              aria-hidden
            />
          </motion.div>
        </div>
      </Container>
    </section>
  );
}

function PipelineStep({
  index,
  title,
  detail,
  isMain = false,
}: {
  index: string;
  title: string;
  detail: string;
  isMain?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-4",
        "bg-white/[0.03] border-white/[0.08]",
      )}
      style={isMain ? { boxShadow: "0 0 0 1px oklch(0.70 0.11 55 / 0.30)" } : undefined}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          {index}
        </span>
        <ArrowRight className="h-3.5 w-3.5 text-neutral-600" />
      </div>
      <div className="mt-3 text-sm font-semibold text-white">{title}</div>
      <div className="mt-1 text-xs text-neutral-500">{detail}</div>
    </div>
  );
}
