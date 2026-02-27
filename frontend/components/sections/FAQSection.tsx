"use client";

import { useState, useRef, useEffect } from "react";
import { Plus } from "lucide-react";
import { AsciiTorus } from "@/components/landing/ascii-torus";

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
}: {
  item: (typeof faqItems)[number];
  isOpen: boolean;
  onToggle: () => void;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [maxHeight, setMaxHeight] = useState(0);

  useEffect(() => {
    if (contentRef.current) {
      setMaxHeight(contentRef.current.scrollHeight);
    }
  }, [item.answer]);

  return (
    <div className="border-b border-border group">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors"
      >
        <span
          className={`text-sm font-semibold leading-relaxed transition-colors duration-300 ${
            isOpen ? "text-primary" : "text-foreground"
          }`}
        >
          {item.question}
        </span>
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
            isOpen
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-muted-foreground"
          }`}
        >
          <Plus
            className={`h-3.5 w-3.5 fx-accordion-icon ${isOpen ? "is-open" : ""}`}
            strokeWidth={2.5}
          />
        </span>
      </button>
      <div
        ref={contentRef}
        className="fx-accordion-content"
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
    </div>
  );
}

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const leftItems = faqItems.slice(0, 4);
  const rightItems = faqItems.slice(4);

  return (
    <section ref={sectionRef} className="relative py-32 bg-muted/30 overflow-hidden">
      {/* ASCII Torus Background */}
      <div className="absolute right-0 bottom-0 opacity-5 pointer-events-none">
        <AsciiTorus className="w-[500px] h-[450px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div
          className={`text-center max-w-3xl mx-auto mb-16 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <p className="text-sm font-mono text-primary mb-4">{"// FAQ"}</p>
          <h2 className="text-4xl lg:text-5xl font-heading font-semibold tracking-tight mb-6 text-balance">
            Common questions.
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Everything you need to know about how Relynt governs AI agent write actions.
          </p>
        </div>

        {/* Two-column FAQ grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 lg:gap-x-20">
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
        </div>
      </div>
    </section>
  );
}
