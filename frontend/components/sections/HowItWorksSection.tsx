"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Send,
  ShieldCheck,
  MessageSquare,
  FileCheck,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";

/* ── Step data ── */
const steps = [
  {
    title: "Agent sends request",
    description:
      "The AI agent calls Relynt with a canonical payload — agent identity, action, resource, and optional data.",
    icon: Send,
    rows: [
      { label: "agent", value: "sales-copilot" },
      { label: "action", value: "update_deal" },
      { label: "resource", value: "crm:deal:123" },
      { label: "instance", value: "run_a8f2…3e1c" },
    ],
  },
  {
    title: "Policy evaluated",
    description:
      "Relynt evaluates the request against versioned policy rules. Outcome is allow, deny, or pending_approval.",
    icon: ShieldCheck,
    rows: [
      { label: "decision", value: "requires_approval" },
      { label: "risk_level", value: "high" },
      { label: "policy", value: "v3 — deal-updates" },
      { label: "reason", value: "amount > $10k" },
    ],
  },
  {
    title: "Approval in Slack",
    description:
      "When policy requires approval, a message is posted to Slack. Humans approve or deny with one click.",
    icon: MessageSquare,
    rows: [
      { label: "channel", value: "#approvals" },
      { label: "agent", value: "sales-copilot" },
      { label: "action", value: "update_deal → $42k" },
    ],
    buttons: true,
  },
  {
    title: "Execute & receipt",
    description:
      "On allow or after approval, the connector executes. A signed, append-only receipt is written for every decision.",
    icon: FileCheck,
    rows: [
      { label: "receipt", value: "rct_8f3a…e91d" },
      { label: "decision", value: "approved" },
      { label: "signature", value: "hmac-sha256:9c1f…" },
      { label: "verified", value: "true" },
    ],
  },
] as const;

const transition = { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const };
const borderClass = "border-white/[0.20]";

export function HowItWorksSection() {
  const reduceMotion = useReducedMotion() ?? false;

  const fadeIn = {
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-80px" },
    transition,
  };

  const staggerItem = {
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  };

  const pair = (a: number, b: number) => [steps[a], steps[b]] as const;

  return (
    <section
      className="relative overflow-hidden bg-neutral-950 py-section-mobile lg:py-section"
      aria-labelledby="how-it-works-heading"
    >
      <Container size="wide" className="relative z-10">
        {/* ── Outer grid wrapper ── */}
        <div className={cn("border border-dashed rounded-sm", borderClass)}>

          {/* ── Row: Section header (full width) ── */}
          <motion.header
            {...fadeIn}
            className="text-center px-6 sm:px-10 py-16 lg:py-24"
          >
            <div className="flex justify-center mb-6">
              <span className="inline-flex items-center gap-2 rounded-md border border-white/[0.12] bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-neutral-400">
                <span
                  className="h-2 w-2 rounded-sm"
                  style={{ backgroundColor: "var(--color-brand)" }}
                />
                How it works
              </span>
            </div>
            <h2
              id="how-it-works-heading"
              className="font-display font-bold text-white text-3xl sm:text-4xl lg:text-5xl leading-tight max-w-3xl mx-auto"
            >
              From request to receipt,{" "}
              <span className="text-neutral-500">in four steps</span>
            </h2>
            <p className="mt-5 text-base sm:text-lg text-neutral-500 leading-relaxed max-w-2xl mx-auto">
              A policy-first pipeline that turns agent intent into controlled
              execution and cryptographic proof.
            </p>
          </motion.header>

          {/* ── Row pair 1: Steps 1 & 2 ── */}
          {/* Illustration cells */}
          <div className={cn("grid grid-cols-1 md:grid-cols-2 border-t border-dashed", borderClass)}>
            {pair(0, 1).map((step, i) => (
              <motion.div
                key={step.title}
                {...staggerItem}
                className={cn(
                  "relative p-6 sm:p-8 lg:p-10 min-h-[280px] flex flex-col justify-end",
                  i === 0 && cn("md:border-r border-dashed", borderClass)
                )}
              >
                {/* Step badge */}
                <div className="absolute top-6 left-6 sm:top-8 sm:left-8 lg:top-10 lg:left-10 flex items-center gap-2.5">
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold"
                    style={{
                      backgroundColor: "var(--color-brand)",
                      color: "var(--color-brand-foreground)",
                    }}
                  >
                    {i + 1}
                  </span>
                  <step.icon className="h-4 w-4 text-white/25" />
                </div>

                {/* Mini UI rows */}
                <div className="space-y-2 mt-14">
                  {step.rows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3"
                    >
                      <span className="text-xs text-white/30 font-medium">{row.label}</span>
                      <span className="text-sm font-mono text-white/75">{row.value}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Title + description cells */}
          <div className={cn("grid grid-cols-1 md:grid-cols-2 border-t border-dashed", borderClass)}>
            {pair(0, 1).map((step, i) => (
              <div
                key={step.title + "-text"}
                className={cn(
                  "px-6 sm:px-8 lg:px-10 py-8",
                  i === 0 && cn("md:border-r border-dashed", borderClass)
                )}
              >
                <h3 className="text-xl font-semibold text-white">{step.title}</h3>
                <p className="mt-2.5 text-sm text-neutral-500 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>

          {/* ── Row pair 2: Steps 3 & 4 ── */}
          {/* Illustration cells */}
          <div className={cn("grid grid-cols-1 md:grid-cols-2 border-t border-dashed", borderClass)}>
            {pair(2, 3).map((step, i) => (
              <motion.div
                key={step.title}
                {...staggerItem}
                className={cn(
                  "relative p-6 sm:p-8 lg:p-10 min-h-[280px] flex flex-col justify-end",
                  i === 0 && cn("md:border-r border-dashed", borderClass)
                )}
              >
                {/* Step badge */}
                <div className="absolute top-6 left-6 sm:top-8 sm:left-8 lg:top-10 lg:left-10 flex items-center gap-2.5">
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold"
                    style={{
                      backgroundColor: "var(--color-brand)",
                      color: "var(--color-brand-foreground)",
                    }}
                  >
                    {i + 3}
                  </span>
                  <step.icon className="h-4 w-4 text-white/25" />
                </div>

                {/* Mini UI rows */}
                <div className="space-y-2 mt-14">
                  {step.rows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3"
                    >
                      <span className="text-xs text-white/30 font-medium">{row.label}</span>
                      <span className="text-sm font-mono text-white/75">{row.value}</span>
                    </div>
                  ))}
                  {"buttons" in step && step.buttons && (
                    <div className="flex gap-2.5 pt-1">
                      <div className="flex-1 flex items-center justify-center rounded-xl border border-orange-500/20 bg-orange-500/10 px-3 py-2.5">
                        <span className="text-xs font-semibold text-orange-400">Approve</span>
                      </div>
                      <div className="flex-1 flex items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2.5">
                        <span className="text-xs font-semibold text-red-400">Deny</span>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Title + description cells */}
          <div className={cn("grid grid-cols-1 md:grid-cols-2 border-t border-dashed", borderClass)}>
            {pair(2, 3).map((step, i) => (
              <div
                key={step.title + "-text"}
                className={cn(
                  "px-6 sm:px-8 lg:px-10 py-8",
                  i === 0 && cn("md:border-r border-dashed", borderClass)
                )}
              >
                <h3 className="text-xl font-semibold text-white">{step.title}</h3>
                <p className="mt-2.5 text-sm text-neutral-500 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
