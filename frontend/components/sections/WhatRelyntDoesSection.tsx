"use client";

import * as React from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";
import { Fingerprint, ShieldCheck, FileCheck2, ArrowRight } from "lucide-react";

const features = [
  {
    icon: Fingerprint,
    iconBg: "bg-violet-500",
    title: "Agent Identity",
    bullets: [
      "Every agent gets a unique identity (agent_id + instance_id)",
      "Track which agent instance made each request",
    ],
  },
  {
    icon: ShieldCheck,
    iconBg: "bg-emerald-500",
    title: "Authorization & Approvals",
    bullets: [
      "Policy-driven access control per action and resource",
      "High-risk actions routed to Slack for human approval",
    ],
  },
  {
    icon: FileCheck2,
    iconBg: "bg-sky-500",
    title: "Signed Action Receipts",
    bullets: [
      "HMAC-SHA256 signed receipt for every decision",
      "Append-only audit log for compliance",
    ],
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
      className="relative overflow-hidden bg-white py-section-mobile lg:py-section"
      aria-labelledby="what-relynt-does-heading"
    >
      {/* Subtle grid pattern */}
      <div className="absolute inset-0 z-0" aria-hidden>
        <svg className="absolute inset-0 h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="what-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e5e5e5" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#what-grid)" opacity={0.5} />
        </svg>
      </div>

      <Container size="wide" className="relative z-10">
        {/* Section header */}
        <motion.header
          {...fadeIn}
          className="max-w-2xl mb-12 lg:mb-16"
        >
          <div className="flex items-center gap-3 mb-4">
            <span className="h-px w-8 bg-emerald-500" aria-hidden />
            <span className="text-xs font-medium uppercase tracking-[0.15em] text-emerald-600">
              The Solution
            </span>
          </div>
          <h2
            id="what-relynt-does-heading"
            className="font-display font-bold text-neutral-900 text-3xl sm:text-4xl lg:text-5xl leading-tight"
          >
            What Relynt does
          </h2>
        </motion.header>

        {/* Two-column layout: features left, visual right */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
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
                    "rounded-xl bg-neutral-50 border border-neutral-200",
                    "p-5 transition-all hover:border-neutral-300 hover:shadow-sm"
                  )}
                >
                  <div className="flex gap-4">
                    <div
                      className={cn(
                        "flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center text-white",
                        feature.iconBg
                      )}
                    >
                      <Icon className="w-5 h-5" strokeWidth={2} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-base text-neutral-900 mb-2">
                        {feature.title}
                      </h3>
                      <ul className="space-y-1.5">
                        {feature.bullets.map((bullet, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-sm text-neutral-600 leading-relaxed"
                          >
                            <span className="mt-2 h-1 w-1 rounded-full bg-neutral-400 flex-shrink-0" />
                            {bullet}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>

          {/* Visual callout: Agent → Relynt Gateway → Tool API */}
          <motion.div
            {...fadeIn}
            transition={{ ...transition, delay: 0.2 }}
            className="relative"
          >
            <div
              className={cn(
                "rounded-2xl overflow-hidden relative",
                "text-white p-6 lg:p-8 min-h-[320px]",
                "shadow-xl"
              )}
            >
              {/* Background image */}
              <div className="absolute inset-0 z-0">
                <Image
                  src="/images/nature4.avif"
                  alt=""
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority={false}
                />
                <div className="absolute inset-0 bg-neutral-950/92" aria-hidden />
              </div>
              {/* Content */}
              <div className="relative z-10">
              {/* Header */}
              <div className="flex items-center gap-2 mb-6">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-xs font-medium uppercase tracking-wider text-neutral-200">
                  Request Flow
                </span>
              </div>

              {/* Flow visualization */}
              <div className="space-y-4">
                {/* Agent */}
                <FlowNode
                  label="AI Agent"
                  sublabel="sales-copilot"
                  color="violet"
                />

                <FlowArrow />

                {/* Relynt Gateway */}
                <FlowNode
                  label="Relynt Gateway"
                  sublabel="Policy → Approval → Receipt"
                  color="emerald"
                  isMain
                />

                <FlowArrow />

                {/* Tool API */}
                <FlowNode
                  label="Tool API"
                  sublabel="CRM / Database / Service"
                  color="sky"
                />
              </div>

              {/* Footer annotation */}
              <div className="mt-6 pt-5 border-t border-white/15">
                <p className="text-xs text-neutral-300 leading-relaxed">
                  Every write action is authorized, optionally approved by humans,
                  and recorded with a cryptographic receipt.
                </p>
              </div>
              </div>
            </div>

            {/* Decorative glow */}
            <div
              className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-br from-emerald-500/20 via-transparent to-violet-500/20 blur-2xl opacity-60"
              aria-hidden
            />
          </motion.div>
        </div>
      </Container>
    </section>
  );
}

function FlowNode({
  label,
  sublabel,
  color,
  isMain = false,
}: {
  label: string;
  sublabel: string;
  color: "violet" | "emerald" | "sky";
  isMain?: boolean;
}) {
  const colorClasses = {
    violet: "bg-violet-900/70 border-violet-500/60 text-white",
    emerald: "bg-emerald-900/70 border-emerald-500/60 text-white",
    sky: "bg-sky-900/70 border-sky-500/60 text-white",
  };

  const sublabelClasses = {
    violet: "text-violet-200",
    emerald: "text-emerald-200",
    sky: "text-sky-200",
  };

  return (
    <div
      className={cn(
        "rounded-xl border px-4 py-3 backdrop-blur-sm",
        colorClasses[color],
        isMain && "ring-1 ring-emerald-400/50"
      )}
    >
      <div className="font-semibold text-sm text-white">{label}</div>
      <div className={cn("text-xs mt-0.5", sublabelClasses[color])}>
        {sublabel}
      </div>
    </div>
  );
}

function FlowArrow() {
  return (
    <div className="flex justify-center py-1">
      <div className="flex flex-col items-center gap-0.5">
        <div className="w-px h-3 bg-neutral-500" />
        <ArrowRight className="w-3.5 h-3.5 text-neutral-400 rotate-90" />
      </div>
    </div>
  );
}
