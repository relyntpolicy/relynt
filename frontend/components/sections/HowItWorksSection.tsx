"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";

const steps = [
  {
    number: 1,
    title: "Agent sends structured request",
    description:
      "The AI agent calls Relynt with a canonical payload: agent identity, action, resource, and optional payload.",
  },
  {
    number: 2,
    title: "Policy evaluated",
    description:
      "Relynt evaluates the request against your policy rules. Outcome is allow, deny, or pending_approval.",
  },
  {
    number: 3,
    title: "Approval (optional) in Slack",
    description:
      "When policy requires approval, a message is posted to your Slack channel. Humans approve or deny with one click.",
  },
  {
    number: 4,
    title: "Execute via connector and write signed receipt",
    description:
      "On allow (or after approval), the connector runs the tool call. A signed receipt is written for every decision.",
  },
] as const;

const sampleRequest = {
  agent_id: "sales-copilot",
  instance_id: "inst_abc123",
  action: "update_deal",
  resource: "crm:deal:456",
  payload: { stage: "closed_won", amount: 50000 },
};

const transition = { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const };

export function HowItWorksSection() {
  const reduceMotion = useReducedMotion() ?? false;

  const fadeIn = {
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-80px" },
    transition,
  };

  const staggerContainer = {
    initial: {},
    whileInView: {
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.08,
      },
    },
    viewport: { once: true, margin: "-80px" },
  };

  const staggerItem = {
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 },
    whileInView: { opacity: 1, y: 0 },
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] },
  };

  return (
    <section
      className="relative overflow-hidden bg-neutral-950 py-section-mobile lg:py-section border-t border-white/[0.04]"
      aria-labelledby="how-it-works-heading"
    >
      {/* Ambient background glows */}
      <div className="absolute inset-0" aria-hidden>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_25%_60%,rgba(251,146,60,0.04),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_50%_at_80%_30%,rgba(251,146,60,0.03),transparent_60%)]" />
      </div>

      <Container size="wide" className="relative z-10">
        {/* Section header */}
        <motion.header {...fadeIn} className="max-w-3xl mb-12 lg:mb-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">
            How it works
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden />
          </span>
          <h2
            id="how-it-works-heading"
            className="mt-5 font-display font-bold text-white text-3xl sm:text-4xl lg:text-5xl leading-tight"
          >
            From request to receipt in four steps
          </h2>
          <p className="mt-4 text-base sm:text-lg text-neutral-400 leading-relaxed">
            A policy-first pipeline that turns agent intent into controlled execution and
            cryptographic receipts.
          </p>
        </motion.header>

        {/* Two-column content */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-16 items-start">
          {/* Steps — vertical timeline */}
          <motion.div {...staggerContainer}>
            <div className="relative">
              {/* Connecting line */}
              <div className="absolute left-5 top-5 bottom-5 w-px bg-gradient-to-b from-amber-500/30 via-white/[0.06] to-transparent" aria-hidden />
              <div className="space-y-8">
                {steps.map((step) => (
                  <motion.article
                    key={step.number}
                    {...staggerItem}
                    className="relative pl-14"
                  >
                    {/* Step number circle */}
                    <div
                      className={cn(
                        "absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full",
                        "border border-white/[0.08] bg-neutral-950",
                        step.number === 1 && "border-amber-500/40 shadow-[0_0_12px_rgba(251,146,60,0.15)]"
                      )}
                    >
                      <span className={cn(
                        "text-sm font-semibold",
                        step.number === 1 ? "text-amber-400" : "text-neutral-500"
                      )}>
                        {step.number}
                      </span>
                    </div>

                    {/* Step content */}
                    <div>
                      <h3 className="font-semibold text-white text-base">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm text-neutral-400 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </motion.article>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Sample request panel */}
          <motion.div
            {...fadeIn}
            transition={{ ...transition, delay: 0.1 }}
            className="lg:sticky lg:top-32"
          >
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden">
              {/* Panel header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                    Sample request
                  </span>
                </div>
                <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                  signed receipt
                </span>
              </div>

              {/* Tags */}
              <div className="px-6 pt-5 flex flex-wrap gap-2">
                {["policy: allow", "approval: optional", "receipt: hmac"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/[0.06] bg-white/[0.03] px-3 py-1 text-[11px] font-medium text-neutral-500"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Code block */}
              <div className="p-6">
                <pre className="text-[13px] font-mono text-neutral-300 leading-relaxed overflow-x-auto bg-neutral-950/60 rounded-xl border border-white/[0.04] p-5">
                  <code>{JSON.stringify(sampleRequest, null, 2)}</code>
                </pre>
              </div>

              {/* Flow indicator */}
              <div className="px-6 pb-5 flex items-center gap-3">
                {["Request", "Policy", "Approve", "Execute", "Receipt"].map((label, i, arr) => (
                  <React.Fragment key={label}>
                    <span className={cn(
                      "text-[10px] font-semibold uppercase tracking-wider",
                      i === 4 ? "text-amber-400" : "text-neutral-600"
                    )}>
                      {label}
                    </span>
                    {i < arr.length - 1 && (
                      <ArrowRight className="h-3 w-3 text-neutral-700 shrink-0" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
