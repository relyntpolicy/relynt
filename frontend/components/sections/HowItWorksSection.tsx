"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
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
        staggerChildren: reduceMotion ? 0 : 0.1,
      },
    },
    viewport: { once: true, margin: "-80px" },
  };

  const staggerItem = {
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 },
    whileInView: { opacity: 1, y: 0 },
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] },
  };

  return (
    <section
      className="relative overflow-hidden bg-neutral-50 py-section-mobile lg:py-section border-t border-neutral-200/80"
      aria-labelledby="how-it-works-heading"
    >
      <Container size="wide" className="relative z-10">
        {/* Section header */}
        <motion.header {...fadeIn} className="max-w-2xl mb-12 lg:mb-16">
          <div className="flex items-center gap-3 mb-4">
            <span className="h-px w-8 bg-neutral-500" aria-hidden />
            <span className="text-xs font-medium uppercase tracking-[0.15em] text-neutral-600">
              How it works
            </span>
          </div>
          <h2
            id="how-it-works-heading"
            className="font-display font-bold text-neutral-900 text-3xl sm:text-4xl lg:text-5xl leading-tight"
          >
            From request to receipt in four steps
          </h2>
        </motion.header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Timeline + steps */}
          <motion.div
            {...staggerContainer}
            className="lg:col-span-8"
          >
            {/* Mobile: vertical timeline */}
            <div className="lg:hidden space-y-0">
              {steps.map((step, index) => (
                <motion.div
                  key={step.number}
                  {...staggerItem}
                  className="relative flex gap-4 pl-10 pb-10 last:pb-0"
                >
                  {/* Vertical line */}
                  {index < steps.length - 1 && (
                    <div
                      className="absolute left-[11px] top-6 bottom-0 w-px bg-neutral-300"
                      aria-hidden
                    />
                  )}
                  {/* Circle */}
                  <div className="absolute left-0 top-0.5 w-6 h-6 rounded-full border-2 border-neutral-400 bg-neutral-50 flex items-center justify-center">
                    <span className="text-xs font-semibold text-neutral-700">
                      {step.number}
                    </span>
                  </div>
                  {/* Content */}
                  <div>
                    <h3 className="font-semibold text-neutral-900 text-base mb-1">
                      {step.title}
                    </h3>
                    <p className="text-sm text-neutral-600 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Desktop: horizontal timeline */}
            <div className="hidden lg:block w-full">
              {/* Connecting line through step circles */}
              <div className="relative flex justify-between mb-8 w-full">
                {steps.map((_, index) => (
                  <div
                    key={index}
                    className="relative z-0 w-6 h-6 rounded-full border-2 border-neutral-400 bg-neutral-50 flex items-center justify-center flex-shrink-0"
                  >
                    <span className="text-xs font-semibold text-neutral-700">
                      {index + 1}
                    </span>
                  </div>
                ))}
                <div
                  className="absolute left-2 right-2 top-1/2 -translate-y-1/2 h-px bg-neutral-300 z-[-1]"
                  aria-hidden
                />
              </div>
              {/* Step titles + descriptions */}
              <div className="grid grid-cols-4 gap-6 -mt-2">
                {steps.map((step) => (
                  <motion.div
                    key={step.number}
                    {...staggerItem}
                    className="min-w-0"
                  >
                    <h3 className="font-semibold text-neutral-900 text-sm mb-2">
                      {step.title}
                    </h3>
                    <p className="text-xs text-neutral-600 leading-relaxed">
                      {step.description}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Sample request card */}
          <motion.div
            {...fadeIn}
            transition={{ ...transition, delay: 0.15 }}
            className="lg:col-span-4"
          >
            <div
              className={cn(
                "rounded-lg border border-neutral-200 bg-white",
                "shadow-sm overflow-hidden"
              )}
            >
              <div className="px-4 py-2.5 border-b border-neutral-200 bg-neutral-100/80">
                <span className="text-xs font-medium uppercase tracking-wider text-neutral-600">
                  Sample request
                </span>
              </div>
              <pre className="p-4 text-xs font-mono text-neutral-700 leading-relaxed overflow-x-auto">
                {JSON.stringify(sampleRequest, null, 2)}
              </pre>
            </div>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}
