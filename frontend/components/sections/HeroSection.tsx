"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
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

  return (
    <div className="relative w-full max-w-[520px]">
      {/* Ambient glow behind the visual — strong, visible light source */}
      <div
        className="absolute -inset-24 rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, oklch(0.7 0.18 170 / 0.2) 0%, oklch(0.55 0.14 180 / 0.06) 40%, transparent 65%)",
          filter: "blur(60px)",
        }}
      />

      {/* Card container */}
      <div
        className="relative rounded-2xl overflow-hidden"
        style={{
          background: "oklch(0.1 0.02 260 / 0.95)",
          border: "1px solid oklch(0.22 0.02 260)",
          boxShadow: `
            0 24px 80px -12px oklch(0 0 0 / 0.7),
            0 0 0 1px oklch(0.7 0.18 170 / 0.04),
            inset 0 1px 0 0 oklch(1 0 0 / 0.04)
          `,
        }}
      >
        {/* Header bar */}
        <div
          className="flex items-center justify-between px-5 py-3"
          style={{ borderBottom: "1px solid oklch(0.18 0.015 260)" }}
        >
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: "oklch(0.6 0.22 25 / 0.5)" }} />
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: "oklch(0.75 0.15 85 / 0.4)" }} />
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: "oklch(0.6 0.2 145 / 0.4)" }} />
            </div>
            <span className="text-[11px] font-mono ml-2" style={{ color: "oklch(0.5 0.02 260)" }}>
              relynt gateway
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-1.5 h-1.5 rounded-full transition-all duration-500"
                style={{
                  background: i === activePhase ? "oklch(0.7 0.18 170)" : "oklch(0.25 0.02 260)",
                  boxShadow: i === activePhase ? "0 0 6px oklch(0.7 0.18 170 / 0.5)" : "none",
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
              borderColor: activePhase === 0 ? "oklch(0.7 0.18 170 / 0.3)" : "oklch(0.18 0.015 260)",
              background: activePhase === 0 ? "oklch(0.13 0.025 260)" : "oklch(0.09 0.015 260)",
            }}
            transition={{ duration: 0.5 }}
            className="rounded-xl p-4"
            style={{ border: "1px solid oklch(0.18 0.015 260)" }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-mono font-bold"
                  style={{
                    background: activePhase >= 0 ? "oklch(0.7 0.18 170 / 0.15)" : "oklch(0.15 0.015 260)",
                    color: activePhase >= 0 ? "oklch(0.7 0.18 170)" : "oklch(0.4 0.02 260)",
                  }}
                >
                  1
                </div>
                <span className="text-xs font-medium" style={{ color: "oklch(0.8 0.01 240)" }}>
                  Agent Request
                </span>
              </div>
              <motion.span
                animate={{
                  color: activePhase === 0 ? "oklch(0.7 0.18 170)" : "oklch(0.35 0.02 260)",
                }}
                className="text-[10px] font-mono"
              >
                {activePhase === 0 ? "PROCESSING" : activePhase > 0 ? "RECEIVED" : "WAITING"}
              </motion.span>
            </div>
            <div className="font-mono text-[11px] leading-relaxed space-y-0.5" style={{ color: "oklch(0.5 0.02 260)" }}>
              <div>
                <span style={{ color: "oklch(0.4 0.02 260)" }}>agent:</span>{" "}
                <span style={{ color: "oklch(0.65 0.12 170)" }}>sales-copilot</span>
              </div>
              <div>
                <span style={{ color: "oklch(0.4 0.02 260)" }}>action:</span>{" "}
                <span style={{ color: "oklch(0.7 0.12 80)" }}>update_deal</span>
              </div>
              <div>
                <span style={{ color: "oklch(0.4 0.02 260)" }}>resource:</span>{" "}
                crm:deal:123
              </div>
              <div>
                <span style={{ color: "oklch(0.4 0.02 260)" }}>amount:</span>{" "}
                <span style={{ color: "oklch(0.7 0.15 50)" }}>$50,000</span>
              </div>
            </div>
          </motion.div>

          {/* Connector line */}
          <div className="flex justify-center">
            <motion.div
              animate={{
                background: activePhase >= 1
                  ? "linear-gradient(180deg, oklch(0.7 0.18 170 / 0.5), oklch(0.7 0.18 170 / 0.1))"
                  : "linear-gradient(180deg, oklch(0.2 0.015 260), oklch(0.15 0.015 260))",
              }}
              className="w-px h-4 rounded-full"
            />
          </div>

          {/* Step 2: Policy Evaluation */}
          <motion.div
            animate={{
              borderColor: activePhase === 1 ? "oklch(0.7 0.18 80 / 0.3)" : "oklch(0.18 0.015 260)",
              background: activePhase === 1 ? "oklch(0.13 0.025 260)" : "oklch(0.09 0.015 260)",
            }}
            transition={{ duration: 0.5 }}
            className="rounded-xl p-4"
            style={{ border: "1px solid oklch(0.18 0.015 260)" }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-mono font-bold"
                  style={{
                    background: activePhase >= 1 ? "oklch(0.7 0.18 80 / 0.15)" : "oklch(0.15 0.015 260)",
                    color: activePhase >= 1 ? "oklch(0.7 0.18 80)" : "oklch(0.4 0.02 260)",
                  }}
                >
                  2
                </div>
                <span className="text-xs font-medium" style={{ color: "oklch(0.8 0.01 240)" }}>
                  Policy Evaluation
                </span>
              </div>
              <motion.span
                animate={{
                  color: activePhase === 1 ? "oklch(0.7 0.18 80)" : activePhase > 1 ? "oklch(0.35 0.02 260)" : "oklch(0.25 0.015 260)",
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
                        ? "oklch(0.7 0.18 80 / 0.1)"
                        : "oklch(0.7 0.18 170 / 0.08)"
                      : "oklch(0.15 0.015 260)",
                    color: tag.active
                      ? tag.warn
                        ? "oklch(0.7 0.18 80 / 0.8)"
                        : "oklch(0.7 0.18 170 / 0.7)"
                      : "oklch(0.3 0.015 260)",
                    border: `1px solid ${
                      tag.active
                        ? tag.warn
                          ? "oklch(0.7 0.18 80 / 0.15)"
                          : "oklch(0.7 0.18 170 / 0.1)"
                        : "oklch(0.18 0.015 260)"
                    }`,
                  }}
                >
                  {tag.label}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Connector line */}
          <div className="flex justify-center">
            <motion.div
              animate={{
                background: activePhase >= 2
                  ? "linear-gradient(180deg, oklch(0.6 0.2 145 / 0.5), oklch(0.6 0.2 145 / 0.1))"
                  : "linear-gradient(180deg, oklch(0.2 0.015 260), oklch(0.15 0.015 260))",
              }}
              className="w-px h-4 rounded-full"
            />
          </div>

          {/* Step 3: Receipt */}
          <motion.div
            animate={{
              borderColor: activePhase === 2 ? "oklch(0.6 0.2 145 / 0.3)" : "oklch(0.18 0.015 260)",
              background: activePhase === 2 ? "oklch(0.13 0.025 260)" : "oklch(0.09 0.015 260)",
            }}
            transition={{ duration: 0.5 }}
            className="rounded-xl p-4"
            style={{ border: "1px solid oklch(0.18 0.015 260)" }}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-mono font-bold"
                  style={{
                    background: activePhase >= 2 ? "oklch(0.6 0.2 145 / 0.15)" : "oklch(0.15 0.015 260)",
                    color: activePhase >= 2 ? "oklch(0.6 0.2 145)" : "oklch(0.4 0.02 260)",
                  }}
                >
                  3
                </div>
                <span className="text-xs font-medium" style={{ color: "oklch(0.8 0.01 240)" }}>
                  Signed Receipt
                </span>
              </div>
              <motion.div
                animate={{
                  opacity: activePhase === 2 ? 1 : 0.3,
                }}
                className="flex items-center gap-1.5"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    background: activePhase === 2 ? "oklch(0.6 0.2 145)" : "oklch(0.25 0.015 260)",
                    boxShadow: activePhase === 2 ? "0 0 6px oklch(0.6 0.2 145 / 0.5)" : "none",
                  }}
                />
                <span
                  className="text-[10px] font-mono"
                  style={{ color: activePhase === 2 ? "oklch(0.6 0.2 145)" : "oklch(0.25 0.015 260)" }}
                >
                  VERIFIED
                </span>
              </motion.div>
            </div>
            <div className="font-mono text-[11px] leading-relaxed space-y-0.5" style={{ color: "oklch(0.5 0.02 260)" }}>
              <div>
                <span style={{ color: "oklch(0.4 0.02 260)" }}>receipt:</span>{" "}
                <span style={{ color: "oklch(0.6 0.12 170)" }}>rct_8f3a...e91d</span>
              </div>
              <div>
                <span style={{ color: "oklch(0.4 0.02 260)" }}>decision:</span>{" "}
                <span style={{ color: activePhase === 2 ? "oklch(0.6 0.2 145)" : "oklch(0.4 0.02 260)" }}>approved</span>
              </div>
              <div>
                <span style={{ color: "oklch(0.4 0.02 260)" }}>sig:</span>{" "}
                hmac-sha256:9c1f...
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom status */}
        <div
          className="px-5 py-3 flex items-center justify-between"
          style={{ borderTop: "1px solid oklch(0.18 0.015 260)" }}
        >
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ background: "oklch(0.6 0.2 145)" }}
              />
              <span className="text-[10px] font-mono" style={{ color: "oklch(0.4 0.02 260)" }}>
                Gateway active
              </span>
            </div>
          </div>
          <span className="text-[10px] font-mono" style={{ color: "oklch(0.3 0.015 260)" }}>
            latency: 23ms
          </span>
        </div>
      </div>
    </div>
  );
}

