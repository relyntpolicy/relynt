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
      className="relative overflow-hidden bg-[#F6F4EF] py-section-mobile lg:py-section border-t border-neutral-200/60"
      aria-labelledby="how-it-works-heading"
    >
      {/* Background glow + grid */}
      <div className="absolute inset-0 -z-10" aria-hidden>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_15%,rgba(16,185,129,0.12),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(59,130,246,0.08),transparent_45%)]" />
        <svg className="absolute inset-0 h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="hiw-grid" width="36" height="36" patternUnits="userSpaceOnUse">
              <path d="M 36 0 L 0 0 0 36" fill="none" stroke="#e7e5df" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hiw-grid)" opacity={0.35} />
        </svg>
      </div>
      <Container size="wide" className="relative z-10">
        {/* Section header */}
        <motion.header {...fadeIn} className="max-w-3xl mb-12 lg:mb-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-600">
            How it works
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
          </span>
          <h2
            id="how-it-works-heading"
            className="mt-5 font-display font-bold text-neutral-900 text-3xl sm:text-4xl lg:text-5xl leading-tight"
          >
            From request to receipt in four steps
          </h2>
          <p className="mt-4 text-base sm:text-lg text-neutral-600 leading-relaxed">
            A policy-first pipeline that turns agent intent into controlled execution and
            cryptographic receipts.
          </p>
        </motion.header>

        {/* Card with background image — pipeline + sample request only */}
        <div
          className={cn(
            "relative rounded-3xl overflow-hidden",
            "bg-cover bg-center bg-no-repeat"
          )}
          style={{ backgroundImage: "url(/images/nature5.jpeg)" }}
        >
          <div
            className="absolute inset-0 bg-neutral-900/60 backdrop-blur-[2px]"
            aria-hidden
          />
          {/* Subtle grain overlay — SVG noise, low opacity, no quality loss */}
          <div
            className="absolute inset-0 z-[1] pointer-events-none opacity-[0.12] mix-blend-overlay"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
              backgroundRepeat: "repeat",
            }}
            aria-hidden
          />
          <div className="relative z-10 p-8 sm:p-10 lg:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-16 items-start">
              {/* Steps */}
              <motion.div {...staggerContainer}>
            <div className="relative">
              <div className="absolute left-4 top-2 bottom-2 w-px bg-neutral-200/80 lg:left-5" aria-hidden />
              <div className="space-y-6">
                {steps.map((step) => (
                  <motion.article
                    key={step.number}
                    {...staggerItem}
                    className="relative pl-12 lg:pl-14"
                  >
                    <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-sm">
                      <span className="text-sm font-semibold text-neutral-700">
                        {step.number}
                      </span>
                    </div>
                    <div className="rounded-2xl border border-neutral-200/90 bg-white/95 p-6 shadow-sm">
                      <div className="flex items-center justify-between gap-4">
                        <h3 className="font-semibold text-neutral-900 text-base">
                          {step.title}
                        </h3>
                        <span className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                          step {step.number}
                        </span>
                      </div>
                      <p className="mt-3 text-sm text-neutral-600 leading-relaxed">
                        {step.description}
                      </p>
                      <div className="mt-4 flex items-center gap-2 text-xs text-neutral-500">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-neutral-200 bg-white">
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                        Policy signals propagate to the next stage
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Sample request */}
          <motion.div
            {...fadeIn}
            transition={{ ...transition, delay: 0.1 }}
          >
            <div className="rounded-3xl border border-neutral-200/90 bg-white/95 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100 bg-neutral-50/80">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Sample request
                </span>
                <span className="rounded-full border border-emerald-200/70 bg-emerald-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                  signed receipt
                </span>
              </div>
              <div className="p-6">
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                    policy: allow
                  </span>
                  <span className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                    approval: optional
                  </span>
                  <span className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                    receipt: hmac
                  </span>
                </div>
                <pre className="text-[13px] font-mono text-neutral-600 leading-relaxed overflow-x-auto bg-neutral-50/60 rounded-2xl border border-neutral-200 p-4">
                  <code>{JSON.stringify(sampleRequest, null, 2)}</code>
                </pre>
              </div>
            </div>
          </motion.div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
