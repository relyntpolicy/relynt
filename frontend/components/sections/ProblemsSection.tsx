"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

const problems = [
  {
    title: "Unchecked Agent Actions",
    description:
      "AI agents execute write operations directly against production systems. No policy evaluation. No human oversight. No audit trail.",
    stat: { value: "88%", label: "of AI incidents from uncontrolled writes" },
  },
  {
    title: "Invisible Risk Exposure",
    description:
      "High-value transactions, sensitive data modifications, and irreversible actions happen without visibility into what agents are doing.",
    stat: { value: "3.2x", label: "risk increase without write controls" },
  },
  {
    title: "Compliance Blind Spots",
    description:
      "When regulators ask for proof of authorization and decision lineage, there's no cryptographic evidence to provide.",
    stat: { value: "67%", label: "of orgs fail agent audit readiness" },
  },
];

export function ProblemsSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.15 });

  return (
    <section
      id="features"
      ref={sectionRef}
      className="relative py-24 lg:py-32 overflow-hidden"
    >
      {/* Ambient background gradient */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div
          className="fx-ambient-float-alt absolute w-[500px] h-[500px] rounded-full"
          style={{
            top: "10%",
            right: "-10%",
            background: "radial-gradient(circle, oklch(0.55 0.22 25 / 0.04) 0%, transparent 70%)",
            filter: "blur(50px)",
          }}
        />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-16 lg:mb-20">
          <motion.p
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ duration: 0.5 }}
            className="text-xs font-mono uppercase tracking-widest text-accent/60 mb-4"
          >
            The problem
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.1, ease }}
            className="text-3xl lg:text-4xl font-semibold tracking-tight mb-6"
          >
            <span className="text-balance">AI agents are powerful.</span>
            <br />
            <span className="text-muted-foreground text-balance">
              But power without governance is liability.
            </span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2, ease }}
            className="text-lg text-muted-foreground leading-relaxed max-w-lg"
          >
            Without a gateway, agents write directly to production systems. No
            policy. No approval. No receipt. No proof.
          </motion.p>
        </div>

        {/* Problems Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
          {problems.map((problem, index) => (
            <motion.div
              key={problem.title}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 + index * 0.15, ease }}
              className="glass-card glass-glow fx-glass-hover rounded-xl p-6 lg:p-7 flex flex-col"
            >
              {/* Title */}
              <h3 className="text-lg font-semibold mb-2 text-foreground/90">
                {problem.title}
              </h3>

              {/* Description */}
              <p className="text-sm text-muted-foreground leading-relaxed mb-6 flex-1">
                {problem.description}
              </p>

              {/* Stat */}
              <div className="glass-divider mt-5 mb-0" />
              <div
                className="pt-5 flex items-baseline gap-3"
              >
                <span
                  className="text-4xl lg:text-[2.75rem] font-semibold tracking-tight text-accent"
                  style={{ textShadow: "0 0 24px oklch(0.65 0.12 55 / 0.25)" }}
                >
                  {problem.stat.value}
                </span>
                <span className="text-xs text-muted-foreground/50 leading-tight max-w-[160px]">
                  {problem.stat.label}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
