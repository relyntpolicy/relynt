"use client";

import { useEffect, useRef, useState } from "react";

const steps = [
  {
    number: "01",
    title: "Agent sends request",
    description: "The AI agent calls Relynt with agent identity, action, resource, and payload. One HTTP call replaces direct writes.",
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
  },
  {
    number: "02",
    title: "Policy evaluated",
    description: "Relynt evaluates versioned policy rules: action match, resource patterns, deny fields, thresholds, and approval requirements.",
    code: `// Policy engine evaluates:
{
  "decision": "pending_approval",
  "risk_level": "high",
  "policy_version": "v3",
  "reason": "amount > $10k requires approval",
  "requires_approval": true,
  "receipt_id": "rct_8f3a...e91d"
}`,
  },
  {
    number: "03",
    title: "Approve & execute",
    description: "High-risk actions go to Slack for one-click approval. On allow, the connector executes and a signed receipt is written.",
    code: `// After Slack approval:
{
  "decision": "approved",
  "receipt_id": "rct_8f3a...e91d",
  "signature": "hmac-sha256:9c1f...",
  "tool_response": { "status": "updated" },
  "verified": true
}`,
  },
];

/** Typing animation for code display */
function useCodeTyping(code: string, active: boolean, speed = 12) {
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

    timeout = setTimeout(type, 200);
    return () => clearTimeout(timeout);
  }, [code, active, speed]);

  return { displayedLines, isDone };
}

export function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const { displayedLines, isDone } = useCodeTyping(steps[activeStep].code, true);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Flow line fill height calculation
  const flowFillPercent = ((activeStep + 1) / steps.length) * 100;

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative py-32 overflow-hidden bg-secondary/30"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="mb-20">
          <p className="text-sm font-mono text-primary mb-3">{"// HOW IT WORKS"}</p>
          <h2
            className={`text-3xl lg:text-5xl font-heading font-semibold tracking-tight mb-6 transition-all duration-700 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <span className="text-balance">From request to receipt,</span>
            <br />
            <span className="text-balance">in three steps.</span>
          </h2>
        </div>

        {/* Main content */}
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          {/* Steps list with flow line */}
          <div className="relative space-y-2">
            {/* Vertical flow line */}
            <div className="fx-flow-line hidden lg:block" aria-hidden>
              <div
                className="fx-flow-line-fill"
                style={{ height: `${flowFillPercent}%` }}
              />
            </div>

            {steps.map((step, index) => (
              <button
                key={step.number}
                type="button"
                onClick={() => setActiveStep(index)}
                className={`w-full text-left p-6 rounded-xl border transition-all duration-300 relative ${
                  activeStep === index
                    ? "bg-card border-primary/50 card-shadow"
                    : "bg-transparent border-transparent hover:bg-card/50"
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Step dot */}
                  <div className="hidden lg:flex items-center pt-1">
                    <div
                      className={`fx-step-dot ${activeStep === index ? "is-active" : ""}`}
                    />
                  </div>

                  <span
                    className={`font-mono text-sm transition-colors lg:hidden ${
                      activeStep === index ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    {step.number}
                  </span>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold mb-1">{step.title}</h3>
                    <p
                      className={`text-sm leading-relaxed transition-colors ${
                        activeStep === index ? "text-muted-foreground" : "text-muted-foreground/60"
                      }`}
                    >
                      {step.description}
                    </p>
                  </div>
                </div>

                {activeStep === index && (
                  <div className="mt-4 ml-8 lg:ml-12">
                    <div className="h-0.5 bg-border rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{
                          width: '100%',
                          animation: 'progress 5s linear',
                        }}
                      />
                    </div>
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* Code display with typing animation */}
          <div className="lg:sticky lg:top-32">
            <div className="rounded-xl overflow-hidden bg-card border border-border card-shadow">
              {/* Window chrome */}
              <div className="px-4 py-3 border-b border-border flex items-center gap-3 bg-secondary/30">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-destructive/40" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/40" />
                  <div className="w-3 h-3 rounded-full bg-green-500/40" />
                </div>
                <span className="text-xs font-mono text-muted-foreground">gateway.ts</span>
              </div>

              {/* Code content with typing effect */}
              <div className="p-6 font-mono text-sm min-h-[200px]">
                <code className="block text-muted-foreground whitespace-pre">
                  {displayedLines.map((line, i) => (
                    <span
                      key={`${activeStep}-${i}`}
                      className="block leading-relaxed fx-code-line is-typed"
                      style={{ transitionDelay: `${i * 20}ms` }}
                    >
                      <span className="text-muted-foreground/40 select-none w-6 inline-block">{i + 1}</span>
                      {highlightLine(line)}
                    </span>
                  ))}
                  {/* Blinking cursor at end of typed code */}
                  {!isDone && (
                    <span className="inline-block w-2 h-4 bg-primary/70 animate-pulse ml-6" />
                  )}
                </code>
              </div>

              {/* Output */}
              <div className="border-t border-border p-4 bg-secondary/20 font-mono text-xs">
                <div className="flex items-center gap-2 text-green-500">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  Ready
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </section>
  );
}

function highlightLine(line: string): React.ReactNode {
  const tokens: { text: string; className: string }[] = [];
  let remaining = line;

  while (remaining.length > 0) {
    const commentMatch = remaining.match(/^(\/\/.*$)/);
    if (commentMatch) {
      tokens.push({ text: commentMatch[1], className: "text-muted-foreground/50" });
      remaining = remaining.slice(commentMatch[1].length);
      continue;
    }

    const stringMatch = remaining.match(/^('.*?'|".*?")/);
    if (stringMatch) {
      tokens.push({ text: stringMatch[1], className: "text-green-400" });
      remaining = remaining.slice(stringMatch[1].length);
      continue;
    }

    const keywordMatch = remaining.match(/^(const|await|fetch|method|headers|body|JSON)\b/);
    if (keywordMatch) {
      tokens.push({ text: keywordMatch[1], className: "text-foreground" });
      remaining = remaining.slice(keywordMatch[1].length);
      continue;
    }

    const dotMatch = remaining.match(/^(\.\w+)/);
    if (dotMatch) {
      tokens.push({ text: dotMatch[1], className: "text-primary" });
      remaining = remaining.slice(dotMatch[1].length);
      continue;
    }

    const punctMatch = remaining.match(/^([{}()\[\]:])/);
    if (punctMatch) {
      tokens.push({ text: punctMatch[1], className: "text-muted-foreground/70" });
      remaining = remaining.slice(1);
      continue;
    }

    tokens.push({ text: remaining[0], className: "" });
    remaining = remaining.slice(1);
  }

  return tokens.map((token, i) =>
    token.className ? (
      <span key={i} className={token.className}>{token.text}</span>
    ) : (
      <span key={i}>{token.text}</span>
    )
  );
}
