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

  const text = getAscii();

  return (
    <pre
      className="fx-glitch font-mono text-xs text-primary leading-tight whitespace-pre"
      data-text={text}
    >
      {text}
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
      className={`group relative rounded-xl p-8 card-shadow transition-all duration-700 hover:border-primary/50 bg-transparent border-0 fx-float-card ${
        isVisible ? "opacity-100 translate-y-0 is-visible" : "opacity-0 translate-y-8"
      }`}
      style={{ transitionDelay: `${index * 150}ms` }}
    >
      <div className="mb-6 h-20 flex items-center">
        <AnimatedAscii animationKey={problem.animationKey} />
      </div>

      <h3 className="text-lg font-semibold mb-2">{problem.title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {problem.description}
      </p>

      {/* Subtle bottom accent line */}
      <div
        className="absolute bottom-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent transition-opacity duration-500"
        style={{ opacity: isVisible ? 1 : 0, transitionDelay: `${index * 150 + 400}ms` }}
      />
    </div>
  );
}

/* Animated connecting lines between cards */
function ConnectingLines({ visible }: { visible: boolean }) {
  return (
    <div className="hidden md:block absolute inset-0 pointer-events-none" aria-hidden>
      {/* Line between card 1 and 2 */}
      <div
        className={`fx-connect-line ${visible ? "is-visible" : ""}`}
        style={{ left: "33.33%", width: "4%", top: "50%", transitionDelay: "600ms" }}
      />
      {/* Line between card 2 and 3 */}
      <div
        className={`fx-connect-line ${visible ? "is-visible" : ""}`}
        style={{ left: "66.33%", width: "4%", top: "50%", transitionDelay: "900ms" }}
      />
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

        {/* Problems Grid with connecting lines */}
        <div className="relative">
          <ConnectingLines visible={isVisible} />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {problems.map((problem, index) => (
              <ProblemCard key={problem.title} problem={problem} index={index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
