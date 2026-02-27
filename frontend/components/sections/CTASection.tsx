"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useInView } from "framer-motion";

/* ── Receipt visual (dark card on light bg for contrast) ── */
function ReceiptVisual({ inView }: { inView: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, rotate: 2 }}
      animate={inView ? { opacity: 1, y: 0, rotate: 1 } : {}}
      transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative"
    >
      {/* Subtle shadow behind */}
      <div
        className="absolute -z-10 top-3 left-2 right--1 bottom--1 rounded-2xl"
        style={{
          background: "oklch(0.08 0.02 260 / 0.08)",
          transform: "rotate(3deg)",
        }}
      />

      {/* Main receipt */}
      <div
        className="relative w-72 rounded-2xl overflow-hidden"
        style={{
          background: "oklch(0.08 0.02 260)",
          boxShadow: `
            0 25px 60px -15px oklch(0 0 0 / 0.25),
            0 0 0 1px oklch(0.08 0.02 260 / 0.1)
          `,
        }}
      >
        {/* Header */}
        <div
          className="px-5 py-3 flex items-center justify-between"
          style={{ borderBottom: "1px solid oklch(0.2 0.02 260 / 0.5)" }}
        >
          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-lg flex items-center justify-center"
              style={{
                background: "oklch(0.7 0.18 170 / 0.12)",
                border: "1px solid oklch(0.7 0.18 170 / 0.15)",
              }}
            >
              <svg viewBox="0 0 12 12" fill="none" className="w-3 h-3">
                <path
                  d="M6 1L2 3v3c0 2.5 1.7 4.8 4 5.5 2.3-.7 4-3 4-5.5V3L6 1z"
                  stroke="oklch(0.7 0.18 170)"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M4.5 6l1 1 2-2.5"
                  stroke="oklch(0.7 0.18 170)"
                  strokeWidth="0.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="text-[11px] font-mono font-medium text-white/50">
              Signed Receipt
            </span>
          </div>
          <span
            className="flex items-center gap-1 text-[9px] font-mono px-2 py-0.5 rounded-full"
            style={{
              background: "oklch(0.6 0.2 145 / 0.12)",
              color: "oklch(0.6 0.2 145)",
            }}
          >
            <span
              className="w-1 h-1 rounded-full animate-pulse"
              style={{ background: "oklch(0.6 0.2 145)" }}
            />
            verified
          </span>
        </div>

        {/* Body */}
        <div className="px-5 py-4 font-mono text-[11px] leading-[1.9] space-y-px">
          <div>
            <span className="text-white/20">receipt_id</span>
            <span className="text-white/8 mx-1.5">:</span>
            <span style={{ color: "oklch(0.7 0.18 170 / 0.7)" }}>
              rct_8f3a…e91d
            </span>
          </div>
          <div>
            <span className="text-white/20">agent</span>
            <span className="text-white/8 mx-1.5">:</span>
            <span className="text-white/45">sales-copilot</span>
          </div>
          <div>
            <span className="text-white/20">action</span>
            <span className="text-white/8 mx-1.5">:</span>
            <span className="text-white/35">update_deal</span>
          </div>
          <div>
            <span className="text-white/20">decision</span>
            <span className="text-white/8 mx-1.5">:</span>
            <span style={{ color: "oklch(0.6 0.2 145 / 0.8)" }}>
              approved
            </span>
          </div>
          <div>
            <span className="text-white/20">risk</span>
            <span className="text-white/8 mx-1.5">:</span>
            <span style={{ color: "oklch(0.7 0.16 80 / 0.6)" }}>high</span>
          </div>
          <div>
            <span className="text-white/20">policy_v</span>
            <span className="text-white/8 mx-1.5">:</span>
            <span className="text-white/30">v3</span>
          </div>
          <div>
            <span className="text-white/20">signature</span>
            <span className="text-white/8 mx-1.5">:</span>
            <span className="text-white/25">hmac-sha256:9c1f…</span>
          </div>
        </div>

        {/* Footer */}
        <div
          className="px-5 py-3 flex items-center justify-between"
          style={{
            borderTop: "1px dashed oklch(0.2 0.02 260 / 0.4)",
            background: "oklch(0.06 0.015 260 / 0.5)",
          }}
        >
          <span className="text-[9px] font-mono text-white/15">
            tamper-evident · append-only
          </span>
          <svg
            viewBox="0 0 16 16"
            fill="none"
            className="w-3.5 h-3.5"
            style={{ color: "oklch(0.7 0.18 170 / 0.25)" }}
          >
            <path
              d="M8 1L2 4v4c0 3.5 2.5 6.4 6 7 3.5-.6 6-3.5 6-7V4L8 1z"
              stroke="currentColor"
              strokeWidth="1"
            />
            <path
              d="M5.5 8l2 2 3-3.5"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </motion.div>
  );
}

/* ── Trust indicators ── */
const trustItems = [
  "HMAC-SHA256 signatures",
  "Append-only audit log",
  "Per-tenant isolation",
];

