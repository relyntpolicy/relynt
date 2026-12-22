"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Fingerprint, ListChecks, Check, ReceiptText, Plug, ShieldCheck, type LucideIcon } from "lucide-react";
import { Row } from "@/components/landing/Frame";
function Slip({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className="w-full max-w-[21rem] border border-ink bg-sheet font-mono text-xs leading-[1.9] text-ink">
      <div className="flex items-center gap-2 border-b border-rule px-4 py-2.5 text-mute">
        <span className="h-[5px] w-[5px] bg-signal" />
        {title}
      </div>
      <div className="px-4 py-3.5">{children}</div>
    </div>
  );
}

const key = "text-mute";

function AgentIdentityVisual() {
  return (
    <Slip title="request headers">
      <div><span className={key}>agent_id:</span> <span>&quot;sales-copilot&quot;</span></div>
      <div><span className={key}>instance:</span> <span>&quot;i-3fa8b&quot;</span></div>
      <div><span className={key}>auth:</span> <span className="text-signal-deep">Bearer rly_sk•••</span></div>
    </Slip>
  );
}

function PolicyEvalVisual() {
  return (
    <Slip title="policy evaluation">
      <div><span className={key}>action_match:</span> <span className="text-ink">pass</span></div>
      <div><span className={key}>deny_fields:</span> <span className="text-ink">pass</span></div>
      <div><span className={key}>threshold:</span> <span className="text-signal-deep">$50k &gt; $10k limit</span></div>
      <div><span className={key}>→ decision:</span> <span className="font-semibold text-signal-deep">pending_approval</span></div>
    </Slip>
  );
}

function SlackApprovalVisual() {
  return (
    <div className="w-full max-w-[21rem] border border-ink bg-sheet px-4 py-3.5 text-xs text-ink">
      <div className="mb-2.5 flex items-center gap-2 text-mute">
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
          <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zm0 1.271a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zm10.124 2.521a2.528 2.528 0 0 1 2.52-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.52V8.834zm-1.271 0a2.528 2.528 0 0 1-2.521 2.521 2.528 2.528 0 0 1-2.521-2.521V2.522A2.528 2.528 0 0 1 15.165 0a2.528 2.528 0 0 1 2.522 2.522v6.312zm-2.522 10.124a2.528 2.528 0 0 1 2.522 2.52A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.521-2.522v-2.52h2.521zm0-1.271a2.527 2.527 0 0 1-2.521-2.521 2.528 2.528 0 0 1 2.521-2.521h6.313A2.528 2.528 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.522h-6.313z" />
        </svg>
        <span className="font-mono">#approvals</span>
      </div>
      <div className="mb-1.5">
        <span className="font-semibold">Relynt</span>{" "}
        <span className="text-mute">2:34 PM</span>
      </div>
      <div className="mb-3 leading-relaxed text-mute">
        Agent <span className="font-semibold text-signal-deep">sales-copilot</span> wants to{" "}
        <span className="font-semibold text-ink">update_deal</span> amount to $50k
      </div>
      <div className="flex gap-2">
        <div className="bg-ink px-3 py-1.5 text-[0.6875rem] font-semibold text-sheet">
          Approve
        </div>
        <div className="border border-ink px-3 py-1.5 text-[0.6875rem] font-semibold text-ink">
          Deny
        </div>
      </div>
    </div>
  );
}

function SignedReceiptVisual() {
  return (
    <Slip title="receipt">
      <div><span className={key}>id:</span> <span>rct_8f3a…e91d</span></div>
      <div><span className={key}>decision:</span> <span className="text-ink">approved</span></div>
      <div><span className={key}>sig:</span> <span className="text-signal-deep">hmac-sha256:9c1f…</span></div>
      <div><span className={key}>append_only:</span> <span className="text-ink">true</span></div>
    </Slip>
  );
}

function ConnectorVisual() {
  return (
    <Slip title="connector">
      <div><span className={key}>POST</span> <span>crm.api/deals/123</span></div>
      <div><span className={key}>status:</span> <span className="text-ink">200 OK</span></div>
      <div><span className={key}>response_hash:</span> <span>sha256:4b2e…</span></div>
    </Slip>
  );
}

function VerificationVisual() {
  return (
    <Slip title="verification">
      <div><span className={key}>GET</span> <span>/v1/receipts/rct_8f3a/verify</span></div>
      <div className="mt-1.5 flex items-center gap-1.5 text-ink">
        <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5">
          <path d="M8 1L2 4v4c0 3.5 2.5 6.4 6 7 3.5-.6 6-3.5 6-7V4L8 1z" stroke="currentColor" strokeWidth="1.2" />
          <path d="M5.5 8l2 2 3-3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="font-semibold">valid: true</span>
      </div>
    </Slip>
  );
}

