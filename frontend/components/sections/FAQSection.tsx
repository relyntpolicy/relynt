"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";
import { HelpCircle, Plus, X } from "lucide-react";

const faqItems = [
  {
    question: "What is Relynt?",
    answer:
      "Relynt is a gateway that controls AI agent write actions. Agents send writes to Relynt instead of calling your CRM, ticketing system, or internal APIs directly. Relynt enforces policy, routes high-risk changes for Slack approval, and records a signed receipt for every attempt.",
  },
  {
    question: "How does Relynt integrate with our agents?",
    answer:
      "You add a small call at the point where your agent performs a write. Instead of calling the tool API directly, your agent calls the Relynt gateway with an action, resource, and payload. Relynt returns allow, deny, or pending approval.",
  },
  {
    question: "Do we need to change our agent framework?",
    answer:
      "No. Relynt is framework-agnostic. It sits at the tool execution boundary and works with any agent or workflow system that can make an HTTP request.",
  },
  {
    question: "How do approvals work?",
    answer:
      "When a request is high risk, Relynt sends an approval message to your configured Slack channel with the details and Approve or Deny buttons. If approved, Relynt executes the write. If denied, the write is blocked and the agent receives the decision.",
  },
  {
    question: "What is a signed receipt?",
    answer:
      "A signed receipt is an append-only record of an attempted action. It includes the agent and instance, what was attempted, the policy version used, the decision, the approver when relevant, and hashes of the request and response so the record is tamper-evident.",
  },
  {
    question: "What happens if Slack is not configured?",
    answer:
      "If a policy requires approval and Slack is not configured, Relynt blocks the request and returns a clear error. You can still allow low-risk actions that do not require approvals.",
  },
  {
    question: "What systems do you support?",
    answer:
      "We start with CRM and ticketing write actions because they are high frequency and high impact. The gateway model extends to any internal API or system of record that agents can write to.",
  },
  {
    question: "What data does Relynt store?",
    answer:
      "Relynt stores policy configuration, approval decisions, and receipts. Receipts can be configured to store hashes only for sensitive fields, so you can prove what happened without storing raw payloads.",
  },
] as const;

const transition = { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const };

function FAQItem({
  item,
  isOpen,
  onToggle,
}: {
  item: (typeof faqItems)[number];
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border-b border-white/[0.06]">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors"
      >
        <span
          className={cn(
            "text-sm font-semibold leading-relaxed transition-colors",
            isOpen ? "text-[var(--color-brand)]" : "text-white"
          )}
        >
          {item.question}
        </span>
        <span
          className={cn(
            "flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors",
            isOpen
              ? "bg-[var(--color-brand)] text-[var(--color-brand-foreground)]"
              : "bg-white/[0.06] text-neutral-400"
          )}
        >
          {isOpen ? (
            <X className="h-3.5 w-3.5" strokeWidth={2.5} />
          ) : (
            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
          )}
        </span>
      </button>
      <div
        className={cn(
          "overflow-hidden transition-all duration-300 ease-in-out",
          isOpen ? "max-h-48 pb-5" : "max-h-0"
        )}
      >
        <p className="text-sm text-neutral-400 leading-relaxed pr-10">
          {item.answer}
        </p>
      </div>
    </div>
  );
}

export function FAQSection() {
  const reduceMotion = useReducedMotion() ?? false;
  const [openIndex, setOpenIndex] = React.useState<number | null>(null);

  const fadeIn = {
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-80px" },
    transition,
  };

  const leftItems = faqItems.slice(0, 4);
  const rightItems = faqItems.slice(4);

  return (
    <section
      className="relative overflow-hidden bg-neutral-950 py-section-mobile lg:py-section border-t border-white/[0.04]"
      aria-labelledby="faq-heading"
    >
      <Container size="wide" className="relative z-10">
        {/* Section header — centered */}
        <motion.header {...fadeIn} className="text-center max-w-3xl mx-auto mb-14 lg:mb-20">
          <div className="flex justify-center mb-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">
              <HelpCircle className="h-3.5 w-3.5" style={{ color: "var(--color-brand)" }} />
              FAQ
            </span>
          </div>
          <h2
            id="faq-heading"
            className="font-display font-bold text-white text-4xl sm:text-5xl lg:text-6xl leading-tight"
          >
            Common questions
          </h2>
          <p className="mt-5 text-base sm:text-lg text-neutral-400 leading-relaxed max-w-2xl mx-auto">
            Everything you need to know about how Relynt governs AI agent write actions.
          </p>
        </motion.header>

        {/* Two-column FAQ grid */}
        <motion.div
          {...fadeIn}
          transition={{ ...transition, delay: 0.1 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 lg:gap-x-20"
        >
          {/* Left column */}
          <div>
            {leftItems.map((item, i) => (
              <FAQItem
                key={i}
                item={item}
                isOpen={openIndex === i}
                onToggle={() => setOpenIndex(openIndex === i ? null : i)}
              />
            ))}
          </div>

          {/* Right column */}
          <div>
            {rightItems.map((item, i) => {
              const globalIndex = i + 4;
              return (
                <FAQItem
                  key={globalIndex}
                  item={item}
                  isOpen={openIndex === globalIndex}
                  onToggle={() =>
                    setOpenIndex(openIndex === globalIndex ? null : globalIndex)
                  }
                />
              );
            })}
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
