"use client";

import * as React from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";
import { HelpCircle, Layers, Lightbulb } from "lucide-react";

const problems = [
  {
    number: "01",
    title: "Unchecked Agent Actions",
    description:
      "AI agents execute write operations directly against production systems. No policy evaluation. No human oversight. No audit trail.",
    icon: HelpCircle,
    iconBg: "bg-emerald-500",
  },
  {
    number: "02",
    title: "Invisible Risk Exposure",
    description:
      "High-value transactions, sensitive data modifications, and irreversible actions happen without visibility into what agents are doing.",
    icon: Layers,
    iconBg: "bg-violet-500",
  },
  {
    number: "03",
    title: "Compliance Blind Spots",
    description:
      "When regulators ask for proof of authorization and decision lineage, there's no cryptographic evidence to provide.",
    icon: Lightbulb,
    iconBg: "bg-sky-500",
  },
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
      className="relative overflow-hidden bg-[#F8F6F1] pt-section-mobile lg:pt-section pb-section-mobile lg:pb-section"
      aria-labelledby="problems-heading"
    >
      {/* Section-wide dotted pattern (light) */}
      <div className="absolute inset-0 z-0" aria-hidden>
        <svg className="absolute inset-0 h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="problems-dots" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="10" cy="10" r="0.6" fill="#d4d4d4" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#problems-dots)" opacity={0.6} />
          <ellipse cx="50%" cy="55%" rx="32%" ry="14%" fill="none" stroke="#d4d4d4" strokeWidth="0.5" strokeDasharray="4 8" opacity={0.5} />
          <ellipse cx="50%" cy="55%" rx="24%" ry="10%" fill="none" stroke="#d4d4d4" strokeWidth="0.5" strokeDasharray="3 6" opacity={0.5} />
        </svg>
      </div>

      <Container size="wide" className="relative z-10">
        {/* Centered headline */}
        <motion.header
          {...fadeIn}
          className="text-center max-w-3xl mx-auto mb-16 lg:mb-20"
        >
          <h2
            id="problems-heading"
            className="font-display font-bold text-neutral-900 text-4xl sm:text-5xl lg:text-6xl leading-tight"
          >
            AI agents are powerful.
            <br />
            <span className="text-neutral-600">
              But power without governance is liability.
            </span>
          </h2>
        </motion.header>

        {/* Two-column: image (left) + cards (right), same height */}
        <motion.div
          {...staggerContainer}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch"
        >
          {/* Left part only: image alone — stretches to match cards height */}
          <motion.div
            {...staggerItem}
            className="lg:col-span-7 relative min-h-[320px] lg:min-h-0 rounded-2xl overflow-hidden"
          >
            <Image
              src="/images/nature3.jpeg"
              alt=""
              fill
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 58vw"
              priority={false}
            />
          </motion.div>

          {/* Cards stack — right column (light background) */}
          <div className="lg:col-span-5 space-y-6">
            {problems.map((problem) => {
              const Icon = problem.icon;
              return (
                <motion.article
                  key={problem.number}
                  {...staggerItem}
                  className={cn(
                    "rounded-xl bg-white border border-neutral-200 shadow-sm",
                    "p-6 transition-shadow hover:shadow-md"
                  )}
                >
                  <div className="flex gap-4">
                    <div
                      className={cn(
                        "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-white",
                        problem.iconBg
                      )}
                    >
                      <Icon className="w-5 h-5" strokeWidth={2} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg text-neutral-900 mb-2">
                        {problem.title}
                      </h3>
                      <p className="text-neutral-600 text-sm leading-relaxed">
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
