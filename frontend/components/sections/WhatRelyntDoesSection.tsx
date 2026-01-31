"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";
import { Fingerprint, ShieldCheck, FileCheck2, ArrowRight, Check } from "lucide-react";

const features = [
  {
    icon: Fingerprint,
    step: "01",
    title: "Agent Identity",
    description: "Every request is tied to a verifiable agent and instance.",
    bullets: [
      "Every agent gets a unique identity (agent_id + instance_id)",
      "Track which agent instance made each request",
    ],
    stat: "Identity-first audit trail",
  },
  {
    icon: ShieldCheck,
    step: "02",
    title: "Authorization & Approvals",
    description: "Policy gates run before tools, with human review when needed.",
    bullets: [
      "Policy-driven access control per action and resource",
      "High-risk actions routed to Slack for human approval",
    ],
    stat: "Policy → approve → execute",
  },
  {
    icon: FileCheck2,
    step: "03",
    title: "Signed Action Receipts",
    description: "Every decision is signed and stored for compliance.",
    bullets: [
      "HMAC-SHA256 signed receipt for every decision",
      "Append-only audit log for compliance",
    ],
    stat: "Tamper-evident record",
  },
] as const;

const transition = { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const };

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
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.08,
      },
    },
    viewport: { once: true, margin: "-100px" },
  };

  const staggerItem = {
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 },
    whileInView: { opacity: 1, y: 0 },
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] },
  };

  return (
    <section
      className="relative overflow-hidden bg-[#F6F4EF] py-section-mobile lg:py-section"
      aria-labelledby="what-relynt-does-heading"
    >
      {/* Tech-forward backdrop */}
      <div className="absolute inset-0 z-0" aria-hidden>
        <svg className="absolute inset-0 h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="what-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e7e5df" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#what-grid)" opacity={0.35} />
        </svg>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(16,185,129,0.12),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgba(59,130,246,0.08),transparent_45%)]" />
      </div>

      <Container size="wide" className="relative z-10">
        {/* Section header */}
        <motion.header
          {...fadeIn}
          className="max-w-3xl mb-12 lg:mb-16"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-600">
            The Solution
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
          </div>
          <h2
            id="what-relynt-does-heading"
            className="mt-5 font-display font-bold text-neutral-900 text-3xl sm:text-4xl lg:text-5xl leading-tight"
          >
            What Relynt does
          </h2>
          <p className="mt-4 text-base sm:text-lg text-neutral-600 leading-relaxed">
            A policy-first gateway that turns agent intent into controlled, auditable actions.
          </p>
        </motion.header>

        {/* Two-column layout: features left, visual right */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-10 lg:gap-16 items-start">
          {/* Feature blocks */}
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
                    "rounded-2xl bg-white/90 border border-neutral-200/90",
                    "p-6 transition-all hover:border-neutral-300 hover:shadow-sm"
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0 w-11 h-11 rounded-xl border border-neutral-200 bg-white flex items-center justify-center text-neutral-800 shadow-sm">
                        <Icon className="w-5 h-5" strokeWidth={1.8} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">
                          {feature.step}
                        </p>
                        <h3 className="font-semibold text-base text-neutral-900">
                          {feature.title}
                        </h3>
                      </div>
                    </div>
                    <span className="rounded-full border border-emerald-200/70 bg-emerald-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                      {feature.stat}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-neutral-600 leading-relaxed">
                    {feature.description}
                  </p>
                  <ul className="mt-4 grid gap-2">
                    {feature.bullets.map((bullet, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-sm text-neutral-600 leading-relaxed"
                      >
                        <span className="mt-1.5 flex h-4 w-4 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-500">
                          <Check className="h-3 w-3" strokeWidth={2} />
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
                "rounded-3xl overflow-hidden relative",
                "p-6 lg:p-8 min-h-[360px]",
                "bg-white/95 border border-neutral-200/90 shadow-sm"
              )}
            >
              {/* Content */}
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2 mb-6">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                      Policy Pipeline
                    </span>
                  </div>
                  <span className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                    live flow
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <PipelineStep index="1" title="Request" detail="Agent intent + payload" />
                  <PipelineStep index="2" title="Authorize" detail="Policy + approval" isMain />
                  <PipelineStep index="3" title="Execute" detail="Connector + receipt" />
                </div>

                <div className="mt-6 rounded-2xl border border-neutral-200/90 bg-neutral-50/70 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                      Sample Request
                    </span>
                    <span className="rounded-full border border-emerald-200/70 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                      signed
                    </span>
                  </div>
                  <pre className="mt-3 overflow-x-auto rounded-xl bg-white p-4 text-[12px] leading-relaxed text-neutral-700 border border-neutral-200">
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
              className="absolute -inset-6 -z-10 rounded-3xl bg-gradient-to-br from-emerald-500/12 via-transparent to-violet-500/12 blur-2xl opacity-70"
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
        "rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-sm",
        isMain && "ring-1 ring-emerald-400/40"
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          {index}
        </span>
        <ArrowRight className="h-3.5 w-3.5 text-neutral-300" />
      </div>
      <div className="mt-3 text-sm font-semibold text-neutral-900">{title}</div>
      <div className="mt-1 text-xs text-neutral-500">{detail}</div>
    </div>
  );
}