/* ── Floating micro-particles ── */
function MicroParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    const particles: Array<{
      x: number; y: number; vx: number; vy: number; size: number; opacity: number;
    }> = [];

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const w = () => canvas.offsetWidth;
    const h = () => canvas.offsetHeight;

    for (let i = 0; i < 20; i++) {
      particles.push({
        x: Math.random() * w(),
        y: Math.random() * h(),
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.1 - 0.05,
        size: Math.random() * 1.5 + 0.5,
        opacity: Math.random() * 0.3 + 0.08,
      });
    }

    const draw = () => {
      const cw = w();
      const ch = h();
      ctx.clearRect(0, 0, cw, ch);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = cw;
        if (p.x > cw) p.x = 0;
        if (p.y < 0) p.y = ch;
        if (p.y > ch) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `oklch(0.7 0.18 170 / ${p.opacity})`;
        ctx.fill();
      });

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ width: "100%", height: "100%" }}
    />
  );
}

/* ── Hero background — all atmosphere layers ── */
function HeroGrid() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      {/* 1. Noise/grain texture — breaks up flat digital black */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "180px 180px",
        }}
      />

      {/* 2. Perspective grid — vanishing point toward right center */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            linear-gradient(oklch(0.7 0.18 170 / 0.035) 1px, transparent 1px),
            linear-gradient(90deg, oklch(0.7 0.18 170 / 0.035) 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
          maskImage: "radial-gradient(ellipse 90% 70% at 65% 50%, black 20%, transparent 70%)",
          WebkitMaskImage: "radial-gradient(ellipse 90% 70% at 65% 50%, black 20%, transparent 70%)",
        }}
      />

      {/* 3. Primary ambient orb — shifted toward center, 2x opacity */}
      <div
        className="absolute top-[-10%] right-[10%] w-[1000px] h-[1000px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, oklch(0.7 0.18 170 / 0.35) 0%, oklch(0.55 0.14 180 / 0.12) 30%, transparent 55%)",
          filter: "blur(100px)",
        }}
      />

      {/* 4. Center bridge wash — spans across both columns */}
      <div
        className="absolute top-[20%] left-[15%] w-[70vw] h-[500px]"
        style={{
          background:
            "radial-gradient(ellipse 100% 80% at 50% 50%, oklch(0.7 0.18 170 / 0.1) 0%, oklch(0.55 0.12 200 / 0.04) 40%, transparent 65%)",
          filter: "blur(70px)",
        }}
      />

      {/* 5. Secondary orb — bottom left, cooler tone, boosted */}
      <div
        className="absolute bottom-[-10%] left-[-5%] w-[650px] h-[650px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, oklch(0.55 0.12 200 / 0.14) 0%, transparent 50%)",
          filter: "blur(60px)",
        }}
      />

      {/* 6. Headline glow — large teal wash behind the left copy */}
      <div
        className="absolute top-[15%] left-[0%] w-[600px] h-[450px] rounded-full"
        style={{
          background:
            "radial-gradient(ellipse 100% 80%, oklch(0.7 0.18 170 / 0.14) 0%, oklch(0.6 0.15 180 / 0.04) 45%, transparent 65%)",
          filter: "blur(70px)",
        }}
      />

      {/* 7. Scan line — horizontal sweep */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background: "linear-gradient(90deg, transparent 0%, oklch(0.7 0.18 170 / 0.12) 30%, oklch(0.7 0.18 170 / 0.12) 70%, transparent 100%)",
          animation: "scanDown 8s ease-in-out infinite",
        }}
      />

      {/* 8. Micro-particles — slow-drifting specks */}
      <MicroParticles />

      {/* 9. Edge vignette — darkens corners for depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 50%, transparent 40%, oklch(0.06 0.012 260 / 0.6) 100%)",
        }}
      />
    </div>
  );
}

/* ══════════════════════════════════════════
   HERO SECTION
   ══════════════════════════════════════════ */
export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden pt-16 pb-20 lg:pt-20 lg:pb-28">
      <HeroGrid />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-[1fr_1fr] gap-12 lg:gap-16 items-center">
          {/* Left — copy */}
          <div>
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0, ease }}
              className="mb-8"
            >
              <span
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-mono tracking-wide"
                style={{
                  background: "oklch(0.7 0.18 170 / 0.08)",
                  border: "1px solid oklch(0.7 0.18 170 / 0.12)",
                  color: "oklch(0.7 0.18 170)",
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full animate-pulse"
                  style={{ background: "oklch(0.7 0.18 170)" }}
                />
                NOW IN EARLY ACCESS
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease }}
              className="font-heading text-4xl sm:text-5xl md:text-6xl lg:text-[4.25rem] font-semibold tracking-tight leading-[1.05] mb-8"
            >
              <span className="block">Govern agent writes.</span>
              <span className="block">Approve.</span>
              <span className="relative block">
                <span
                  className="absolute inset-0 blur-2xl opacity-30 pointer-events-none select-none"
                  aria-hidden
                  style={{ color: "oklch(0.7 0.18 170)" }}
                >
                  Audit.
                </span>
                <span
                  className="relative bg-clip-text text-transparent"
                  style={{
                    backgroundImage:
                      "linear-gradient(135deg, oklch(0.78 0.2 170) 0%, oklch(0.7 0.18 170) 40%, oklch(0.6 0.15 190) 100%)",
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
                className="inline-flex items-center gap-2 px-6 h-11 text-sm font-medium rounded-xl group transition-all duration-300 hover:-translate-y-px"
                style={{
                  background: "linear-gradient(135deg, oklch(0.7 0.18 170), oklch(0.58 0.15 180))",
                  color: "oklch(0.08 0.015 260)",
                  boxShadow: `
                    0 0 0 1px oklch(0.7 0.18 170 / 0.4),
                    0 2px 12px -2px oklch(0.7 0.18 170 / 0.35),
                    0 0 40px -8px oklch(0.7 0.18 170 / 0.2)
                  `,
                }}
              >
                Request access
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/#features"
                className="inline-flex items-center gap-2 h-11 px-6 text-sm font-medium rounded-xl transition-all duration-300 hover:bg-white/[0.04]"
                style={{
                  border: "1px solid oklch(0.28 0.02 260)",
                  color: "oklch(0.8 0.01 240)",
                }}
              >
                Explore the product
              </Link>
            </motion.div>

            {/* Feature chips — visually separated group */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5, ease }}
            >
              {/* Divider */}
              <div
                className="w-12 h-px mb-5"
                style={{ background: "oklch(0.3 0.02 260)" }}
              />
              <p
                className="text-[11px] font-mono uppercase tracking-widest mb-4"
                style={{ color: "oklch(0.45 0.02 260)" }}
              >
                Built-in controls
              </p>
              <div className="flex flex-wrap gap-2">
              {[
                { label: "Identity", icon: "M10 2a4 4 0 00-4 4v1a4 4 0 008 0V6a4 4 0 00-4-4zM6 14a4 4 0 00-4 4h16a4 4 0 00-4-4H6z" },
                { label: "Approval", icon: "M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" },
                { label: "Audit", icon: "M9 2a1 1 0 000 2h2a1 1 0 100-2H9zM4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm5 2a1 1 0 000 2h2a1 1 0 100-2H9zm-1 4a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1zm1 3a1 1 0 100 2h2a1 1 0 100-2H9z" },
                { label: "Security", icon: "M10 1l-7 3v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10V4l-7-3z" },
              ].map((chip, i) => (
                <motion.span
                  key={chip.label}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.55 + i * 0.07, ease }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
                  style={{
                    background: "oklch(0.14 0.02 260)",
                    border: "1px solid oklch(0.22 0.02 260)",
                    color: "oklch(0.65 0.02 240)",
                  }}
                >
                  <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5" style={{ color: "oklch(0.7 0.18 170 / 0.6)" }}>
                    <path d={chip.icon} />
                  </svg>
                  {chip.label}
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

      <style>{`
        @keyframes scanDown {
          0% { transform: translateY(0); opacity: 0; }
          5% { opacity: 1; }
          95% { opacity: 1; }
          100% { transform: translateY(100vh); opacity: 0; }
        }
      `}</style>
    </section>
  );
}
