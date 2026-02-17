"use client";

import { useEffect, useRef, useState, useCallback } from "react";

const asciiAnimations = {
  unmonitored: (frame: number) => {
    const states = ["!", "!!", "!!!", "!!"];
    const s = states[frame % states.length];
    return `  ┌───────┐
  │ ${s.padEnd(5)}│
  │ ??? ? │
  │ x x x │
  └───────┘`;
  },
  invisible: (frame: number) => {
    const bars = ["░", "▒", "▓", "▒"];
    const b = bars[frame % bars.length];
    return `  ┌─────┐
  │${b}${b}${b}${b}${b}│
  │ ??? │
  └─────┘`;
  },
  compliance: (frame: number) => {
    const lock = ["◈", "◇", "◆", "◇"];
    const l = lock[frame % lock.length];
    return `   ╔═══╗
   ║ ${l} ║
  ┌╨───╨┐
  │ ??? │
  └─────┘`;
  },
};

const problems = [
  {
    title: "Unchecked Agent Actions",
    description:
      "AI agents execute write operations directly against production systems. No policy evaluation. No human oversight. No audit trail.",
    animationKey: "unmonitored" as const,
  },
  {
    title: "Invisible Risk Exposure",
    description:
      "High-value transactions, sensitive data modifications, and irreversible actions happen without visibility into what agents are doing.",
    animationKey: "invisible" as const,
  },
  {
    title: "Compliance Blind Spots",
    description:
      "When regulators ask for proof of authorization and decision lineage, there's no cryptographic evidence to provide.",
    animationKey: "compliance" as const,
  },
];

function AnimatedAscii({ animationKey }: { animationKey: keyof typeof asciiAnimations }) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setFrame((f) => f + 1);
    }, 400);
    return () => clearInterval(interval);
  }, []);

  const getAscii = useCallback(() => {
    return asciiAnimations[animationKey](frame);
  }, [animationKey, frame]);

  return (
    <pre className="font-mono text-xs text-primary leading-tight whitespace-pre">
      {getAscii()}
    </pre>
  );
}

function ProblemCard({
  problem,
  index,
}: {
  problem: (typeof problems)[0];
  index: number;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.2 }
    );

    if (cardRef.current) observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={cardRef}
      className={`group relative rounded-xl p-8 card-shadow transition-all duration-700 hover:border-primary/50 bg-transparent border-0 ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      }`}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <div className="mb-6 h-20 flex items-center">
        <AnimatedAscii animationKey={problem.animationKey} />
      </div>

      <h3 className="text-lg font-semibold mb-2">{problem.title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {problem.description}
      </p>
    </div>
  );
}

export function ProblemsSection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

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
    <section
      id="features"
      ref={sectionRef}
      className="relative py-32 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-20">
          <p className="text-sm font-mono text-primary mb-3">{"// THE PROBLEM"}</p>
          <h2
            className={`text-3xl lg:text-5xl font-heading font-semibold tracking-tight mb-6 transition-all duration-700 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <span className="text-balance">AI agents are powerful.</span>
            <br />
            <span className="text-muted-foreground text-balance">But power without governance is liability.</span>
          </h2>
          <p
            className={`text-lg text-muted-foreground leading-relaxed max-w-lg transition-all duration-700 delay-100 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            Without a gateway, agents write directly to production systems.
            No policy. No approval. No receipt. No proof.
          </p>
        </div>

        {/* Problems Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {problems.map((problem, index) => (
            <ProblemCard key={problem.title} problem={problem} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
