"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";
import { HelpCircle, Layers, Lightbulb, AlertTriangle, X, TriangleAlert } from "lucide-react";

const problems = [
  {
    number: "01",
    title: "Unchecked Agent Actions",
    description:
      "AI agents execute write operations directly against production systems. No policy evaluation. No human oversight. No audit trail.",
    icon: HelpCircle,
    iconBg: "brand",
  },
  {
    number: "02",
    title: "Invisible Risk Exposure",
    description:
      "High-value transactions, sensitive data modifications, and irreversible actions happen without visibility into what agents are doing.",
    icon: Layers,
    iconBg: "brand",
  },
  {
    number: "03",
    title: "Compliance Blind Spots",
    description:
      "When regulators ask for proof of authorization and decision lineage, there's no cryptographic evidence to provide.",
    icon: Lightbulb,
    iconBg: "brand",
  },
] as const;

const AGENT_LOG_ROWS = [
  { agent: "sales-copilot", action: "update_deal", resource: "crm:deal:891", risk: "high", policy: false, receipt: false },
  { agent: "support-bot", action: "close_ticket", resource: "ticket:INC-4451", risk: "medium", policy: false, receipt: false },
  { agent: "finance-agent", action: "approve_refund", resource: "txn:ref-2290", risk: "high", policy: false, receipt: false },
  { agent: "sales-copilot", action: "delete_contact", resource: "crm:contact:302", risk: "critical", policy: false, receipt: false },
  { agent: "ops-agent", action: "modify_config", resource: "infra:prod-db", risk: "critical", policy: false, receipt: false },
] as const;

const transition = { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const };

export function ProblemsSection() {
  const reduceMotion = useReducedMotion() ?? false;

  const fadeIn = {
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-100px" },
    transition,
  };

  const staggerContainer = {
    initial: {},
    whileInView: {
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.1,
      },
    },
    viewport: { once: true, margin: "-100px" },
  };

  const staggerItem = {
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    transition: { duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] },
  };

  return (
    <section
      className="relative overflow-hidden bg-neutral-950 pt-section-mobile lg:pt-section pb-section-mobile lg:pb-section"
      aria-labelledby="problems-heading"
    >
      {/* Subtle dot pattern */}
      <div className="absolute inset-0 z-0" aria-hidden>
        <svg className="absolute inset-0 h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="problems-dots" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="12" cy="12" r="0.5" fill="rgba(255,255,255,0.07)" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#problems-dots)" />
        </svg>
      </div>

      <Container size="wide" className="relative z-10">
        {/* Centered headline with badge pill */}
        <motion.header
          {...fadeIn}
          className="text-center max-w-3xl mx-auto mb-16 lg:mb-20"
        >
          <div className="flex justify-center mb-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400">
              <TriangleAlert className="h-3.5 w-3.5" style={{ color: "var(--color-brand)" }} />
              The Problem
            </span>
          </div>
          <h2
            id="problems-heading"
            className="font-display font-bold text-white text-4xl sm:text-5xl lg:text-6xl leading-tight"
          >
            AI agents are powerful.
            <br />
            <span className="text-neutral-500">
              But power without governance is liability.
            </span>
          </h2>
        </motion.header>

        {/* Two-column: visual (left) + cards (right) */}
        <motion.div
          {...staggerContainer}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch"
        >
          {/* Left: Agent activity log mock */}
          <motion.div
            {...staggerItem}
            className="lg:col-span-7 relative"
          >
            <div className="relative rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden h-full">
              {/* Panel header */}
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.06]">
                <div className="flex items-center gap-3">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-60" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                    Agent activity — no gateway
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-red-400">
                    unmonitored
                  </span>
                </div>
              </div>

              {/* Column headers */}
              <div className="grid grid-cols-[1fr_1fr_auto_auto] gap-3 px-5 py-2.5 border-b border-white/[0.04] text-[10px] font-semibold uppercase tracking-wider text-neutral-600">
                <span>Agent / Action</span>
                <span>Resource</span>
                <span>Policy</span>
                <span>Receipt</span>
              </div>

              {/* Log rows */}
              <div className="divide-y divide-white/[0.03]">
                {AGENT_LOG_ROWS.map((row, i) => (
                  <div
                    key={i}
                    className={cn(
                      "grid grid-cols-[1fr_1fr_auto_auto] gap-3 items-center px-5 py-3.5",
                      row.risk === "critical" && "bg-red-500/[0.03]"
                    )}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{row.agent}</p>
                      <p className="text-xs text-neutral-500 font-mono truncate">{row.action}</p>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-neutral-400 font-mono truncate">{row.resource}</p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <AlertTriangle className="h-3 w-3 text-amber-500 shrink-0" />
                        <span className={cn(
                          "text-[10px] font-semibold uppercase tracking-wider",
                          row.risk === "critical" ? "text-red-400" : row.risk === "high" ? "text-amber-400" : "text-yellow-500"
                        )}>
                          {row.risk}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-center w-16">
                      <span className="inline-flex items-center gap-1 rounded-full border border-red-500/20 bg-red-500/8 px-2 py-0.5 text-[10px] font-semibold text-red-400">
                        <X className="h-2.5 w-2.5" strokeWidth={3} />
                        none
                      </span>
                    </div>
                    <div className="flex items-center justify-center w-16">
                      <span className="inline-flex items-center gap-1 rounded-full border border-red-500/20 bg-red-500/8 px-2 py-0.5 text-[10px] font-semibold text-red-400">
                        <X className="h-2.5 w-2.5" strokeWidth={3} />
                        none
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom status bar */}
              <div className="flex items-center justify-between px-5 py-3 border-t border-white/[0.06] bg-red-500/[0.02]">
                <div className="flex items-center gap-2 text-[11px] text-red-400">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span className="font-medium">5 unverified writes in the last 60s</span>
                </div>
                <span className="text-[10px] text-neutral-600 font-mono">
                  0 receipts generated
                </span>
              </div>
            </div>

            {/* Red ambient glow behind the panel */}
            <div
              className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-br from-red-500/[0.06] via-transparent to-amber-500/[0.04] blur-2xl"
              aria-hidden
            />
          </motion.div>

          {/* Cards stack */}
          <div className="lg:col-span-5 space-y-6">
            {problems.map((problem) => {
              const Icon = problem.icon;
              return (
                <motion.article
                  key={problem.number}
                  {...staggerItem}
                  className={cn(
                    "rounded-xl p-6",
                    "bg-white/[0.04] border border-white/[0.06]",
                    "transition-all hover:bg-white/[0.06] hover:border-white/[0.1]"
                  )}
                >
                  <div className="flex gap-4">
                    <div
                      className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{
                        backgroundColor: "var(--color-brand)",
                        color: "var(--color-brand-foreground)",
                      }}
                    >
                      <Icon className="w-5 h-5" strokeWidth={2} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg text-white mb-2">
                        {problem.title}
                      </h3>
                      <p className="text-neutral-400 text-sm leading-relaxed">
                        {problem.description}
                      </p>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
