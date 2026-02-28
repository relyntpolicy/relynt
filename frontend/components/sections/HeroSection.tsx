"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Shield, CheckCircle, ClipboardList, Lock } from "lucide-react";
import { motion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

/* ── Animated gateway flow — the right-side visual ── */
function GatewayFlowVisual() {
  const [activePhase, setActivePhase] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActivePhase((p) => (p + 1) % 3);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const bronze = "oklch(0.65 0.12 55)";
  const bronzeMuted = "oklch(0.55 0.10 55)";
  const green = "oklch(0.6 0.2 145)";
  const amber = "oklch(0.7 0.16 80)";
  const dimBorder = "oklch(0.2 0.01 50)";
  const dimBg = "oklch(0.1 0.008 50)";
  const dimText = "oklch(0.5 0.01 50)";
  const labelText = "oklch(0.8 0.005 50)";

  return (
    <div className="relative w-full max-w-[520px]">
      {/* Glass card container */}
      <div className="glass-card-elevated rounded-2xl overflow-hidden">
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-3"
          style={{ borderBottom: `1px solid ${dimBorder}` }}
        >
          <span className="text-[11px] font-mono" style={{ color: dimText }}>
            relynt gateway
          </span>
          <div className="flex items-center gap-1.5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-1.5 h-1.5 rounded-full transition-all duration-500"
                style={{
                  background: i === activePhase ? bronze : "oklch(0.25 0.01 50)",
                }}
              />
            ))}
          </div>
        </div>

        {/* Flow visualization */}
        <div className="p-5 space-y-3">
          {/* Step 1: Agent Request */}
          <motion.div
            animate={{
              borderColor: activePhase === 0 ? `oklch(0.65 0.12 55 / 0.3)` : dimBorder,
              background: activePhase === 0 ? "oklch(0.13 0.015 50)" : dimBg,
            }}
            transition={{ duration: 0.5 }}
            className="rounded-xl p-4"
            style={{ border: `1px solid ${dimBorder}` }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-mono font-bold"
                  style={{
                    background: activePhase >= 0 ? "oklch(0.65 0.12 55 / 0.15)" : "oklch(0.15 0.01 50)",
                    color: activePhase >= 0 ? bronze : "oklch(0.4 0.01 50)",
                  }}
                >
                  1
                </div>
                <span className="text-xs font-medium" style={{ color: labelText }}>
                  Agent Request
                </span>
              </div>
              <motion.span
                animate={{
                  color: activePhase === 0 ? bronze : "oklch(0.35 0.01 50)",
                }}
                className="text-[10px] font-mono"
              >
                {activePhase === 0 ? "PROCESSING" : activePhase > 0 ? "RECEIVED" : "WAITING"}
              </motion.span>
            </div>
            <div className="font-mono text-[11px] leading-relaxed space-y-0.5" style={{ color: dimText }}>
              <div>
                <span style={{ color: "oklch(0.4 0.01 50)" }}>agent:</span>{" "}
                <span style={{ color: bronzeMuted }}>sales-copilot</span>
              </div>
              <div>
                <span style={{ color: "oklch(0.4 0.01 50)" }}>action:</span>{" "}
                <span style={{ color: amber }}>update_deal</span>
              </div>
              <div>
                <span style={{ color: "oklch(0.4 0.01 50)" }}>resource:</span>{" "}
                crm:deal:123
              </div>
              <div>
                <span style={{ color: "oklch(0.4 0.01 50)" }}>amount:</span>{" "}
                <span style={{ color: "oklch(0.7 0.12 50)" }}>$50,000</span>
              </div>
            </div>
          </motion.div>

          {/* Connector */}
          <div className="flex justify-center">
            <motion.div
              animate={{
                background: activePhase >= 1
                  ? `linear-gradient(180deg, oklch(0.65 0.12 55 / 0.5), oklch(0.65 0.12 55 / 0.1))`
                  : `linear-gradient(180deg, oklch(0.2 0.01 50), oklch(0.15 0.01 50))`,
              }}
              className="w-px h-4 rounded-full"
            />
          </div>

          {/* Step 2: Policy Evaluation */}
          <motion.div
            animate={{
              borderColor: activePhase === 1 ? "oklch(0.7 0.16 80 / 0.3)" : dimBorder,
              background: activePhase === 1 ? "oklch(0.13 0.015 50)" : dimBg,
            }}
            transition={{ duration: 0.5 }}
            className="rounded-xl p-4"
            style={{ border: `1px solid ${dimBorder}` }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-mono font-bold"
                  style={{
                    background: activePhase >= 1 ? "oklch(0.7 0.16 80 / 0.15)" : "oklch(0.15 0.01 50)",
                    color: activePhase >= 1 ? amber : "oklch(0.4 0.01 50)",
                  }}
                >
                  2
                </div>
                <span className="text-xs font-medium" style={{ color: labelText }}>
                  Policy Evaluation
                </span>
              </div>
              <motion.span
                animate={{
                  color: activePhase === 1 ? amber : activePhase > 1 ? "oklch(0.35 0.01 50)" : "oklch(0.25 0.01 50)",
                }}
                className="text-[10px] font-mono"
              >
                {activePhase === 1 ? "EVALUATING" : activePhase > 1 ? "HIGH RISK" : "PENDING"}
              </motion.span>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              {[
                { label: "policy_v3", active: activePhase >= 1 },
                { label: "amount > $10k", active: activePhase >= 1 },
                { label: "approval_required", active: activePhase >= 1, warn: true },
              ].map((tag) => (
                <span
                  key={tag.label}
                  className="text-[10px] font-mono px-2 py-1 rounded-md transition-all duration-500"
                  style={{
                    background: tag.active
                      ? tag.warn
                        ? "oklch(0.7 0.16 80 / 0.1)"
                        : "oklch(0.65 0.12 55 / 0.08)"
                      : "oklch(0.15 0.01 50)",
                    color: tag.active
                      ? tag.warn
                        ? "oklch(0.7 0.16 80 / 0.8)"
                        : "oklch(0.65 0.12 55 / 0.7)"
                      : "oklch(0.3 0.01 50)",
                    border: `1px solid ${
                      tag.active
                        ? tag.warn
                          ? "oklch(0.7 0.16 80 / 0.15)"
                          : "oklch(0.65 0.12 55 / 0.1)"
                        : dimBorder
                    }`,
                  }}
                >
                  {tag.label}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Connector */}
          <div className="flex justify-center">
            <motion.div
              animate={{
                background: activePhase >= 2
                  ? `linear-gradient(180deg, oklch(0.6 0.2 145 / 0.5), oklch(0.6 0.2 145 / 0.1))`
                  : `linear-gradient(180deg, oklch(0.2 0.01 50), oklch(0.15 0.01 50))`,
              }}
              className="w-px h-4 rounded-full"
            />
          </div>

          {/* Step 3: Receipt */}
          <motion.div
            animate={{
              borderColor: activePhase === 2 ? "oklch(0.6 0.2 145 / 0.3)" : dimBorder,
              background: activePhase === 2 ? "oklch(0.13 0.015 50)" : dimBg,
            }}
            transition={{ duration: 0.5 }}
            className="rounded-xl p-4"
            style={{ border: `1px solid ${dimBorder}` }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-mono font-bold"
                  style={{
                    background: activePhase >= 2 ? "oklch(0.6 0.2 145 / 0.15)" : "oklch(0.15 0.01 50)",
                    color: activePhase >= 2 ? green : "oklch(0.4 0.01 50)",
                  }}
                >
                  3
                </div>
                <span className="text-xs font-medium" style={{ color: labelText }}>
                  Signed Receipt
                </span>
              </div>
              <motion.div
                animate={{ opacity: activePhase === 2 ? 1 : 0.3 }}
                className="flex items-center gap-1.5"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    background: activePhase === 2 ? green : "oklch(0.25 0.01 50)",
                  }}
                />
                <span
                  className="text-[10px] font-mono"
                  style={{ color: activePhase === 2 ? green : "oklch(0.25 0.01 50)" }}
                >
                  VERIFIED
                </span>
              </motion.div>
            </div>
            <div className="font-mono text-[11px] leading-relaxed space-y-0.5" style={{ color: dimText }}>
              <div>
                <span style={{ color: "oklch(0.4 0.01 50)" }}>receipt:</span>{" "}
                <span style={{ color: bronzeMuted }}>rct_8f3a...e91d</span>
              </div>
              <div>
                <span style={{ color: "oklch(0.4 0.01 50)" }}>decision:</span>{" "}
                <span style={{ color: activePhase === 2 ? green : "oklch(0.4 0.01 50)" }}>approved</span>
              </div>
              <div>
                <span style={{ color: "oklch(0.4 0.01 50)" }}>sig:</span>{" "}
                hmac-sha256:9c1f...
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   HERO SECTION
   ══════════════════════════════════════════ */
export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden pt-16 pb-20 lg:pt-20 lg:pb-28">
      {/* Background: subtle radial gradient + noise */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div
          className="absolute inset-0"
          style={{
            background: "radial-gradient(ellipse 80% 60% at 60% 40%, oklch(0.65 0.12 55 / 0.04) 0%, transparent 60%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            backgroundRepeat: "repeat",
            backgroundSize: "180px 180px",
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-[1fr_1fr] gap-12 lg:gap-16 items-center">
          {/* Left — copy */}
          <div>
            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease }}
              className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.08] mb-8"
            >
              <span className="block">Govern agent writes.</span>
              <span className="block">Approve.</span>
              <span
                className="block bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    "linear-gradient(135deg, oklch(0.72 0.14 55) 0%, oklch(0.60 0.10 55) 100%)",
                }}
              >
                Audit.
              </span>
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25, ease }}
              className="text-base lg:text-lg text-muted-foreground max-w-md leading-relaxed mb-10"
            >
              Policy gateway for AI agent write actions. Control writes into CRM
              and ticketing systems, with human approvals and audit-ready signed
              receipts.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35, ease }}
              className="flex flex-col sm:flex-row items-start gap-3 mb-12"
            >
              <Link
                href="/request-access"
                className="inline-flex items-center gap-2 px-6 h-11 text-sm font-medium rounded-lg bg-foreground text-background hover:bg-foreground/90 transition-colors group"
              >
                Request access
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/#features"
                className="inline-flex items-center gap-2 h-11 px-6 text-sm font-medium rounded-lg border border-border text-foreground/70 hover:text-foreground transition-colors"
              >
                Explore the product
              </Link>
            </motion.div>

            {/* Feature chips — glass pills */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5, ease }}
            >
              <div
                className="w-12 h-px mb-5"
                style={{ background: "oklch(0.3 0.01 50)" }}
              />
              <p className="text-xs font-mono uppercase tracking-widest text-accent/60 mb-4">
                Built-in controls
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: "Identity", Icon: Shield },
                  { label: "Approval", Icon: CheckCircle },
                  { label: "Audit", Icon: ClipboardList },
                  { label: "Security", Icon: Lock },
                ].map((chip, i) => (
                  <motion.span
                    key={chip.label}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.55 + i * 0.07, ease }}
                    className="glass-card inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
                  >
                    <chip.Icon className="w-3.5 h-3.5 text-accent/60" />
                    <span className="text-foreground/65">{chip.label}</span>
                  </motion.span>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Right — gateway flow visual */}
          <motion.div
            initial={{ opacity: 0, x: 30, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.3, ease }}
            className="hidden lg:flex justify-end"
          >
            <GatewayFlowVisual />
          </motion.div>
        </div>
      </div>

      {/* Bottom fade */}
      <div
        className="absolute bottom-0 left-0 right-0 h-40 pointer-events-none"
        style={{
          background: "linear-gradient(to top, var(--color-background), transparent)",
        }}
      />
    </section>
  );
}
