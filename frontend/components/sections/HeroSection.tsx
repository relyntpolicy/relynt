"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AsciiWave } from "@/components/landing/ascii-wave";

const flowCards = [
  { value: "Agent request", label: "Policy evaluation before every write.", company: "IDENTITY" },
  { value: "Slack approval", label: "Human review for high-risk actions.", company: "APPROVAL" },
  { value: "Signed receipt", label: "Tamper-evident proof of every decision.", company: "AUDIT" },
  { value: "Zero trust", label: "Default deny. Explicit allow only.", company: "SECURITY" },
];

/* ── Typewriter hook ── */
const TYPEWRITER_LINES = [
  { text: "Govern every AI", accent: false },
  { text: "agent ", accent: false },
  { text: "write action.", accent: true },
];

function useTypewriter(lines: typeof TYPEWRITER_LINES, speed = 40, startDelay = 600) {
  const [displayLines, setDisplayLines] = useState<Array<{ text: string; accent: boolean }>>([]);
  const [done, setDone] = useState(false);
  const [cursorVisible, setCursorVisible] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) {
      setDisplayLines(lines);
      setDone(true);
      setCursorVisible(false);
      return;
    }

    let timeout: ReturnType<typeof setTimeout>;
    let lineIndex = 0;
    let charIndex = 0;
    const current: Array<{ text: string; accent: boolean }> = [];

    const type = () => {
      if (lineIndex >= lines.length) {
        setDone(true);
        timeout = setTimeout(() => setCursorVisible(false), 1500);
        return;
      }

      const line = lines[lineIndex];
      if (charIndex === 0) {
        current.push({ text: "", accent: line.accent });
      }

      if (charIndex < line.text.length) {
        current[current.length - 1] = {
          text: line.text.slice(0, charIndex + 1),
          accent: line.accent,
        };
        setDisplayLines([...current]);
        charIndex++;
        timeout = setTimeout(type, speed);
      } else {
        lineIndex++;
        charIndex = 0;
        timeout = setTimeout(type, 100);
      }
    };

    timeout = setTimeout(type, startDelay);
    return () => clearTimeout(timeout);
  }, []);

  return { displayLines, done, cursorVisible };
}

/* ── Particle network canvas ── */
function ParticleField({ className }: { className?: string }) {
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

    // Spawn particles
    const count = Math.min(70, Math.floor(w() / 16));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w(),
        y: Math.random() * h(),
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.2 - 0.08,
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.4 + 0.1,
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

      // Connection lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `oklch(0.7 0.18 170 / ${0.07 * (1 - dist / 130)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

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
      className={className}
      style={{ width: "100%", height: "100%" }}
    />
  );
}

export function HeroSection() {
  const [isVisible, setIsVisible] = useState(false);
  const { displayLines, done, cursorVisible } = useTypewriter(TYPEWRITER_LINES);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <section className="relative min-h-screen flex flex-col justify-center overflow-hidden pt-20">
      {/* Subtle grid */}
      <div className="absolute inset-0 grid-pattern opacity-50" />

      {/* Particle network */}
      <div className="absolute inset-0 opacity-40 pointer-events-none overflow-hidden">
        <ParticleField />
      </div>

      {/* ASCII Wave */}
      <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
        <AsciiWave className="w-full h-full" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-24">
        {/* Headline with typewriter */}
        <div className="text-center max-w-5xl mx-auto mb-10">
          <h1
            className={`font-heading text-5xl md:text-7xl font-semibold tracking-tight leading-[0.95] mb-8 transition-all duration-700 delay-100 lg:text-7xl min-h-[1em] ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            {displayLines.map((line, i) => (
              <span key={i}>
                {i === 1 ? "" : i > 0 ? <br /> : null}
                <span className={`text-balance ${line.accent ? "fx-gradient-text-animated" : ""}`}>
                  {line.text}
                </span>
              </span>
            ))}
            {cursorVisible && <span className="fx-typewriter-cursor" />}
          </h1>

          <p
            className={`text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed transition-all duration-700 delay-200 ${
              isVisible && done ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            Policy gateway for AI agent write actions. Control writes into CRM
            and ticketing systems, with human approvals and audit-ready signed
            receipts.
          </p>
        </div>

        {/* CTAs */}
        <div
          className={`flex flex-col sm:flex-row items-center justify-center gap-3 mb-20 transition-all duration-700 delay-300 ${
            isVisible && done ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          <Link
            href="/request-access"
            className="inline-flex items-center gap-2 bg-foreground hover:bg-foreground/90 text-background px-6 h-11 text-sm font-medium rounded-lg group transition-colors"
          >
            Request access
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/#features"
            className="inline-flex items-center gap-2 h-11 px-6 text-sm font-medium border border-border hover:bg-secondary/50 bg-transparent rounded-lg transition-colors"
          >
            Explore the product
          </Link>
        </div>

        {/* Stats */}
        <div
          className={`grid grid-cols-2 lg:grid-cols-4 gap-px bg-border rounded-xl overflow-hidden card-shadow transition-all duration-700 delay-[400ms] ${
            isVisible && done ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          {flowCards.map((stat) => (
            <div key={stat.company} className="p-6 lg:p-8 flex justify-between min-h-[140px] bg-background lg:py-8 flex-col">
              <div>
                <span className="text-xl lg:text-2xl font-semibold">{stat.value}</span>
                <span className="text-muted-foreground text-sm lg:text-base"> {stat.label}</span>
              </div>
              <div className="font-mono text-xs text-muted-foreground/60 tracking-widest mt-4">
                {stat.company}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