export function CTASection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.2 });

  return (
    <section
      ref={sectionRef}
      className="relative py-28 lg:py-36 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-3xl overflow-hidden"
          style={{
            boxShadow: `
              0 1px 0 0 oklch(1 0 0 / 0.6),
              0 25px 80px -20px oklch(0 0 0 / 0.15),
              0 0 0 1px oklch(0.88 0.01 240)
            `,
          }}
        >
          {/* Light background */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(145deg, oklch(0.98 0.005 170) 0%, oklch(0.97 0.003 200) 30%, oklch(0.98 0.002 240) 60%, oklch(0.97 0.004 170) 100%)",
            }}
          />

          {/* Subtle ambient orbs — very light teal washes */}
          <div
            className="absolute inset-0 overflow-hidden pointer-events-none"
            aria-hidden
          >
            <div
              className="absolute -top-[30%] right-[5%] w-[500px] h-[500px] rounded-full"
              style={{
                background:
                  "radial-gradient(circle, oklch(0.7 0.18 170 / 0.06) 0%, transparent 55%)",
                animation: "ctaOrbPulse 8s ease-in-out infinite",
              }}
            />
            <div
              className="absolute -bottom-[20%] left-[20%] w-[400px] h-[400px] rounded-full"
              style={{
                background:
                  "radial-gradient(circle, oklch(0.6 0.12 200 / 0.04) 0%, transparent 55%)",
                animation: "ctaOrbPulse 10s ease-in-out 3s infinite",
              }}
            />
          </div>

          {/* Dot grid — subtle texture */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                "radial-gradient(circle, oklch(0.7 0.18 170 / 0.06) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
              opacity: 0.5,
            }}
          />

          {/* Content */}
          <div className="relative z-10 px-8 lg:px-16 xl:px-20 py-16 lg:py-20">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-12 lg:gap-16">
              {/* Left — copy */}
              <div className="max-w-xl flex-1">
                {/* Tag */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={inView ? { opacity: 1 } : {}}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="mb-6"
                >
                  <span
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-mono tracking-wider"
                    style={{
                      background: "oklch(0.7 0.18 170 / 0.08)",
                      border: "1px solid oklch(0.7 0.18 170 / 0.15)",
                      color: "oklch(0.4 0.12 170)",
                    }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full animate-pulse"
                      style={{ background: "oklch(0.55 0.18 170)" }}
                    />
                    EARLY ACCESS OPEN
                  </span>
                </motion.div>

                <motion.h2
                  initial={{ opacity: 0, y: 15 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{
                    duration: 0.6,
                    delay: 0.25,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="text-3xl lg:text-5xl font-heading font-semibold tracking-tight mb-6 text-balance"
                  style={{ color: "oklch(0.12 0.02 260)" }}
                >
                  Ready to govern your AI agents?
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{
                    duration: 0.6,
                    delay: 0.35,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="text-base lg:text-lg leading-relaxed mb-8 max-w-lg"
                  style={{ color: "oklch(0.35 0.02 260)" }}
                >
                  Policy-driven authorization, optional human approval in
                  Slack, and a signed receipt for every decision. Get the
                  gateway your AI agents need.
                </motion.p>

                {/* CTAs */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{
                    duration: 0.6,
                    delay: 0.4,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="flex flex-col sm:flex-row items-start gap-3 mb-8"
                >
                  <Link
                    href="/request-access"
                    className="cta-btn-primary inline-flex items-center gap-2 px-7 h-12 text-sm font-medium rounded-xl group transition-all duration-300"
                  >
                    Request access
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                  <Link
                    href="https://docs.relyntpolicy.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 h-12 px-7 text-sm font-medium rounded-xl transition-all duration-300"
                    style={{
                      border: "1px solid oklch(0.12 0.02 260 / 0.12)",
                      color: "oklch(0.25 0.02 260)",
                      background: "oklch(1 0 0 / 0.5)",
                    }}
                  >
                    Read the docs
                  </Link>
                </motion.div>

                {/* Trust indicators */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={inView ? { opacity: 1 } : {}}
                  transition={{ duration: 0.6, delay: 0.5 }}
                >
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-5">
                    {trustItems.map((item, i) => (
                      <span
                        key={item}
                        className="flex items-center gap-1.5 text-[11px] font-mono"
                        style={{ color: "oklch(0.45 0.02 260)" }}
                      >
                        <svg
                          viewBox="0 0 12 12"
                          fill="none"
                          className="w-3 h-3 shrink-0"
                          style={{ color: "oklch(0.5 0.15 170)" }}
                        >
                          <path
                            d="M10 3L4.5 8.5 2 6"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        {item}
                        {i < trustItems.length - 1 && (
                          <span className="ml-2" style={{ color: "oklch(0.85 0.01 240)" }}>
                            |
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                  <p
                    className="text-sm font-mono"
                    style={{ color: "oklch(0.6 0.02 260)" }}
                  >
                    Free to start. No credit card required.
                  </p>
                </motion.div>
              </div>

              {/* Right — receipt visual */}
              <div className="hidden lg:block shrink-0">
                <ReceiptVisual inView={inView} />
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <style jsx>{`
        .cta-btn-primary {
          background: oklch(0.12 0.02 260);
          color: oklch(0.97 0.005 170);
          box-shadow:
            0 1px 3px 0 oklch(0 0 0 / 0.12),
            0 0 0 1px oklch(0 0 0 / 0.04);
        }
        .cta-btn-primary:hover {
          background: oklch(0.18 0.025 260);
          transform: translateY(-1px);
          box-shadow:
            0 4px 16px -2px oklch(0 0 0 / 0.2),
            0 0 0 1px oklch(0 0 0 / 0.06);
        }
        @keyframes ctaOrbPulse {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.08);
          }
        }
      `}</style>
    </section>
  );
}
