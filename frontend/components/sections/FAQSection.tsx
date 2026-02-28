"use client";

import { useState, useRef, useEffect } from "react";
import { Plus } from "lucide-react";
import { motion, useInView } from "framer-motion";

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
    question: "What systems do you support?",
    answer:
      "We start with CRM and ticketing write actions because they are high frequency and high impact. The gateway model extends to any internal API or system of record that agents can write to.",
  },
  {
    question: "What data does Relynt store?",
    answer:
      "Relynt stores policy configuration, approval decisions, and receipts. Receipts can be configured to store hashes only for sensitive fields, so you can prove what happened without storing raw payloads.",
  },
  {
    question: "What happens if Slack is not configured?",
    answer:
      "If a policy requires approval and Slack is not configured, Relynt blocks the request and returns a clear error. You can still allow low-risk actions that do not require approvals.",
  },
];

function FAQItem({
  item,
  isOpen,
  onToggle,
  index,
  inView,
}: {
  item: (typeof faqItems)[number];
  isOpen: boolean;
  onToggle: () => void;
  index: number;
  inView: boolean;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [maxHeight, setMaxHeight] = useState(0);

  useEffect(() => {
    if (contentRef.current) {
      setMaxHeight(contentRef.current.scrollHeight);
    }
  }, [item.answer]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: 0.1 + index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className="group border-b-0"
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors"
      >
        <span className={`text-sm font-semibold leading-relaxed transition-colors duration-300 ${isOpen ? "text-accent" : "text-foreground/80 group-hover:text-foreground"}`}>
          {item.question}
        </span>
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-all duration-300"
          style={{
            background: isOpen ? "oklch(0.65 0.12 55 / 0.15)" : "oklch(0.12 0.01 50 / 0.5)",
            backdropFilter: "blur(8px)",
            border: `1px solid ${isOpen ? "oklch(0.65 0.12 55 / 0.25)" : "oklch(1 0.01 55 / 0.08)"}`,
            boxShadow: isOpen ? "inset 0 0.5px 0 oklch(1 0 0 / 0.06), 0 0 12px oklch(0.65 0.12 55 / 0.1)" : "inset 0 0.5px 0 oklch(1 0 0 / 0.04)",
          }}
        >
          <Plus
            className={`h-3.5 w-3.5 transition-all duration-300 ${isOpen ? "rotate-45 text-accent" : "text-muted-foreground"}`}
            strokeWidth={2}
          />
        </span>
      </button>
      <div
        ref={contentRef}
        className="overflow-hidden transition-all duration-400 ease-out"
        style={{
          maxHeight: isOpen ? `${maxHeight}px` : "0px",
          opacity: isOpen ? 1 : 0,
          paddingBottom: isOpen ? "1.25rem" : "0",
        }}
      >
        <p className="text-sm text-muted-foreground leading-relaxed pr-10">
          {item.answer}
        </p>
      </div>
      <div className="glass-divider" />
    </motion.div>
  );
}

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.1 });

  const leftItems = faqItems.slice(0, 4);
  const rightItems = faqItems.slice(4);

  return (
    <section ref={sectionRef} className="relative py-24 lg:py-32 overflow-hidden">
      {/* Ambient background gradient */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div
          className="fx-ambient-float-alt absolute w-[450px] h-[450px] rounded-full"
          style={{
            bottom: "10%",
            left: "-10%",
            background: "radial-gradient(circle, oklch(0.65 0.12 55 / 0.03) 0%, transparent 70%)",
            filter: "blur(45px)",
          }}
        />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <p className="text-xs font-mono uppercase tracking-widest text-accent/60 mb-4">
            FAQ
          </p>
          <h2 className="text-3xl lg:text-4xl font-semibold tracking-tight mb-6 text-balance">
            Common questions.
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Everything you need to know about how Relynt governs AI agent write
            actions.
          </p>
        </motion.div>

        {/* Two-column FAQ grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 lg:gap-x-20">
          <div>
            {leftItems.map((item, i) => (
              <FAQItem
                key={i}
                item={item}
                isOpen={openIndex === i}
                onToggle={() => setOpenIndex(openIndex === i ? null : i)}
                index={i}
                inView={inView}
              />
            ))}
          </div>
          <div>
            {rightItems.map((item, i) => {
              const globalIndex = i + 4;
              return (
                <FAQItem
                  key={globalIndex}
                  item={item}
                  isOpen={openIndex === globalIndex}
                  onToggle={() => setOpenIndex(openIndex === globalIndex ? null : globalIndex)}
                  index={globalIndex}
                  inView={inView}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
