"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";

/* ── Inline visual components ── */

function AgentIdentityVisual() {
  return (
    <div className="mt-4 glass-card rounded-lg p-3 font-mono text-[11px] leading-[1.7] overflow-hidden">
      <div className="flex items-center gap-2 mb-2 text-white/20">
        <span className="w-1.5 h-1.5 rounded-full bg-accent/50" />
        request headers
      </div>
      <div><span className="text-white/25">agent_id:</span> <span className="text-accent/70">&quot;sales-copilot&quot;</span></div>
      <div><span className="text-white/25">instance:</span> <span className="text-accent/70">&quot;i-3fa8b&quot;</span></div>
      <div><span className="text-white/25">auth:</span> <span className="text-accent/50">Bearer rly_sk•••</span></div>
    </div>
  );
}

function PolicyEvalVisual() {
  return (
    <div className="mt-4 glass-card rounded-lg p-3 font-mono text-[11px] leading-[1.7] overflow-hidden">
      <div className="flex items-center gap-2 mb-2 text-white/20">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400/50" />
        policy evaluation
      </div>
      <div><span className="text-white/25">action_match:</span> <span className="text-emerald-400/60">pass</span></div>
      <div><span className="text-white/25">deny_fields:</span> <span className="text-emerald-400/60">pass</span></div>
      <div><span className="text-white/25">threshold:</span> <span className="text-amber-400/60">$50k &gt; $10k limit</span></div>
      <div><span className="text-white/25">→ decision:</span> <span className="text-amber-400/70">pending_approval</span></div>
    </div>
  );
}

function SlackApprovalVisual() {
  return (
    <div className="mt-4 glass-card rounded-lg p-3 overflow-hidden">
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
        Agent <span className="text-accent/60">sales-copilot</span> wants to{" "}
        <span className="text-white/50">update_deal</span> amount to $50k
      </div>
      <div className="flex gap-2">
        <div className="px-3 py-1 rounded text-[10px] font-medium" style={{ background: "oklch(0.45 0.15 145 / 0.2)", color: "oklch(0.7 0.18 145)", border: "1px solid oklch(0.5 0.15 145 / 0.15)" }}>
          Approve
        </div>
        <div className="px-3 py-1 rounded text-[10px] font-medium" style={{ background: "oklch(0.45 0.15 25 / 0.15)", color: "oklch(0.65 0.15 25 / 0.7)", border: "1px solid oklch(0.5 0.15 25 / 0.1)" }}>
          Deny
        </div>
      </div>
    </div>
  );
}

function SignedReceiptVisual() {
  return (
    <div className="mt-4 glass-card rounded-lg p-3 font-mono text-[11px] leading-[1.7] overflow-hidden">
      <div className="flex items-center gap-2 mb-2 text-white/20">
        <span className="w-1.5 h-1.5 rounded-full bg-accent/50" />
        receipt
      </div>
      <div><span className="text-white/25">id:</span> <span className="text-white/40">rct_8f3a…e91d</span></div>
      <div><span className="text-white/25">decision:</span> <span className="text-emerald-400/60">approved</span></div>
      <div><span className="text-white/25">sig:</span> <span className="text-accent/40">hmac-sha256:9c1f…</span></div>
      <div><span className="text-white/25">append_only:</span> <span className="text-emerald-400/60">true</span></div>
    </div>
  );
}

function ConnectorVisual() {
  return (
    <div className="mt-4 glass-card rounded-lg p-3 font-mono text-[11px] leading-[1.7] overflow-hidden">
      <div className="flex items-center gap-2 mb-2 text-white/20">
        <span className="w-1.5 h-1.5 rounded-full bg-blue-400/50" />
        connector
      </div>
      <div><span className="text-white/25">POST</span> <span className="text-blue-400/50">crm.api/deals/123</span></div>
      <div><span className="text-white/25">status:</span> <span className="text-emerald-400/60">200 OK</span></div>
      <div><span className="text-white/25">response_hash:</span> <span className="text-white/30">sha256:4b2e…</span></div>
    </div>
  );
}

