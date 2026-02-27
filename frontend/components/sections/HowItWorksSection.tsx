"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";

/* ── Step data ── */
const steps = [
  {
    number: "01",
    title: "Agent sends request",
    description:
      "The AI agent calls Relynt with agent identity, action, resource, and payload. One HTTP call replaces direct writes.",
    code: `const response = await fetch(
  'https://api.relynt.dev/v1/agent-tool-call',
  {
    method: 'POST',
    headers: { 'Authorization': 'Bearer <agent_secret>' },
    body: JSON.stringify({
      agent_id: 'sales-copilot',
      action: 'update_deal',
      resource: 'crm:deal:123',
      payload: { stage: 'closed_won', amount: 50000 }
    })
  }
)`,
    filename: "agent.ts",
    status: "sending",
  },
  {
    number: "02",
    title: "Policy evaluated",
    description:
      "Relynt evaluates versioned policy rules: action match, resource patterns, deny fields, thresholds, and approval requirements.",
    code: `// Policy engine evaluates:
{
  "decision": "pending_approval",
  "risk_level": "high",
  "policy_version": "v3",
  "reason": "amount > $10k requires approval",
  "requires_approval": true,
  "receipt_id": "rct_8f3a...e91d"
}`,
    filename: "policy-engine.ts",
    status: "evaluating",
  },
  {
    number: "03",
    title: "Approve & execute",
    description:
      "High-risk actions go to Slack for one-click approval. On allow, the connector executes and a signed receipt is written.",
    code: `// After Slack approval:
{
  "decision": "approved",
  "receipt_id": "rct_8f3a...e91d",
  "signature": "hmac-sha256:9c1f...",
  "tool_response": { "status": "updated" },
  "verified": true
}`,
    filename: "receipt.json",
    status: "complete",
  },
];

/* ── Typing hook ── */
function useCodeTyping(code: string, active: boolean, speed = 10) {
  const [displayedLines, setDisplayedLines] = useState<string[]>([]);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    if (!active) {
      setDisplayedLines([]);
      setIsDone(false);
      return;
    }

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) {
      setDisplayedLines(code.split("\n"));
      setIsDone(true);
      return;
    }

    const lines = code.split("\n");
    let lineIdx = 0;
    let charIdx = 0;
    const current: string[] = [];
    let timeout: ReturnType<typeof setTimeout>;

    const type = () => {
      if (lineIdx >= lines.length) {
        setIsDone(true);
        return;
      }

      const line = lines[lineIdx];
      if (charIdx <= line.length) {
        current[lineIdx] = line.slice(0, charIdx);
        setDisplayedLines([...current]);
        charIdx++;
        timeout = setTimeout(type, speed);
      } else {
        lineIdx++;
        charIdx = 0;
        timeout = setTimeout(type, speed * 2);
      }
    };

    timeout = setTimeout(type, 150);
    return () => clearTimeout(timeout);
  }, [code, active, speed]);

  return { displayedLines, isDone };
}

/* ── Syntax highlighter ── */
function highlightLine(line: string): React.ReactNode {
  const tokens: { text: string; cls: string }[] = [];
  let remaining = line;

  while (remaining.length > 0) {
    const commentMatch = remaining.match(/^(\/\/.*$)/);
    if (commentMatch) {
      tokens.push({ text: commentMatch[1], cls: "text-white/25" });
      remaining = remaining.slice(commentMatch[1].length);
      continue;
    }

    const stringMatch = remaining.match(/^('.*?'|".*?")/);
    if (stringMatch) {
      tokens.push({ text: stringMatch[1], cls: "text-emerald-400/70" });
      remaining = remaining.slice(stringMatch[1].length);
      continue;
    }

    const keywordMatch = remaining.match(
      /^(const|await|fetch|method|headers|body|JSON|true|false|null)\b/
    );
    if (keywordMatch) {
      tokens.push({ text: keywordMatch[1], cls: "text-foreground/80" });
      remaining = remaining.slice(keywordMatch[1].length);
      continue;
    }

    const dotMatch = remaining.match(/^(\.\w+)/);
    if (dotMatch) {
      tokens.push({ text: dotMatch[1], cls: "text-primary/70" });
      remaining = remaining.slice(dotMatch[1].length);
      continue;
    }

    const numMatch = remaining.match(/^(\d+)/);
    if (numMatch) {
      tokens.push({ text: numMatch[1], cls: "text-orange-400/70" });
      remaining = remaining.slice(numMatch[1].length);
      continue;
    }

    const punctMatch = remaining.match(/^([{}()\[\]:,])/);
    if (punctMatch) {
      tokens.push({ text: punctMatch[1], cls: "text-white/20" });
      remaining = remaining.slice(1);
      continue;
    }

    tokens.push({ text: remaining[0], cls: "" });
    remaining = remaining.slice(1);
  }

  return tokens.map((token, i) => (
    <span key={i} className={token.cls}>
      {token.text}
    </span>
  ));
}

