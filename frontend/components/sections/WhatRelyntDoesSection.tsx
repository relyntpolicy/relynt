"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

/* ── Inline visual components for each card ── */

function AgentIdentityVisual() {
  return (
    <div
      className="mt-4 rounded-lg p-3 font-mono text-[11px] leading-[1.7] overflow-hidden"
      style={{
        background: "oklch(0.08 0.015 260 / 0.8)",
        border: "1px solid oklch(0.2 0.015 260 / 0.4)",
      }}
    >
      <div className="flex items-center gap-2 mb-2 text-white/20">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/50" />
        request headers
      </div>
      <div>
        <span className="text-white/25">agent_id:</span>{" "}
        <span className="text-emerald-400/70">&quot;sales-copilot&quot;</span>
      </div>
      <div>
        <span className="text-white/25">instance:</span>{" "}
        <span className="text-emerald-400/70">&quot;i-3fa8b&quot;</span>
      </div>
      <div>
        <span className="text-white/25">auth:</span>{" "}
        <span className="text-primary/50">Bearer rly_sk•••</span>
      </div>
    </div>
  );
}

function PolicyEvalVisual() {
  return (
    <div
      className="mt-4 rounded-lg p-3 font-mono text-[11px] leading-[1.7] overflow-hidden"
      style={{
        background: "oklch(0.08 0.015 260 / 0.8)",
        border: "1px solid oklch(0.2 0.015 260 / 0.4)",
      }}
    >
      <div className="flex items-center gap-2 mb-2 text-white/20">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400/50" />
        policy evaluation
      </div>
      <div className="space-y-0.5">
        <div>
          <span className="text-white/25">action_match:</span>{" "}
          <span className="text-emerald-400/60">pass</span>
        </div>
        <div>
          <span className="text-white/25">deny_fields:</span>{" "}
          <span className="text-emerald-400/60">pass</span>
        </div>
        <div>
          <span className="text-white/25">threshold:</span>{" "}
          <span className="text-amber-400/60">$50k &gt; $10k limit</span>
        </div>
        <div>
          <span className="text-white/25">→ decision:</span>{" "}
          <span className="text-amber-400/70">pending_approval</span>
        </div>
      </div>
    </div>
  );
}

function SlackApprovalVisual() {
  return (
    <div
      className="mt-4 rounded-lg p-3 overflow-hidden"
      style={{
        background: "oklch(0.08 0.015 260 / 0.8)",
        border: "1px solid oklch(0.2 0.015 260 / 0.4)",
      }}
    >
      <div className="flex items-center gap-2 mb-2.5">
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-white/20" fill="currentColor">
          <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zm0 1.271a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zm10.124 2.521a2.528 2.528 0 0 1 2.52-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.52V8.834zm-1.271 0a2.528 2.528 0 0 1-2.521 2.521 2.528 2.528 0 0 1-2.521-2.521V2.522A2.528 2.528 0 0 1 15.165 0a2.528 2.528 0 0 1 2.522 2.522v6.312zm-2.522 10.124a2.528 2.528 0 0 1 2.522 2.52A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.521-2.522v-2.52h2.521zm0-1.271a2.527 2.527 0 0 1-2.521-2.521 2.528 2.528 0 0 1 2.521-2.521h6.313A2.528 2.528 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.522h-6.313z" />
        </svg>
        <span className="text-[11px] font-mono text-white/20">#approvals</span>
      </div>
      <div className="text-[11px] text-white/40 mb-2">
        <span className="text-white/60 font-medium">Relynt</span>{" "}
        <span className="text-white/15">2:34 PM</span>
      </div>
      <div className="text-[11px] text-white/35 mb-2.5 leading-relaxed">
        Agent <span className="text-primary/60">sales-copilot</span> wants to{" "}
        <span className="text-white/50">update_deal</span> amount to $50k
      </div>
      <div className="flex gap-2">
        <div
          className="px-3 py-1 rounded text-[10px] font-medium"
          style={{
            background: "oklch(0.45 0.15 145 / 0.2)",
            color: "oklch(0.7 0.18 145)",
            border: "1px solid oklch(0.5 0.15 145 / 0.15)",
          }}
        >
          Approve
        </div>
        <div
          className="px-3 py-1 rounded text-[10px] font-medium"
          style={{
            background: "oklch(0.45 0.15 25 / 0.15)",
            color: "oklch(0.65 0.15 25 / 0.7)",
            border: "1px solid oklch(0.5 0.15 25 / 0.1)",
          }}
        >
          Deny
        </div>
      </div>
    </div>
  );
}

