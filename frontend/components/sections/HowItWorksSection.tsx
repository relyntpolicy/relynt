"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";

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
  },
];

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

function highlightLine(line: string): React.ReactNode {
  const tokens: { text: string; cls: string }[] = [];
  let remaining = line;

  while (remaining.length > 0) {
    const commentMatch = remaining.match(/^(\/\/.*$)/);
    if (commentMatch) { tokens.push({ text: commentMatch[1], cls: "text-white/25" }); remaining = remaining.slice(commentMatch[1].length); continue; }

    const stringMatch = remaining.match(/^('.*?'|".*?")/);
    if (stringMatch) { tokens.push({ text: stringMatch[1], cls: "text-accent/70" }); remaining = remaining.slice(stringMatch[1].length); continue; }

    const keywordMatch = remaining.match(/^(const|await|fetch|method|headers|body|JSON|true|false|null)\b/);
    if (keywordMatch) { tokens.push({ text: keywordMatch[1], cls: "text-foreground/80" }); remaining = remaining.slice(keywordMatch[1].length); continue; }

    const dotMatch = remaining.match(/^(\.\w+)/);
    if (dotMatch) { tokens.push({ text: dotMatch[1], cls: "text-accent/70" }); remaining = remaining.slice(dotMatch[1].length); continue; }

    const numMatch = remaining.match(/^(\d+)/);
    if (numMatch) { tokens.push({ text: numMatch[1], cls: "text-orange-400/70" }); remaining = remaining.slice(numMatch[1].length); continue; }

    const punctMatch = remaining.match(/^([{}()\[\]:,])/);
    if (punctMatch) { tokens.push({ text: punctMatch[1], cls: "text-white/20" }); remaining = remaining.slice(1); continue; }

    tokens.push({ text: remaining[0], cls: "" });
    remaining = remaining.slice(1);
  }

  return tokens.map((token, i) => (
    <span key={i} className={token.cls}>{token.text}</span>
  ));
}

export function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);
  const sectionRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.1 });
  const { displayedLines, isDone } = useCodeTyping(steps[activeStep].code, true);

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
      className="relative py-24 lg:py-32 overflow-hidden"
    >
      {/* Ambient background gradient */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div
          className="fx-ambient-float-slow absolute w-[500px] h-[500px] rounded-full"
          style={{
            top: "15%",
            right: "-8%",
            background: "radial-gradient(circle, oklch(0.65 0.12 55 / 0.04) 0%, transparent 70%)",
            filter: "blur(50px)",
          }}
        />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="mb-16 lg:mb-20">
          <motion.p
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ duration: 0.5 }}
            className="text-xs font-mono uppercase tracking-widest text-accent/60 mb-4"
          >
            How it works
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="text-3xl lg:text-4xl font-semibold tracking-tight mb-6"
          >
            <span className="text-balance">From request to receipt,</span>
            <br />
            <span className="text-balance">in three steps.</span>
          </motion.h2>
        </div>

        {/* Main content */}
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          {/* Steps list */}
          <div className="relative space-y-2">
            {/* Vertical flow line */}
            <div
              className="hidden lg:block absolute left-[19px] top-8 bottom-8 w-px"
              style={{ background: "oklch(0.2 0.01 50)" }}
            >
              <motion.div
                className="w-full rounded-full"
                style={{
                  background: "linear-gradient(180deg, oklch(0.65 0.12 55), oklch(0.55 0.10 55))",
                  boxShadow: "0 0 8px oklch(0.65 0.12 55 / 0.4)",
                }}
                animate={{ height: `${((activeStep + 1) / steps.length) * 100}%` }}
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
                  className={`flex items-start gap-4 p-5 lg:p-6 rounded-xl transition-all duration-300 ${
                    activeStep === index ? "glass-card" : "hover:bg-white/[0.02]"
                  }`}
                >
                  {/* Step indicator */}
                  <div className="hidden lg:flex items-center pt-1">
                    <div
                      className="w-[10px] h-[10px] rounded-full transition-all duration-500 relative z-10"
                      style={{
                        background: index <= activeStep ? "oklch(0.65 0.12 55)" : "oklch(0.2 0.01 50)",
                        boxShadow: activeStep === index ? "0 0 12px oklch(0.65 0.12 55 / 0.4)" : "none",
                      }}
                    />
                  </div>

                  {/* Step number — mobile */}
                  <span className={`font-mono text-sm transition-colors lg:hidden ${activeStep === index ? "text-accent" : "text-muted-foreground/40"}`}>
                    {step.number}
                  </span>

                  <div className="flex-1">
                    <h3 className={`text-lg font-semibold mb-1.5 transition-colors duration-300 ${activeStep === index ? "text-foreground" : "text-foreground/50"}`}>
                      {step.title}
                    </h3>
                    <p className={`text-sm leading-relaxed transition-colors duration-300 ${activeStep === index ? "text-muted-foreground" : "text-muted-foreground/40"}`}>
                      {step.description}
                    </p>

                    {/* Progress bar */}
                    {activeStep === index && (
                      <div className="mt-4 h-px bg-white/[0.04] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            background: "linear-gradient(90deg, oklch(0.65 0.12 55), oklch(0.55 0.10 55))",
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

          {/* Code display */}
          <div className="lg:sticky lg:top-32">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="glass-card-elevated rounded-2xl overflow-hidden"
            >
              {/* Header — simple, no mac dots */}
              <div
                className="px-5 py-3 flex items-center justify-between"
                style={{ borderBottom: "1px solid oklch(0.2 0.01 50 / 0.6)" }}
              >
                <span className="text-[11px] font-mono text-white/20">
                  {steps[activeStep].filename}
                </span>
                <div className="flex items-center gap-1">
                  {steps.map((_, i) => (
                    <div
                      key={i}
                      className="w-1.5 h-1.5 rounded-full transition-all duration-300"
                      style={{ background: i === activeStep ? "oklch(0.65 0.12 55)" : "oklch(0.25 0.01 50)" }}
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
                      <span key={`${activeStep}-${i}`} className="block leading-[1.8]">
                        <span className="inline-block w-7 text-right mr-4 text-white/10 select-none text-[11px]">{i + 1}</span>
                        {highlightLine(line)}
                      </span>
                    ))}
                    {!isDone && (
                      <span
                        className="inline-block w-[7px] h-[14px] ml-[44px] rounded-sm animate-pulse"
                        style={{ background: "oklch(0.65 0.12 55 / 0.6)" }}
                      />
                    )}
                  </motion.code>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes stepProgress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </section>
  );
}