/* ══════════════════════════════════════════
   HOW IT WORKS SECTION
   ══════════════════════════════════════════ */
export function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);
  const sectionRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.1 });
  const { displayedLines, isDone } = useCodeTyping(
    steps[activeStep].code,
    true
  );

  /* Auto-advance */
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative py-28 lg:py-36 overflow-hidden"
    >
      {/* Background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, oklch(0.08 0.015 260) 0%, oklch(0.1 0.02 260 / 0.5) 50%, oklch(0.08 0.015 260) 100%)",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="mb-16 lg:mb-20">
          <motion.p
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ duration: 0.5 }}
            className="text-sm font-mono text-primary/70 mb-3 tracking-wide"
          >
            {"// HOW IT WORKS"}
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{
              duration: 0.7,
              delay: 0.1,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="text-3xl lg:text-5xl font-heading font-semibold tracking-tight mb-6"
          >
            <span className="text-balance">From request to receipt,</span>
            <br />
            <span className="text-balance">in three steps.</span>
          </motion.h2>
        </div>

        {/* Main content */}
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          {/* Steps list with flow line */}
          <div className="relative space-y-2">
            {/* Vertical flow line */}
            <div
              className="hidden lg:block absolute left-[19px] top-8 bottom-8 w-px"
              style={{
                background: "oklch(0.2 0.015 260)",
              }}
            >
              <motion.div
                className="w-full rounded-full"
                style={{
                  background:
                    "linear-gradient(180deg, oklch(0.7 0.18 170), oklch(0.6 0.12 200))",
                }}
                animate={{
                  height: `${((activeStep + 1) / steps.length) * 100}%`,
                }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>

            {steps.map((step, index) => (
              <button
                key={step.number}
                type="button"
                onClick={() => setActiveStep(index)}
                className="w-full text-left relative transition-all duration-300"
              >
                <div
                  className="flex items-start gap-4 p-5 lg:p-6 rounded-xl transition-all duration-300"
                  style={{
                    background:
                      activeStep === index
                        ? "linear-gradient(135deg, oklch(0.14 0.025 260 / 0.95) 0%, oklch(0.12 0.02 260 / 0.9) 100%)"
                        : "transparent",
                    border:
                      activeStep === index
                        ? "1px solid oklch(0.7 0.18 170 / 0.12)"
                        : "1px solid transparent",
                    boxShadow:
                      activeStep === index
                        ? "0 4px 24px -4px oklch(0 0 0 / 0.3), 0 0 0 1px oklch(0.7 0.18 170 / 0.04)"
                        : "none",
                  }}
                >
                  {/* Step indicator */}
                  <div className="hidden lg:flex items-center pt-1">
                    <div
                      className="w-[10px] h-[10px] rounded-full transition-all duration-500 relative z-10"
                      style={{
                        background:
                          index <= activeStep
                            ? "oklch(0.7 0.18 170)"
                            : "oklch(0.2 0.015 260)",
                        boxShadow:
                          activeStep === index
                            ? "0 0 12px oklch(0.7 0.18 170 / 0.4)"
                            : "none",
                      }}
                    />
                  </div>

                  {/* Step number — mobile */}
                  <span
                    className={`font-mono text-sm transition-colors lg:hidden ${
                      activeStep === index
                        ? "text-primary"
                        : "text-muted-foreground/40"
                    }`}
                  >
                    {step.number}
                  </span>

                  <div className="flex-1">
                    <h3
                      className={`text-lg font-semibold mb-1.5 transition-colors duration-300 ${
                        activeStep === index
                          ? "text-foreground"
                          : "text-foreground/50"
                      }`}
                    >
                      {step.title}
                    </h3>
                    <p
                      className={`text-sm leading-relaxed transition-colors duration-300 ${
                        activeStep === index
                          ? "text-muted-foreground"
                          : "text-muted-foreground/40"
                      }`}
                    >
                      {step.description}
                    </p>

                    {/* Progress bar for active step */}
                    {activeStep === index && (
                      <div className="mt-4 h-px bg-white/[0.04] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            background:
                              "linear-gradient(90deg, oklch(0.7 0.18 170), oklch(0.6 0.12 200))",
                            animation: "stepProgress 6s linear",
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Code display — terminal style */}
          <div className="lg:sticky lg:top-32">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{
                duration: 0.6,
                delay: 0.4,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="rounded-2xl overflow-hidden"
              style={{
                background:
                  "linear-gradient(180deg, oklch(0.1 0.02 260) 0%, oklch(0.08 0.015 260) 100%)",
                border: "1px solid oklch(0.2 0.015 260 / 0.6)",
                boxShadow: `
                  0 8px 40px -12px oklch(0 0 0 / 0.6),
                  0 0 0 1px oklch(0.7 0.18 170 / 0.03),
                  inset 0 1px 0 0 oklch(1 0 0 / 0.02)
                `,
              }}
            >
              {/* Window chrome */}
              <div
                className="px-4 py-3 flex items-center gap-3"
                style={{
                  borderBottom: "1px solid oklch(0.18 0.015 260 / 0.6)",
                  background: "oklch(0.09 0.015 260 / 0.8)",
                }}
              >
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400/30 border border-red-400/20" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400/30 border border-yellow-400/20" />
                  <div className="w-3 h-3 rounded-full bg-green-400/30 border border-green-400/20" />
                </div>
                <div className="flex-1 flex items-center justify-center">
                  <span className="text-[11px] font-mono text-white/20">
                    {steps[activeStep].filename}
                  </span>
                </div>
                {/* Tab indicators */}
                <div className="flex items-center gap-1">
                  {steps.map((_, i) => (
                    <div
                      key={i}
                      className="w-1.5 h-1.5 rounded-full transition-all duration-300"
                      style={{
                        background:
                          i === activeStep
                            ? "oklch(0.7 0.18 170)"
                            : "oklch(0.25 0.02 260)",
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Code content */}
              <div className="p-5 lg:p-6 font-mono text-[13px] min-h-[280px]">
                <AnimatePresence mode="wait">
                  <motion.code
                    key={activeStep}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="block whitespace-pre"
                  >
                    {displayedLines.map((line, i) => (
                      <span
                        key={`${activeStep}-${i}`}
                        className="block leading-[1.8]"
                      >
                        <span className="inline-block w-7 text-right mr-4 text-white/10 select-none text-[11px]">
                          {i + 1}
                        </span>
                        {highlightLine(line)}
                      </span>
                    ))}
                    {/* Cursor */}
                    {!isDone && (
                      <span
                        className="inline-block w-[7px] h-[14px] ml-[44px] rounded-sm animate-pulse"
                        style={{
                          background: "oklch(0.7 0.18 170 / 0.6)",
                        }}
                      />
                    )}
                  </motion.code>
                </AnimatePresence>
              </div>

              {/* Status bar */}
              <div
                className="px-5 py-3 flex items-center justify-between"
                style={{
                  borderTop: "1px solid oklch(0.18 0.015 260 / 0.6)",
                  background: "oklch(0.07 0.012 260 / 0.8)",
                }}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full animate-pulse"
                    style={{
                      background:
                        steps[activeStep].status === "complete"
                          ? "oklch(0.6 0.2 145)"
                          : steps[activeStep].status === "evaluating"
                            ? "oklch(0.7 0.18 80)"
                            : "oklch(0.7 0.18 170)",
                    }}
                  />
                  <span className="text-[11px] font-mono text-white/25 capitalize">
                    {steps[activeStep].status}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-white/15">
                  step {activeStep + 1}/{steps.length}
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes stepProgress {
          from {
            width: 0%;
          }
          to {
            width: 100%;
          }
        }
      `}</style>
    </section>
  );
}