function SignedReceiptVisual() {
  return (
    <div
      className="mt-4 rounded-lg p-3 font-mono text-[11px] leading-[1.7] overflow-hidden"
      style={{
        background: "oklch(0.08 0.015 260 / 0.8)",
        border: "1px solid oklch(0.2 0.015 260 / 0.4)",
      }}
    >
      <div className="flex items-center gap-2 mb-2 text-white/20">
        <span className="w-1.5 h-1.5 rounded-full bg-primary/50" />
        receipt
      </div>
      <div>
        <span className="text-white/25">id:</span>{" "}
        <span className="text-white/40">rct_8f3a…e91d</span>
      </div>
      <div>
        <span className="text-white/25">decision:</span>{" "}
        <span className="text-emerald-400/60">approved</span>
      </div>
      <div>
        <span className="text-white/25">sig:</span>{" "}
        <span className="text-primary/40">hmac-sha256:9c1f…</span>
      </div>
      <div>
        <span className="text-white/25">append_only:</span>{" "}
        <span className="text-emerald-400/60">true</span>
      </div>
    </div>
  );
}

function ConnectorVisual() {
  return (
    <div
      className="mt-4 rounded-lg p-3 font-mono text-[11px] leading-[1.7] overflow-hidden"
      style={{
        background: "oklch(0.08 0.015 260 / 0.8)",
        border: "1px solid oklch(0.2 0.015 260 / 0.4)",
      }}
    >
      <div className="flex items-center gap-2 mb-2 text-white/20">
        <span className="w-1.5 h-1.5 rounded-full bg-blue-400/50" />
        connector
      </div>
      <div>
        <span className="text-white/25">POST</span>{" "}
        <span className="text-blue-400/50">crm.api/deals/123</span>
      </div>
      <div>
        <span className="text-white/25">status:</span>{" "}
        <span className="text-emerald-400/60">200 OK</span>
      </div>
      <div>
        <span className="text-white/25">response_hash:</span>{" "}
        <span className="text-white/30">sha256:4b2e…</span>
      </div>
    </div>
  );
}

function VerificationVisual() {
  return (
    <div
      className="mt-4 rounded-lg p-3 font-mono text-[11px] leading-[1.7] overflow-hidden"
      style={{
        background: "oklch(0.08 0.015 260 / 0.8)",
        border: "1px solid oklch(0.2 0.015 260 / 0.4)",
      }}
    >
      <div className="flex items-center gap-2 mb-2 text-white/20">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/50" />
        verification
      </div>
      <div>
        <span className="text-white/25">GET</span>{" "}
        <span className="text-white/35">/v1/receipts/rct_8f3a/verify</span>
      </div>
      <div className="mt-1.5 flex items-center gap-1.5">
        <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5 text-emerald-400/60">
          <path
            d="M8 1L2 4v4c0 3.5 2.5 6.4 6 7 3.5-.6 6-3.5 6-7V4L8 1z"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path d="M5.5 8l2 2 3-3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="text-emerald-400/70">valid: true</span>
      </div>
    </div>
  );
}

