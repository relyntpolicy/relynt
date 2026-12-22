"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Row } from "@/components/landing/Frame";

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

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <Row n="10" className="grid lg:grid-cols-[minmax(0,0.36fr)_minmax(0,0.64fr)]">
      <div className="s-pad pb-10 pt-20 lg:pb-32 lg:pt-32">
        <div className="lg:sticky lg:top-28">
          <p className="s-chip">FAQ</p>
          <h2 className="s-h2 mt-6">Common questions.</h2>
          <p className="mt-6 max-w-xs leading-normal text-mute">
            Everything you need to know about how Relynt governs AI agent write
            actions.
          </p>
        </div>
      </div>

      <div className="pb-20 lg:py-32">
        <div data-reveal="block" className="border-t border-rule">
          {faqItems.map((item, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={item.question} className={`border-b border-rule transition-colors ${isOpen ? "bg-sheet" : ""}`}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${i}`}
                  className="group flex w-full items-center gap-5 px-4 py-6 text-left lg:gap-8 lg:px-6"
                >
                  <span aria-hidden className="s-mono w-5 shrink-0 text-faint">{String(i + 1).padStart(2, "0")}</span>
                  <span className="s-h3 flex-1 text-lg lg:text-[1.375rem]">{item.question}</span>
                  <Plus
                    className={`h-4 w-4 shrink-0 transition-transform duration-300 ${isOpen ? "rotate-45 text-signal" : ""}`}
                    strokeWidth={2}
                  />
                </button>
                <div
                  id={`faq-answer-${i}`}
                  className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className={`overflow-hidden ${isOpen ? "" : "invisible"}`}>
                    <p className="max-w-[62ch] pb-7 pl-[3.25rem] pr-10 leading-relaxed text-mute lg:pl-[4.75rem]">{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Row>
  );
}