const features: { step: string; Icon: LucideIcon; title: string; description: string; visual: ReactNode; label: string }[] = [
  { step: "01", Icon: Fingerprint, title: "Agent Identity", description: "Every request is tied to a verifiable agent_id and instance_id. Track which agent instance made each request.", visual: <AgentIdentityVisual />, label: "IDENTIFY" },
  { step: "02", Icon: ListChecks, title: "Policy Evaluation", description: "Versioned policy rules run before every write. Action match, resource patterns, deny fields, thresholds.", visual: <PolicyEvalVisual />, label: "EVALUATE" },
  { step: "03", Icon: Check, title: "Slack Approvals", description: "High-risk actions are routed to your Slack channel. Approve or deny with one click.", visual: <SlackApprovalVisual />, label: "APPROVE" },
  { step: "04", Icon: ReceiptText, title: "Signed Receipts", description: "HMAC-SHA256 signed, append-only receipt for every decision. Tamper-evident audit log.", visual: <SignedReceiptVisual />, label: "RECEIPT" },
  { step: "05", Icon: Plug, title: "Connector Execution", description: "Allowed actions execute via configurable HTTP connector. Response hashes stored on receipts.", visual: <ConnectorVisual />, label: "EXECUTE" },
  { step: "06", Icon: ShieldCheck, title: "Receipt Verification", description: "Verify any receipt cryptographically. Prove what happened, when, and who approved it.", visual: <VerificationVisual />, label: "VERIFY" },
];

const ROTATE_MS = 6000;

export function WhatRelyntDoesSection() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setActive((prev) => (prev + 1) % features.length), ROTATE_MS);
    return () => clearTimeout(timer);
  }, [active, paused]);

  return (
    <Row n="06" className="s-pad py-20 lg:py-32">
      <p className="s-chip">The solution</p>
      <h2 className="s-h2 mt-6">What Relynt does.</h2>
      <p className="s-lede mt-6 max-w-2xl">
        A policy-first gateway that turns agent intent into controlled,
        auditable actions. Every write is evaluated, authorized, and
        receipted.
      </p>

      <div
        data-reveal="block"
        className="mt-10 lg:mt-12 lg:border lg:border-rule"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        {/* One markup, two layouts: a swipe row of cards on small screens, a single stage with tabs on large ones. */}
        <ol className="s-noscroll -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 lg:mx-0 lg:block lg:overflow-visible lg:px-0">
          {features.map((feature, i) => (
            <li
              key={feature.title}
              id={`feature-panel-${i}`}
              className={`s-swap w-[85%] shrink-0 snap-start border border-rule sm:w-[60%] lg:w-auto lg:border-0 ${
                i === active ? "" : "lg:hidden"
              }`}
            >
              <div className="flex items-center gap-3 border-b border-rule bg-sheet px-4 py-4 lg:hidden">
                <span className="flex h-8 w-8 items-center justify-center border border-rule text-signal">
                  <feature.Icon className="h-4 w-4" strokeWidth={2} />
                </span>
                <h3 className="text-lg font-medium tracking-[-0.02em]">{feature.title}</h3>
              </div>
              <div className="s-dotgrid flex min-h-[17rem] flex-col items-center justify-center gap-0 px-4 py-8 lg:min-h-[26rem]">
                <span className="s-chip bg-sheet">{feature.label}</span>
                <span aria-hidden className="h-6 border-l border-dashed border-faint" />
                {feature.visual}
              </div>
              <div className="flex flex-col gap-3 border-t border-rule px-4 py-5 lg:flex-row lg:items-center lg:gap-6 lg:px-5">
                <span className="s-mono order-last shrink-0 text-faint lg:order-none">
                  {feature.step} / {String(features.length).padStart(2, "0")}
                </span>
                <p className="leading-normal text-mute lg:text-ink">{feature.description}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="hidden grid-cols-6 border-t border-rule lg:grid">
          {features.map((feature, i) => {
            const on = i === active;
            return (
              <button
                key={feature.title}
                type="button"
                onClick={() => setActive(i)}
                aria-pressed={on}
                aria-controls={`feature-panel-${i}`}
                className={`relative flex flex-col items-start gap-4 px-5 pb-5 pt-5 text-left text-[0.9375rem] transition-colors ${
                  i > 0 ? "border-l border-rule" : ""
                } ${on ? "bg-sheet text-ink" : "text-mute hover:text-ink"}`}
              >
                {on && (
                  <span
                    key={`${i}-${paused}`}
                    aria-hidden
                    className="absolute inset-x-0 -top-px h-0.5 origin-left bg-signal"
                    style={paused ? undefined : { animation: `s-tab-progress ${ROTATE_MS}ms linear both` }}
                  />
                )}
                <feature.Icon className={`h-5 w-5 ${on ? "text-signal" : ""}`} strokeWidth={2} />
                {feature.title}
              </button>
            );
          })}
        </div>
      </div>
    </Row>
  );
}
