"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";

const PROOF_BULLETS = [
  "Least privilege by action",
  "Human approvals in Slack",
  "Signed receipts for audit",
] as const;

const transition = { duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] as const };
/* initial: visible so content shows on first paint (avoids invisible content if hydration is delayed) */
const fadeInUp = (reduceMotion: boolean) => ({
  initial: { opacity: 1, y: 0 },
  animate: { opacity: 1, y: 0 },
  transition,
});

export function HeroSection() {
  const reduceMotion = useReducedMotion() ?? false;
  const motionProps = fadeInUp(!!reduceMotion);

  return (
    <section
      className="relative min-h-[90vh] md:min-h-[85vh] overflow-hidden"
      aria-labelledby="hero-heading"
    >
      {/* Full-viewport background — extends behind header (fixed, z-0 so navbar sits on top) */}
      <div className="fixed inset-0 z-0 overflow-hidden">
        <Image
          src="/images/nature2.jpeg"
          alt=""
          fill
          className="object-cover object-center"
          sizes="100vw"
          priority
        />
      </div>

      <div className="relative z-10 flex min-h-[90vh] md:min-h-[85vh] flex-col pt-6 pb-section-mobile lg:pb-section">
        {/* Centered headline — black glowing serif (same style as reference) */}
        <motion.div
          {...motionProps}
          className="relative flex flex-1 flex-col items-center justify-center px-4 pt-8 text-center md:pt-12"
        >
          <motion.h1
            id="hero-heading"
            {...motionProps}
            className={cn(
              "relative text-4xl font-medium leading-tight text-white sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl",
              "max-w-4xl",
              /* Strong dark glow (same style as reference, in black) */
              "[text-shadow:0_0_20px_rgba(0,0,0,0.35),0_0_40px_rgba(0,0,0,0.25),0_0_60px_rgba(0,0,0,0.15),0_0_80px_rgba(0,0,0,0.08)]"
            )}
            style={{ fontFamily: "var(--font-ibm-plex-serif)" }}
          >
            Approve. Constrain. Audit.
          </motion.h1>
          <motion.p
            {...motionProps}
            className={cn(
              "mt-6 text-xl font-bold text-white sm:text-2xl md:text-3xl",
              "max-w-2xl",
              "px-6 py-2 rounded-full bg-black/30 backdrop-blur-sm",
              "[text-shadow:0_2px_4px_rgba(0,0,0,0.5),0_0_20px_rgba(0,0,0,0.4)]"
            )}
            style={{ fontFamily: "var(--font-ibm-plex-serif)" }}
          >
            The gateway for AI agent actions.
          </motion.p>
        </motion.div>

        {/* Lower area: two frosted glass panels side by side */}
        <Container
          size="wide"
          as="div"
          className="mt-12 md:mt-16 flex flex-col gap-6 md:flex-row md:items-stretch md:gap-8"
        >
          {/* Left: frosted glass panel — label, subhead, CTAs, proof */}
          <motion.div
            {...motionProps}
            transition={{ ...transition, delay: 0.08 }}
            className={cn(
              "flex-1 rounded-3xl p-6 sm:p-8",
              "bg-white backdrop-blur-xl border border-neutral-200",
              "shadow-2xl shadow-black/20"
            )}
          >
            <div className="flex flex-col gap-2">
              <span className="h-px w-8 bg-accent/60" aria-hidden />
              <p className="font-serif text-sm font-medium uppercase tracking-[0.18em] text-neutral-700">
                Authorization gateway for AI
              </p>
            </div>
            <p className="mt-4 text-base leading-relaxed text-black sm:text-lg">
              Approve, constrain, and prove every write to production systems, with least-privilege policies, human approvals, and signed receipts.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/request-access"
                className={cn(
                  "inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-medium text-black border border-neutral-200",
                  "hover:bg-neutral-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/30 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
                  "transition-colors"
                )}
              >
                Request access
                <svg className="h-4 w-4 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
              <Link
                href="/#talk"
                className={cn(
                  "inline-flex h-11 items-center justify-center rounded-full bg-white px-5 text-sm font-medium text-black border border-neutral-200",
                  "hover:bg-neutral-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/30 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
                  "transition-colors"
                )}
              >
                Talk to us
              </Link>
            </div>
            <ul
              className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-neutral-800"
              aria-label="Proof points"
            >
              {PROOF_BULLETS.map((text, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                  {text}
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Right: frosted glass product panel */}
          <motion.div
            {...motionProps}
            transition={{ ...transition, delay: 0.15 }}
            className="w-full max-w-md shrink-0"
          >
            <GatewayApprovalPanel />
          </motion.div>
        </Container>
      </div>
    </section>
  );
}

/**
 * Mock UI panel: gateway approval flow — light panel, black text.
 */
function GatewayApprovalPanel() {
  return (
    <div
      className={cn(
        "rounded-3xl overflow-hidden shadow-2xl shadow-black/20",
        "bg-white backdrop-blur-xl border border-neutral-200"
      )}
      aria-hidden
    >
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200/80 bg-neutral-100/70 px-4 py-3">
        <span className="text-xs font-medium uppercase tracking-wider text-neutral-600">
          Agent request
        </span>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-accent/20 px-2.5 py-1 text-[10px] font-medium text-accent">
            Pending
          </span>
          <span
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
              "bg-destructive text-white ring-2 ring-destructive/30"
            )}
            aria-hidden
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.21.502l-1.13 2.257a11.042 11.042 0 01-5.516-5.517l2.257-1.128a1 1 0 00.502-1.21L9.228 3.683A1 1 0 008.279 3H5z" />
            </svg>
          </span>
        </div>
      </div>
      <div className="p-4 sm:p-5">
        <dl className="space-y-2 text-xs">
          <div className="flex justify-between gap-2">
            <dt className="text-neutral-600">action</dt>
            <dd className="font-mono text-black">update_deal</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-neutral-600">resource</dt>
            <dd className="font-mono text-black">crm:deal:abc123</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-neutral-600">risk</dt>
            <dd className="text-accent">medium</dd>
          </div>
        </dl>
        <p className="mt-3 border-t border-neutral-200 pt-3 text-[11px] text-neutral-600">
          Policy → require_approval_if_stage
        </p>
        <div className="mt-4 flex gap-2">
          <span className="inline-flex h-9 flex-1 items-center justify-center rounded-xl border border-accent/40 bg-accent/20 text-xs font-medium text-accent">
            Approve
          </span>
          <span className="inline-flex h-9 flex-1 items-center justify-center rounded-xl border border-destructive/40 bg-destructive/10 text-xs font-medium text-destructive">
            Deny
          </span>
        </div>
        <p className="mt-3 text-[10px] text-neutral-500">
          Receipt #rcpt_7x9k2m
        </p>
      </div>
    </div>
  );
}
