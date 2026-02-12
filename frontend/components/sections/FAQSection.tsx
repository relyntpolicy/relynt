"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";
import { HelpCircle, Plus, X } from "lucide-react";

const faqItems = [
  {
    question: "How does Relynt authenticate AI agents?",
    answer:
      "Every agent is issued a unique credential (hashed, rotatable, revocable). Agents authenticate via Bearer token in the Authorization header. Each request also carries an agent_id and instance_id for full traceability.",
  },
  {
    question: "What systems can Relynt connect to?",
    answer:
      "Relynt uses a generic HTTP connector model. Any system with an HTTP API can be configured declaratively — CRM, ticketing, ERP, and more. In v0 we focus on CRM and ticketing integrations.",
  },
  {
    question: "How are receipts signed and verified?",
    answer:
      "Every receipt is signed using HMAC-SHA256. The receipt includes a request hash (SHA-256 of the canonical request body) and a response hash. You can verify any receipt through the /v1/receipts/:id/verify endpoint.",
  },
  {
    question: "What happens if an approval times out?",
    answer:
      "Pending approvals remain in the pending_approval state until a human acts on them in Slack. The original receipt records the pending state, and a second receipt is created when the decision is made.",
  },
  {
    question: "Does Relynt store sensitive payload data?",
    answer:
      "Relynt hashes sensitive fields rather than storing them in plaintext. Authorization headers and connector secrets are never stored or logged. Receipt payloads use SHA-256 hashes for compliance without exposure.",
  },
  {
    question: "How do I configure policies?",
    answer:
      "Policies are versioned JSON rules configured through the dashboard. They support action matching, resource patterns with wildcards, amount thresholds, stage-based approval requirements, and field-level deny rules.",
  },
  {
    question: "Can I use Relynt with existing AI agents?",
    answer:
      "Yes. Relynt integrates via a single POST endpoint (/v1/agent-tool-call). Any agent that can make HTTP requests can use Relynt — no SDK required, though we provide helper snippets.",
  },
  {
    question: "What's included in a signed receipt?",
    answer:
      "Each receipt includes: receipt ID, timestamps, organization and agent identity, action and resource, policy version, decision, risk level, request and response hashes, approver identity (when applicable), and an HMAC-SHA256 signature.",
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