/* ── Feature data ── */
const features = [
  {
    step: "01",
    title: "Agent Identity",
    description:
      "Every request is tied to a verifiable agent_id and instance_id. Track which agent instance made each request.",
    visual: <AgentIdentityVisual />,
    accentColor: "oklch(0.7 0.18 170)",
    label: "IDENTIFY",
  },
  {
    step: "02",
    title: "Policy Evaluation",
    description:
      "Versioned policy rules run before every write. Action match, resource patterns, deny fields, thresholds.",
    visual: <PolicyEvalVisual />,
    accentColor: "oklch(0.7 0.16 80)",
    label: "EVALUATE",
  },
  {
    step: "03",
    title: "Slack Approvals",
    description:
      "High-risk actions are routed to your Slack channel. Approve or deny with one click.",
    visual: <SlackApprovalVisual />,
    accentColor: "oklch(0.65 0.15 150)",
    label: "APPROVE",
  },
  {
    step: "04",
    title: "Signed Receipts",
    description:
      "HMAC-SHA256 signed, append-only receipt for every decision. Tamper-evident audit log.",
    visual: <SignedReceiptVisual />,
    accentColor: "oklch(0.7 0.18 170)",
    label: "RECEIPT",
  },
  {
    step: "05",
    title: "Connector Execution",
    description:
      "Allowed actions execute via configurable HTTP connector. Response hashes stored on receipts.",
    visual: <ConnectorVisual />,
    accentColor: "oklch(0.6 0.12 200)",
    label: "EXECUTE",
  },
  {
    step: "06",
    title: "Receipt Verification",
    description:
      "Verify any receipt cryptographically. Prove what happened, when, and who approved it.",
    visual: <VerificationVisual />,
    accentColor: "oklch(0.6 0.2 145)",
    label: "VERIFY",
  },
];