function VerificationVisual() {
  return (
    <div className="mt-4 glass-card rounded-lg p-3 font-mono text-[11px] leading-[1.7] overflow-hidden">
      <div className="flex items-center gap-2 mb-2 text-white/20">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/50" />
        verification
      </div>
      <div><span className="text-white/25">GET</span> <span className="text-white/35">/v1/receipts/rct_8f3a/verify</span></div>
      <div className="mt-1.5 flex items-center gap-1.5">
        <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5 text-emerald-400/60">
          <path d="M8 1L2 4v4c0 3.5 2.5 6.4 6 7 3.5-.6 6-3.5 6-7V4L8 1z" stroke="currentColor" strokeWidth="1.2" />
          <path d="M5.5 8l2 2 3-3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="text-emerald-400/70">valid: true</span>
      </div>
    </div>
  );
}

const features = [
  { step: "01", title: "Agent Identity", description: "Every request is tied to a verifiable agent_id and instance_id. Track which agent instance made each request.", visual: <AgentIdentityVisual />, label: "IDENTIFY" },
  { step: "02", title: "Policy Evaluation", description: "Versioned policy rules run before every write. Action match, resource patterns, deny fields, thresholds.", visual: <PolicyEvalVisual />, label: "EVALUATE" },
  { step: "03", title: "Slack Approvals", description: "High-risk actions are routed to your Slack channel. Approve or deny with one click.", visual: <SlackApprovalVisual />, label: "APPROVE" },
  { step: "04", title: "Signed Receipts", description: "HMAC-SHA256 signed, append-only receipt for every decision. Tamper-evident audit log.", visual: <SignedReceiptVisual />, label: "RECEIPT" },
  { step: "05", title: "Connector Execution", description: "Allowed actions execute via configurable HTTP connector. Response hashes stored on receipts.", visual: <ConnectorVisual />, label: "EXECUTE" },
  { step: "06", title: "Receipt Verification", description: "Verify any receipt cryptographically. Prove what happened, when, and who approved it.", visual: <VerificationVisual />, label: "VERIFY" },
];

function FeatureCard({ feature, index, inView }: { feature: (typeof features)[0]; index: number; inView: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: 0.15 + index * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="glass-card glass-glow fx-glass-hover h-full rounded-xl p-6 lg:p-7 overflow-hidden">
        {/* Step number + label */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-mono font-bold text-accent/30">{feature.step}</span>
            <div className="h-px w-6" style={{ background: "oklch(0.25 0.01 50 / 0.5)" }} />
          </div>
          <span className="text-[10px] font-mono tracking-widest text-muted-foreground/50">{feature.label}</span>
        </div>

        <h3 className="text-base font-semibold mb-2 text-foreground/90">{feature.title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
        {feature.visual}
      </div>
    </motion.div>
  );
}

export function WhatRelyntDoesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.1 });

  return (
    <section ref={sectionRef} className="relative py-24 lg:py-32 overflow-hidden">
      {/* Ambient background gradient */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div
          className="fx-ambient-float absolute w-[600px] h-[600px] rounded-full"
          style={{
            top: "20%",
            left: "-15%",
            background: "radial-gradient(circle, oklch(0.65 0.12 55 / 0.04) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
        />
        <div
          className="fx-ambient-float-alt absolute w-[400px] h-[400px] rounded-full"
          style={{
            bottom: "10%",
            right: "-5%",
            background: "radial-gradient(circle, oklch(0.55 0.10 55 / 0.03) 0%, transparent 70%)",
            filter: "blur(40px)",
          }}
        />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl mb-16 lg:mb-20"
        >
          <p className="text-xs font-mono uppercase tracking-widest text-accent/60 mb-4">
            The solution
          </p>
          <h2 className="text-3xl lg:text-4xl font-semibold tracking-tight mb-6 text-balance">
            What Relynt does.
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            A policy-first gateway that turns agent intent into controlled,
            auditable actions. Every write is evaluated, authorized, and
            receipted.
          </p>
        </motion.div>

        {/* Feature grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {features.map((feature, index) => (
            <FeatureCard key={feature.title} feature={feature} index={index} inView={inView} />
          ))}
        </div>
      </div>
    </section>
  );
}
