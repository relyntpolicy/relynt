"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Shield, CheckCircle, ClipboardList, Lock } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

export function HeroSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: previewRef,
    offset: ["start end", "end start"],
  });

  const rotateX = useTransform(scrollYProgress, [0, 0.35, 0.5], [12, 3, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.35, 0.5], [0.92, 0.97, 1]);
  const previewOpacity = useTransform(scrollYProgress, [0, 0.25], [0, 1]);
  const previewY = useTransform(scrollYProgress, [0, 0.5], [60, 0]);

  return (
    <div ref={sectionRef}>
      {/* ── Hero with background image ── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Full-bleed background image */}
        <div className="absolute inset-0" aria-hidden>
          <Image
            src="/images/hero-img.jpg"
            alt=""
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
            quality={90}
          />
          {/* Overlays for text readability */}
          <div className="absolute inset-0 bg-black/30" />
          {/* Darken top for navbar */}
          <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-black/50 to-transparent" />
          {/* Heavy bottom fade — blends image into dark page bg */}
          <div
            className="absolute inset-x-0 bottom-0 h-[45%]"
            style={{
              background: "linear-gradient(to top, var(--color-background) 0%, var(--color-background) 10%, transparent 100%)",
            }}
          />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-4xl mx-auto px-6 lg:px-8 text-center pt-20 pb-32 lg:pt-24 lg:pb-40">
          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease }}
            className="text-4xl sm:text-5xl lg:text-7xl font-semibold tracking-tight leading-[1.08] mb-8 text-white"
          >
            <span className="block">Govern agent writes.</span>
            <span className="block">Approve.</span>
            <span className="block relative inline-block">
              {/* Glow layer */}
              <span
                className="absolute inset-0 bg-clip-text text-transparent select-none"
                aria-hidden
                style={{
                  backgroundImage:
                    "linear-gradient(135deg, oklch(0.78 0.14 55) 0%, oklch(0.65 0.10 55) 100%)",
                  filter: "blur(20px)",
                  opacity: 0.6,
                }}
              >
                Audit.
              </span>
              <span
                className="relative bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    "linear-gradient(135deg, oklch(0.78 0.14 55) 0%, oklch(0.65 0.10 55) 100%)",
                }}
              >
                Audit.
              </span>
            </span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease }}
            className="text-base lg:text-lg max-w-xl mx-auto leading-relaxed mb-10"
            style={{ color: "oklch(0.85 0.005 50)" }}
          >
            Policy gateway for AI agent write actions. Control writes into CRM
            and ticketing systems, with human approvals and audit-ready signed
            receipts.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-14"
          >
            <Link
              href="/request-access"
              className="inline-flex items-center gap-2 px-7 h-12 text-sm font-medium rounded-lg transition-all duration-300 group hover:-translate-y-px"
              style={{
                background: "oklch(0.97 0.005 50)",
                color: "oklch(0.09 0.008 50)",
                boxShadow: "0 0 24px oklch(1 0 0 / 0.15), 0 4px 16px oklch(0 0 0 / 0.3)",
              }}
            >
              Request access
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/#features"
              className="inline-flex items-center gap-2 h-12 px-7 text-sm font-medium rounded-lg transition-all duration-300"
              style={{
                background: "oklch(1 0 0 / 0.08)",
                backdropFilter: "blur(12px)",
                border: "1px solid oklch(1 0 0 / 0.15)",
                color: "oklch(0.9 0.005 50)",
              }}
            >
              Explore the product
            </Link>
          </motion.div>

          {/* Feature chips */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.55, ease }}
            className="flex flex-wrap items-center justify-center gap-2"
          >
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
                transition={{ duration: 0.4, delay: 0.6 + i * 0.07, ease }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
                style={{
                  background: "oklch(1 0 0 / 0.06)",
                  backdropFilter: "blur(8px)",
                  border: "1px solid oklch(1 0 0 / 0.10)",
                  color: "oklch(0.8 0.005 50)",
                }}
              >
                <chip.Icon className="w-3.5 h-3.5" style={{ color: "oklch(0.75 0.10 55)" }} />
                {chip.label}
              </motion.span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Product preview — emerges from the fade ── */}
      <section ref={previewRef} className="relative -mt-20 pb-24 lg:pb-32 overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-4 lg:px-6">
          <motion.div
            style={{
              rotateX,
              scale,
              opacity: previewOpacity,
              y: previewY,
              transformPerspective: 1200,
              transformOrigin: "center top",
            }}
          >
            {/* Glass frame */}
            <div
              className="relative rounded-2xl"
              style={{
                background: "oklch(0.10 0.008 50 / 0.5)",
                backdropFilter: "blur(20px) saturate(1.3)",
                border: "1px solid oklch(1 0.01 55 / 0.10)",
                padding: "6px",
                boxShadow: `
                  inset 0 0.5px 0 0 oklch(1 0 0 / 0.08),
                  0 24px 80px oklch(0 0 0 / 0.5),
                  0 4px 20px oklch(0.65 0.12 55 / 0.05)
                `,
              }}
            >
              {/* Top light streak */}
              <div
                className="absolute top-0 left-0 right-0 h-px z-10 pointer-events-none"
                style={{
                  background: "linear-gradient(90deg, transparent 15%, oklch(1 0 0 / 0.12) 40%, oklch(1 0 0 / 0.2) 50%, oklch(1 0 0 / 0.12) 60%, transparent 85%)",
                }}
              />

              {/* Screenshot */}
              <div className="relative rounded-xl overflow-hidden">
                <Image
                  src="/images/product-preview.png"
                  alt="Relynt dashboard — receipts, policies, and agent activity"
                  width={2180}
                  height={1328}
                  className="w-full h-auto block"
                  quality={95}
                  priority
                />
                {/* Recessed screen */}
                <div
                  className="absolute inset-0 pointer-events-none rounded-xl"
                  style={{
                    boxShadow: "inset 0 2px 8px oklch(0 0 0 / 0.3), inset 0 0 0 1px oklch(0 0 0 / 0.15)",
                  }}
                />
                {/* Bottom fade */}
                <div
                  className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
                  style={{
                    background: "linear-gradient(to top, oklch(0.09 0.008 50) 0%, transparent 100%)",
                  }}
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
