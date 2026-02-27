"use client";

import { useEffect, useState, useRef } from "react";
import { AsciiDna } from "@/components/landing/ascii-dna";

const features = [
  {
    title: "Agent Identity",
    description: "Every request is tied to a verifiable agent_id and instance_id. Track which agent instance made each request.",
    ascii: `  ╔═══╗
  ║ @ ║
  ╚═══╝`,
    accentColor: "oklch(0.7 0.18 170)",
  },
  {
    title: "Policy Evaluation",
    description: "Versioned policy rules run before every write. Action match, resource patterns, deny fields, thresholds.",
    ascii: `  ┌───┐
  │ P │
  └───┘`,
    accentColor: "oklch(0.65 0.15 150)",
  },
  {
    title: "Slack Approvals",
    description: "High-risk actions are routed to your Slack channel. Approve or deny with one click.",
    ascii: `  ╭───╮
  │ # │
  ╰───╯`,
    accentColor: "oklch(0.6 0.12 200)",
  },
  {
    title: "Signed Receipts",
    description: "HMAC-SHA256 signed, append-only receipt for every decision. Tamper-evident audit log.",
    ascii: `  [===]
  [===]`,
    accentColor: "oklch(0.7 0.18 170)",
  },
  {
    title: "Connector Execution",
    description: "Allowed actions execute via configurable HTTP connector. Response hashes stored on receipts.",
    ascii: `  ◉─◉─◉
  │ │ │`,
    accentColor: "oklch(0.65 0.15 150)",
  },
  {
    title: "Receipt Verification",
    description: "Verify any receipt cryptographically. Prove what happened, when, and who approved it.",
    ascii: `  ▪ ▪ ▪
  ▪ ▪ ▪`,
    accentColor: "oklch(0.6 0.12 200)",
  },
];

function FeatureCard({
  feature,
  index,
  isVisible,
}: {
  feature: (typeof features)[0];
  index: number;
  isVisible: boolean;
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className={`bg-card rounded-xl p-6 border border-border card-shadow transition-all duration-600 hover:border-primary/50 ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
      }`}
      style={{ transitionDelay: `${index * 80}ms` }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* ASCII icon with pulse on hover */}
      <div className="font-mono text-sm text-primary mb-4 leading-tight h-12 flex items-center whitespace-pre relative">
        <span
          className="transition-transform duration-300"
          style={{ transform: isHovered ? "scale(1.15)" : "scale(1)" }}
        >
          {feature.ascii}
        </span>
        {/* Glow dot behind icon */}
        <div
          className="absolute -left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full transition-opacity duration-400 pointer-events-none"
          style={{
            background: `radial-gradient(circle, ${feature.accentColor.replace(")", " / 0.2)")}, transparent 70%)`,
            opacity: isHovered ? 1 : 0,
          }}
        />
      </div>

      <h3 className="font-semibold mb-2">{feature.title}</h3>
      <p className="text-sm text-muted-foreground">{feature.description}</p>

      {/* Bottom accent bar that animates in on hover */}
      <div className="mt-4 h-0.5 rounded-full overflow-hidden bg-border">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: isHovered ? "100%" : "0%",
            background: `linear-gradient(90deg, ${feature.accentColor}, transparent)`,
          }}
        />
      </div>
    </div>
  );
}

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
            <FeatureCard
              key={feature.title}
              feature={feature}
              index={index}
              isVisible={isVisible}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