/* ── Pipeline Arrow (between rows) ── */
function PipelineConnector({ inView }: { inView: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={inView ? { opacity: 1 } : {}}
      transition={{ duration: 0.6, delay: 0.5 }}
      className="hidden lg:flex items-center justify-center py-3"
    >
      <div className="flex items-center gap-3">
        <div
          className="h-px w-16"
          style={{
            background:
              "linear-gradient(90deg, transparent, oklch(0.7 0.18 170 / 0.25))",
          }}
        />
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-1 h-1 rounded-full"
              style={{ background: "oklch(0.7 0.18 170 / 0.3)" }}
              animate={{ opacity: [0.2, 0.6, 0.2] }}
              transition={{
                duration: 1.5,
                delay: i * 0.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          className="w-4 h-4"
          style={{ color: "oklch(0.7 0.18 170 / 0.3)" }}
        >
          <path
            d="M8 3v10m0 0l-3-3m3 3l3-3"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-1 h-1 rounded-full"
              style={{ background: "oklch(0.7 0.18 170 / 0.3)" }}
              animate={{ opacity: [0.2, 0.6, 0.2] }}
              transition={{
                duration: 1.5,
                delay: 0.6 + i * 0.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
        <div
          className="h-px w-16"
          style={{
            background:
              "linear-gradient(90deg, oklch(0.7 0.18 170 / 0.25), transparent)",
          }}
        />
      </div>
    </motion.div>
  );
}

/* ── Feature Card ── */
function FeatureCard({
  feature,
  index,
  inView,
}: {
  feature: (typeof features)[0];
  index: number;
  inView: boolean;
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{
        duration: 0.6,
        delay: 0.15 + index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative"
    >
      <div
        className="relative h-full rounded-2xl p-6 lg:p-7 transition-all duration-500 hover:-translate-y-1 overflow-hidden"
        style={{
          background: isHovered
            ? "linear-gradient(180deg, oklch(0.14 0.025 260 / 0.95) 0%, oklch(0.11 0.02 260 / 0.9) 100%)"
            : "linear-gradient(180deg, oklch(0.12 0.02 260 / 0.9) 0%, oklch(0.1 0.015 260 / 0.7) 100%)",
          border: `1px solid ${
            isHovered
              ? "oklch(0.7 0.18 170 / 0.15)"
              : "oklch(0.25 0.02 260 / 0.5)"
          }`,
          boxShadow: isHovered
            ? `
                0 8px 32px -8px oklch(0 0 0 / 0.5),
                0 0 0 1px oklch(0.7 0.18 170 / 0.08),
                inset 0 1px 0 0 oklch(1 0 0 / 0.03),
                0 0 60px -12px oklch(0.7 0.18 170 / 0.08)
              `
            : `
                0 4px 24px -4px oklch(0 0 0 / 0.3),
                inset 0 1px 0 0 oklch(1 0 0 / 0.02)
              `,
        }}
      >
        {/* Step number + label header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <span
              className="text-2xl font-mono font-bold transition-colors duration-500"
              style={{
                color: isHovered
                  ? feature.accentColor
                  : feature.accentColor.replace(")", " / 0.3)"),
              }}
            >
              {feature.step}
            </span>
            <div
              className="h-px w-6 transition-all duration-500"
              style={{
                background: isHovered
                  ? feature.accentColor.replace(")", " / 0.4)")
                  : "oklch(0.25 0.02 260 / 0.5)",
              }}
            />
          </div>
          <span
            className="text-[10px] font-mono tracking-widest transition-colors duration-500"
            style={{
              color: isHovered
                ? feature.accentColor.replace(")", " / 0.6)")
                : "oklch(0.4 0.02 260)",
            }}
          >
            {feature.label}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-base font-semibold mb-2 text-foreground/90">
          {feature.title}
        </h3>

        {/* Description */}
        <p className="text-sm text-muted-foreground leading-relaxed">
          {feature.description}
        </p>

        {/* Inline visual */}
        {feature.visual}

        {/* Corner glow on hover */}
        <div
          className="absolute -top-20 -right-20 w-40 h-40 rounded-full pointer-events-none transition-opacity duration-700"
          style={{
            background: `radial-gradient(circle, ${feature.accentColor.replace(
              ")",
              " / 0.06)"
            )}, transparent 70%)`,
            opacity: isHovered ? 1 : 0,
          }}
        />
      </div>
    </motion.div>
  );
}

/* ══════════════════════════════════════════
   WHAT RELYNT DOES SECTION
   ══════════════════════════════════════════ */
export function WhatRelyntDoesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.1 });

  return (
    <section
      ref={sectionRef}
      className="relative py-28 lg:py-36 overflow-hidden"
    >
      {/* Background gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% 100%, oklch(0.7 0.18 170 / 0.02), transparent 60%)",
        }}
      />

      {/* Subtle top line */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, oklch(0.25 0.02 260), transparent)",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{
            duration: 0.7,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="max-w-3xl mb-16 lg:mb-20"
        >
          <p className="text-sm font-mono text-primary/70 mb-4 tracking-wide">
            {"// THE SOLUTION"}
          </p>
          <h2 className="text-4xl lg:text-5xl font-heading font-semibold tracking-tight mb-6 text-balance">
            What Relynt does.
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            A policy-first gateway that turns agent intent into controlled,
            auditable actions. Every write is evaluated, authorized, and
            receipted.
          </p>

          {/* Flow summary */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-6 flex flex-wrap items-center gap-2 text-[11px] font-mono"
          >
            {features.map((f, i) => (
              <span key={f.step} className="flex items-center gap-2">
                <span
                  className="px-2 py-0.5 rounded"
                  style={{
                    background: "oklch(0.15 0.02 260)",
                    color: f.accentColor,
                    border: "1px solid oklch(0.2 0.015 260 / 0.5)",
                  }}
                >
                  {f.label}
                </span>
                {i < features.length - 1 && (
                  <span className="text-white/15">→</span>
                )}
              </span>
            ))}
          </motion.div>
        </motion.div>

        {/* Top row — 3 cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {features.slice(0, 3).map((feature, index) => (
            <FeatureCard
              key={feature.title}
              feature={feature}
              index={index}
              inView={inView}
            />
          ))}
        </div>

        {/* Pipeline connector between rows */}
        <PipelineConnector inView={inView} />

        {/* Bottom row — 3 cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6 mt-5 lg:mt-0">
          {features.slice(3, 6).map((feature, index) => (
            <FeatureCard
              key={feature.title}
              feature={feature}
              index={index + 3}
              inView={inView}
            />
          ))}
        </div>

        {/* Bottom accent line */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={inView ? { scaleX: 1 } : {}}
          transition={{ duration: 1.2, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mt-16 h-px mx-auto max-w-md origin-center"
          style={{
            background:
              "linear-gradient(90deg, transparent, oklch(0.7 0.18 170 / 0.2), transparent)",
          }}
        />
      </div>
    </section>
  );
}
