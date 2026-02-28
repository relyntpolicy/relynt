"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useInView } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

const trustItems = [
  "HMAC-SHA256 signatures",
  "Append-only audit log",
  "Per-tenant isolation",
];

export function CTASection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.2 });

  return (
    <section ref={sectionRef} className="relative py-24 lg:py-32 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease }}
          className="relative rounded-2xl overflow-hidden"
          style={{
            background: "linear-gradient(145deg, oklch(0.97 0.006 55) 0%, oklch(0.98 0.003 50) 50%, oklch(0.97 0.005 55) 100%)",
            boxShadow: "0 1px 0 0 oklch(1 0 0 / 0.6), 0 25px 80px -20px oklch(0 0 0 / 0.15), 0 0 0 1px oklch(0.88 0.005 50)",
          }}
        >
          {/* Content */}
          <div className="relative z-10 px-8 lg:px-16 xl:px-20 py-16 lg:py-20">
            <div className="max-w-xl">
              <motion.h2
                initial={{ opacity: 0, y: 15 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.25, ease }}
                className="text-3xl lg:text-4xl font-semibold tracking-tight mb-6 text-balance"
                style={{ color: "oklch(0.12 0.01 50)" }}
              >
                Ready to govern your AI agents?
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.35, ease }}
                className="text-base lg:text-lg leading-relaxed mb-8 max-w-lg"
                style={{ color: "oklch(0.35 0.01 50)" }}
              >
                Policy-driven authorization, optional human approval in
                Slack, and a signed receipt for every decision. Get the
                gateway your AI agents need.
              </motion.p>

              {/* CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.4, ease }}
                className="flex flex-col sm:flex-row items-start gap-3 mb-8"
              >
                <Link
                  href="/request-access"
                  className="inline-flex items-center gap-2 px-7 h-12 text-sm font-medium rounded-lg group transition-all duration-300 hover:-translate-y-px"
                  style={{
                    background: "oklch(0.12 0.01 50)",
                    color: "oklch(0.97 0.005 55)",
                    boxShadow: "0 1px 3px 0 oklch(0 0 0 / 0.12), 0 0 0 1px oklch(0 0 0 / 0.04)",
                  }}
                >
                  Request access
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="https://docs.relyntpolicy.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 h-12 px-7 text-sm font-medium rounded-lg transition-colors"
                  style={{
                    border: "1px solid oklch(0.12 0.01 50 / 0.12)",
                    color: "oklch(0.25 0.01 50)",
                    background: "oklch(1 0 0 / 0.5)",
                  }}
                >
                  Read the docs
                </Link>
              </motion.div>

              {/* Trust indicators as text */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={inView ? { opacity: 1 } : {}}
                transition={{ duration: 0.6, delay: 0.5 }}
              >
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-5">
                  {trustItems.map((item, i) => (
                    <span key={item} className="flex items-center gap-1.5 text-[11px] font-mono" style={{ color: "oklch(0.45 0.01 50)" }}>
                      <svg viewBox="0 0 12 12" fill="none" className="w-3 h-3 shrink-0" style={{ color: "oklch(0.5 0.10 55)" }}>
                        <path d="M10 3L4.5 8.5 2 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {item}
                      {i < trustItems.length - 1 && (
                        <span className="ml-2" style={{ color: "oklch(0.85 0.005 50)" }}>|</span>
                      )}
                    </span>
                  ))}
                </div>
                <p className="text-sm font-mono" style={{ color: "oklch(0.6 0.01 50)" }}>
                  Free to start. No credit card required.
                </p>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
