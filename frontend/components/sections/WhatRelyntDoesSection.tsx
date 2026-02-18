"use client";

import { useEffect, useState, useRef } from "react";
import { AsciiDna } from "@/components/landing/ascii-dna";

const features = [
  {
    title: "Agent Identity",
    description: "Every request is tied to a verifiable agent_id and instance_id. Track which agent instance made each request.",
    ascii: `  ╔═══╗
  ║ @ ║
  ╚═══╝`
  },
  {
    title: "Policy Evaluation",
    description: "Versioned policy rules run before every write. Action match, resource patterns, deny fields, thresholds.",
    ascii: `  ┌───┐
  │ P │
  └───┘`
  },
  {
    title: "Slack Approvals",
    description: "High-risk actions are routed to your Slack channel. Approve or deny with one click.",
    ascii: `  ╭───╮
  │ # │
  ╰───╯`
  },
  {
    title: "Signed Receipts",
    description: "HMAC-SHA256 signed, append-only receipt for every decision. Tamper-evident audit log.",
    ascii: `  [===]
  [===]`
  },
  {
    title: "Connector Execution",
    description: "Allowed actions execute via configurable HTTP connector. Response hashes stored on receipts.",
    ascii: `  ◉─◉─◉
  │ │ │`
  },
  {
    title: "Receipt Verification",
    description: "Verify any receipt cryptographically. Prove what happened, when, and who approved it.",
    ascii: `  ▪ ▪ ▪
  ▪ ▪ ▪`
  },
];

export function WhatRelyntDoesSection() {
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

  return (
    <section ref={sectionRef} className="relative py-32 bg-secondary/30 overflow-hidden">
      {/* ASCII DNA Background */}
      <div className="absolute right-0 top-1/2 -translate-y-1/2 opacity-5 pointer-events-none">
        <AsciiDna className="w-[600px] h-[500px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div
          className={`text-center max-w-3xl mx-auto mb-16 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <p className="text-sm font-mono text-primary mb-4">{"// THE SOLUTION"}</p>
          <h2 className="text-4xl lg:text-5xl font-heading font-semibold tracking-tight mb-6 text-balance">
            What Relynt does.
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            A policy-first gateway that turns agent intent into controlled,
            auditable actions. Every write is evaluated, authorized, and receipted.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className={`bg-card rounded-xl p-6 border border-border card-shadow transition-all duration-500 hover:border-primary/50 ${
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
              }`}
              style={{ transitionDelay: `${index * 50}ms` }}
            >
              <div className="font-mono text-sm text-primary mb-4 leading-tight h-12 flex items-center whitespace-pre">
                {feature.ascii}
              </div>

              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
