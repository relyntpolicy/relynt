"use client";

import { useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

/* ── Escalating danger intensities per card ── */
const dangerLevels = [
  { accent: "oklch(0.6 0.18 35)", accentMuted: "oklch(0.6 0.18 35 / 0.5)", label: "WARNING" },
  { accent: "oklch(0.55 0.22 25)", accentMuted: "oklch(0.55 0.22 25 / 0.6)", label: "CRITICAL" },
  { accent: "oklch(0.5 0.25 20)", accentMuted: "oklch(0.5 0.25 20 / 0.7)", label: "FAILURE" },
];

/* ── Problem data ── */
const problems = [
  {
    title: "Unchecked Agent Actions",
    description:
      "AI agents execute write operations directly against production systems. No policy evaluation. No human oversight. No audit trail.",
    stat: { value: 88, suffix: "%", label: "of AI incidents from uncontrolled writes" },
    uiType: "terminal" as const,
  },
  {
    title: "Invisible Risk Exposure",
    description:
      "High-value transactions, sensitive data modifications, and irreversible actions happen without visibility into what agents are doing.",
    stat: { value: 3.2, suffix: "x", label: "risk increase without write controls" },
    uiType: "alert" as const,
  },
  {
    title: "Compliance Blind Spots",
    description:
      "When regulators ask for proof of authorization and decision lineage, there's no cryptographic evidence to provide.",
    stat: { value: 67, suffix: "%", label: "of orgs fail agent audit readiness" },
    uiType: "audit" as const,
  },
];

/* ── Animated counter ── */
function Counter({
  target,
  suffix,
  inView,
}: {
  target: number;
  suffix: string;
  inView: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!inView || hasAnimated.current || !ref.current) return;
    hasAnimated.current = true;

    const startTime = performance.now();
    const duration = 2200;
    const el = ref.current;
    const isInt = Number.isInteger(target);

    function tick(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = eased * target;
      el.textContent = `${isInt ? Math.round(current) : current.toFixed(1)}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }, [inView, target, suffix]);

  return (
    <span ref={ref} className="tabular-nums">
      0{suffix}
    </span>
  );
}

/* ── Mockup wrapper — gives mockups a distinct inset surface ── */
function MockupFrame({ children, index }: { children: React.ReactNode; index: number }) {
  const danger = dangerLevels[index];
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        background: "oklch(0.06 0.012 260)",
        border: "1px solid oklch(0.16 0.015 260)",
        boxShadow: `
          inset 0 2px 8px -2px oklch(0 0 0 / 0.5),
          inset 0 0 0 1px oklch(0 0 0 / 0.15),
          0 0 20px -8px ${danger.accent.replace(")", " / 0.06)")}
        `,
      }}
    >
      {children}
    </div>
  );
}

/* ── Mini UI mockups ── */
function TerminalMockup() {
  return (
    <>
      <div
        className="flex items-center gap-1.5 px-3 py-2"
        style={{ borderBottom: "1px solid oklch(0.14 0.012 260)" }}
      >
        <div className="w-2 h-2 rounded-full" style={{ background: "oklch(0.6 0.22 25 / 0.6)" }} />
        <div className="w-2 h-2 rounded-full" style={{ background: "oklch(0.75 0.15 85 / 0.35)" }} />
        <div className="w-2 h-2 rounded-full" style={{ background: "oklch(0.6 0.2 145 / 0.35)" }} />
        <span className="ml-2 text-[10px] font-mono" style={{ color: "oklch(0.35 0.015 260)" }}>
          agent-runtime.log
        </span>
      </div>
      <div className="p-3 font-mono text-[10px] leading-[1.7] space-y-0.5">
        <div style={{ color: "oklch(0.45 0.02 260)" }}>
          <span style={{ color: "oklch(0.3 0.015 260)" }}>[14:23:01]</span> agent.execute{" "}
          <span style={{ color: "oklch(0.6 0.22 25)" }}>DIRECT_WRITE</span>
        </div>
        <div style={{ color: "oklch(0.45 0.02 260)" }}>
          <span style={{ color: "oklch(0.3 0.015 260)" }}>[14:23:01]</span> target:{" "}
          <span style={{ color: "oklch(0.7 0.12 80 / 0.7)" }}>crm:deal:4891</span>
        </div>
        <div style={{ color: "oklch(0.45 0.02 260)" }}>
          <span style={{ color: "oklch(0.3 0.015 260)" }}>[14:23:01]</span> policy:{" "}
          <span style={{ color: "oklch(0.6 0.22 25)" }}>NONE</span>
        </div>
        <div style={{ color: "oklch(0.45 0.02 260)" }}>
          <span style={{ color: "oklch(0.3 0.015 260)" }}>[14:23:02]</span> approval:{" "}
          <span style={{ color: "oklch(0.6 0.22 25)" }}>SKIPPED</span>
        </div>
        <div style={{ color: "oklch(0.45 0.02 260)" }}>
          <span style={{ color: "oklch(0.3 0.015 260)" }}>[14:23:02]</span> receipt:{" "}
          <span style={{ color: "oklch(0.6 0.22 25)" }}>NONE</span>
        </div>
        <div className="flex items-center gap-1.5 pt-1" style={{ color: "oklch(0.55 0.2 25 / 0.7)" }}>
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "oklch(0.55 0.2 25 / 0.7)" }} />
          3 uncontrolled writes in last 60s
        </div>
      </div>
    </>
  );
}

function AlertMockup() {
  return (
    <>
      <div
        className="flex items-center justify-between px-3 py-2"
        style={{ borderBottom: "1px solid oklch(0.14 0.012 260)" }}
      >
        <span className="text-[10px] font-mono" style={{ color: "oklch(0.35 0.015 260)" }}>
          risk-monitor
        </span>
        <span className="text-[9px] font-mono flex items-center gap-1.5" style={{ color: "oklch(0.65 0.18 50)" }}>
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "oklch(0.65 0.18 50)" }} />
          ELEVATED
        </span>
      </div>
      <div className="p-3 space-y-1.5">
        {[
          { action: "update_deal", amount: "$84,200", risk: "high" },
          { action: "close_ticket", amount: "INC-4451", risk: "medium" },
          { action: "modify_contact", amount: "PII fields", risk: "high" },
        ].map((item, i) => (
          <div
            key={i}
            className="flex items-center justify-between text-[10px] font-mono py-1.5 px-2.5 rounded-md"
            style={{
              background: item.risk === "high" ? "oklch(0.55 0.22 25 / 0.08)" : "oklch(0.65 0.18 60 / 0.05)",
              border: `1px solid ${item.risk === "high" ? "oklch(0.55 0.22 25 / 0.1)" : "oklch(0.65 0.18 60 / 0.06)"}`,
            }}
          >
            <span style={{ color: "oklch(0.5 0.02 260)" }}>{item.action}</span>
            <span style={{ color: "oklch(0.4 0.015 260)" }}>{item.amount}</span>
            <span
              className="px-1.5 py-0.5 rounded text-[8px] uppercase tracking-wider font-semibold"
              style={{
                color: item.risk === "high" ? "oklch(0.6 0.22 25)" : "oklch(0.65 0.18 60)",
                background: item.risk === "high" ? "oklch(0.55 0.22 25 / 0.12)" : "oklch(0.65 0.18 60 / 0.08)",
              }}
            >
              {item.risk}
            </span>
          </div>
        ))}
        <div className="text-[9px] font-mono pt-0.5" style={{ color: "oklch(0.3 0.015 260)" }}>
          No approval gate configured
        </div>
      </div>
    </>
  );
}

function AuditMockup() {
  return (
    <>
      <div
        className="flex items-center justify-between px-3 py-2"
        style={{ borderBottom: "1px solid oklch(0.14 0.012 260)" }}
      >
        <span className="text-[10px] font-mono" style={{ color: "oklch(0.35 0.015 260)" }}>
          audit-report.json
        </span>
        <span className="text-[9px] font-mono font-semibold" style={{ color: "oklch(0.5 0.25 20)" }}>
          INCOMPLETE
        </span>
      </div>
      <div className="p-3 font-mono text-[10px] leading-[1.7]">
        <div style={{ color: "oklch(0.35 0.015 260)" }}>{"{"}</div>
        <div className="pl-3" style={{ color: "oklch(0.45 0.02 260)" }}>
          <span style={{ color: "oklch(0.3 0.015 260)" }}>&quot;agent_id&quot;</span>:{" "}
          <span style={{ color: "oklch(0.7 0.12 80 / 0.6)" }}>&quot;sales-bot-3&quot;</span>,
        </div>
        <div className="pl-3" style={{ color: "oklch(0.45 0.02 260)" }}>
          <span style={{ color: "oklch(0.3 0.015 260)" }}>&quot;action&quot;</span>:{" "}
          <span style={{ color: "oklch(0.7 0.12 80 / 0.6)" }}>&quot;update_deal&quot;</span>,
        </div>
        <div className="pl-3" style={{ color: "oklch(0.45 0.02 260)" }}>
          <span style={{ color: "oklch(0.3 0.015 260)" }}>&quot;authorization&quot;</span>:{" "}
          <span className="line-through" style={{ color: "oklch(0.5 0.25 20)" }}>null</span>,
        </div>
        <div className="pl-3" style={{ color: "oklch(0.45 0.02 260)" }}>
          <span style={{ color: "oklch(0.3 0.015 260)" }}>&quot;receipt&quot;</span>:{" "}
          <span className="line-through" style={{ color: "oklch(0.5 0.25 20)" }}>null</span>,
        </div>
        <div className="pl-3" style={{ color: "oklch(0.45 0.02 260)" }}>
          <span style={{ color: "oklch(0.3 0.015 260)" }}>&quot;signature&quot;</span>:{" "}
          <span className="line-through" style={{ color: "oklch(0.5 0.25 20)" }}>null</span>,
        </div>
        <div style={{ color: "oklch(0.35 0.015 260)" }}>{"}"}</div>
        <div className="pt-1 text-[9px]" style={{ color: "oklch(0.45 0.22 20 / 0.6)" }}>
          Cannot verify decision lineage
        </div>
      </div>
    </>
  );
}

const mockupComponents = {
  terminal: TerminalMockup,
  alert: AlertMockup,
  audit: AuditMockup,
};

/* ── Problem Card ── */
function ProblemCard({
  problem,
  index,
  sectionInView,
}: {
  problem: (typeof problems)[0];
  index: number;
  sectionInView: boolean;
}) {
  const Mockup = mockupComponents[problem.uiType];
  const danger = dangerLevels[index];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={sectionInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: 0.2 + index * 0.15, ease }}
      className="group relative flex flex-col"
    >
      <div
        className="relative rounded-2xl p-6 lg:p-7 transition-all duration-500 hover:-translate-y-1 overflow-hidden flex flex-col flex-1"
        style={{
          background: "linear-gradient(180deg, oklch(0.11 0.02 260 / 0.95) 0%, oklch(0.09 0.015 260 / 0.9) 100%)",
          border: "1px solid oklch(0.22 0.02 260 / 0.6)",
          boxShadow: `
            0 8px 32px -8px oklch(0 0 0 / 0.5),
            inset 0 1px 0 0 oklch(1 0 0 / 0.03)
          `,
        }}
      >
        {/* Danger accent — top edge, escalating intensity */}
        <div
          className="absolute top-0 left-0 right-0 h-[2px]"
          style={{
            background: `linear-gradient(90deg, transparent 5%, ${danger.accentMuted} 30%, ${danger.accent} 50%, ${danger.accentMuted} 70%, transparent 95%)`,
          }}
        />

        {/* Danger corner glow — escalates per card */}
        <div
          className="absolute -top-16 -right-16 w-40 h-40 rounded-full pointer-events-none"
          style={{
            background: `radial-gradient(circle, ${danger.accent.replace(")", ` / ${0.05 + index * 0.03})`)} 0%, transparent 60%)`,
            filter: "blur(20px)",
          }}
        />

        {/* Severity badge */}
        <div className="flex items-center justify-between mb-5">
          <span
            className="text-[9px] font-mono font-semibold tracking-widest px-2 py-1 rounded-md"
            style={{
              color: danger.accent,
              background: `${danger.accent.replace(")", " / 0.08)")}`,
              border: `1px solid ${danger.accent.replace(")", " / 0.12)")}`,
            }}
          >
            {danger.label}
          </span>
          <span
            className="text-[10px] font-mono"
            style={{ color: "oklch(0.35 0.015 260)" }}
          >
            0{index + 1}/03
          </span>
        </div>

        {/* UI Mockup — distinct inset surface */}
        <div className="mb-6">
          <MockupFrame index={index}>
            <Mockup />
          </MockupFrame>
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold mb-2 text-foreground/90">
          {problem.title}
        </h3>

        {/* Description */}
        <p className="text-sm text-muted-foreground leading-relaxed mb-6 flex-1">
          {problem.description}
        </p>

        {/* Stat — large, freed from box, dominant */}
        <div
          className="pt-5 flex items-baseline gap-3"
          style={{ borderTop: `1px solid oklch(0.2 0.015 260 / 0.5)` }}
        >
          <span
            className="text-4xl lg:text-[2.75rem] font-semibold tracking-tight"
            style={{ color: danger.accent }}
          >
            <Counter
              target={problem.stat.value}
              suffix={problem.stat.suffix}
              inView={sectionInView}
            />
          </span>
          <span className="text-xs text-muted-foreground/50 leading-tight max-w-[160px]">
            {problem.stat.label}
          </span>
        </div>

        {/* Hover glow — uses card's danger color */}
        <div
          className="absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{
            background: `linear-gradient(135deg, ${danger.accent.replace(")", " / 0.05)")} 0%, transparent 40%)`,
          }}
        />
      </div>
    </motion.div>
  );
}

/* ── Connecting arrows between cards (desktop) ── */
function CardConnectors({ inView }: { inView: boolean }) {
  return (
    <div className="hidden md:block absolute inset-0 pointer-events-none" aria-hidden>
      {[0, 1].map((i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scaleX: 0 }}
          animate={inView ? { opacity: 1, scaleX: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.6 + i * 0.2, ease }}
          className="absolute top-1/2 -translate-y-1/2 h-px origin-left"
          style={{
            left: `${33.33 * (i + 1)}%`,
            width: "24px",
            marginLeft: "-12px",
            background: `linear-gradient(90deg, ${dangerLevels[i].accent.replace(")", " / 0.25)")}, ${dangerLevels[i + 1].accent.replace(")", " / 0.25)")})`,
          }}
        >
          {/* Arrow tip */}
          <div
            className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0"
            style={{
              borderLeft: `4px solid ${dangerLevels[i + 1].accent.replace(")", " / 0.3)")}`,
              borderTop: "3px solid transparent",
              borderBottom: "3px solid transparent",
            }}
          />
        </motion.div>
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════
   PROBLEMS SECTION
   ══════════════════════════════════════════ */
export function ProblemsSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.15 });

  return (
    <section
      id="features"
      ref={sectionRef}
      className="relative py-28 lg:py-36 overflow-hidden"
    >
      {/* Section atmosphere — red/orange ambient wash */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        {/* Top-center danger orb */}
        <div
          className="absolute top-[-15%] left-[50%] -translate-x-1/2 w-[800px] h-[500px] rounded-full"
          style={{
            background: "radial-gradient(ellipse, oklch(0.55 0.2 25 / 0.06) 0%, transparent 55%)",
            filter: "blur(70px)",
          }}
        />
        {/* Bottom-right escalation orb */}
        <div
          className="absolute bottom-[-10%] right-[10%] w-[500px] h-[400px] rounded-full"
          style={{
            background: "radial-gradient(ellipse, oklch(0.5 0.22 20 / 0.04) 0%, transparent 55%)",
            filter: "blur(50px)",
          }}
        />
        {/* Noise grain */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            backgroundRepeat: "repeat",
            backgroundSize: "180px 180px",
          }}
        />
      </div>

      {/* Top separator */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background: "linear-gradient(90deg, transparent, oklch(0.55 0.2 25 / 0.15), oklch(0.25 0.02 260), transparent)",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-16 lg:mb-20">
          <motion.p
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ duration: 0.5 }}
            className="text-sm font-mono mb-3 tracking-wide"
            style={{ color: "oklch(0.6 0.18 35 / 0.8)" }}
          >
            {"// THE PROBLEM"}
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.1, ease }}
            className="text-3xl lg:text-5xl font-heading font-semibold tracking-tight mb-6"
          >
            <span className="text-balance">AI agents are powerful.</span>
            <br />
            <span className="text-muted-foreground text-balance">
              But power without governance is liability.
            </span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2, ease }}
            className="text-lg text-muted-foreground leading-relaxed max-w-lg"
          >
            Without a gateway, agents write directly to production systems. No
            policy. No approval. No receipt. No proof.
          </motion.p>
        </div>

        {/* Problems Grid with connectors */}
        <div className="relative">
          <CardConnectors inView={inView} />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
            {problems.map((problem, index) => (
              <ProblemCard
                key={problem.title}
                problem={problem}
                index={index}
                sectionInView={inView}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
