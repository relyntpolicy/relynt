import type { CSSProperties } from "react";
import { Row } from "@/components/landing/Frame";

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

function highlightLine(line: string): React.ReactNode {
  const tokens: { text: string; cls: string }[] = [];
  let remaining = line;

  const rules: [RegExp, string][] = [
    [/^(\/\/.*$)/, "text-faint"],
    [/^('.*?'|".*?")/, "text-[rgb(207_207_199)]"],
    [/^(const|await|fetch|method|headers|body|JSON|true|false|null)\b/, "text-signal"],
    [/^(\.\w+)/, "text-sheet"],
    [/^(\d+)/, "text-signal"],
    [/^([{}()\[\]:,])/, "text-faint"],
  ];

  while (remaining.length > 0) {
    const hit = rules.map(([re, cls]) => ({ match: remaining.match(re), cls })).find((r) => r.match);
    const text = hit?.match ? hit.match[1] : remaining[0];
    tokens.push({ text, cls: hit?.cls ?? "" });
    remaining = remaining.slice(text.length);
  }

  return tokens.map((token, i) => (
    <span key={i} className={token.cls}>{token.text}</span>
  ));
}

export function HowItWorksSection() {
  return (
    <Row n="07" id="how-it-works">
      <div className="s-pad pb-10 pt-20 lg:pb-12 lg:pt-32">
        <p className="s-chip">How it works</p>
        <h2 className="s-h2 mt-6">
          <span>From request to receipt,</span>
          <br />
          <span>in three steps.</span>
        </h2>
      </div>

      {/* Each card sticks under the nav, so the next step slides over the one before it. */}
      <ol>
        {steps.map((step, index) => {
          const [first, ...rest] = step.title.split(" ");
          return (
            <li
              key={step.number}
              className="grid grid-cols-[minmax(0,1fr)] border-t border-rule bg-paper lg:sticky lg:top-[4.5rem] lg:min-h-[38rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
            >
              <div className="s-ticks flex flex-col bg-sheet p-8 lg:p-10">
                <div aria-hidden className="flex gap-2">
                  {steps.map((s, i) => (
                    <span key={s.number} className="s-segment" data-on={i <= index} />
                  ))}
                </div>
                <h3 className="s-h2 mt-8">
                  {first} <span className="block text-mute">{rest.join(" ")}</span>
                </h3>
                <div className="mt-12 lg:mt-auto">
                  <span className="s-chip">{step.number}</span>
                  <p className="mt-5 max-w-[26rem] leading-normal text-mute">{step.description}</p>
                </div>
              </div>

              <div className="s-hatch flex items-center border-t border-rule p-3 sm:p-6 lg:border-l lg:border-t-0 lg:p-10">
                <div className="s-dark w-full min-w-0 border border-rule">
                  <div className="flex items-center justify-between border-b border-rule">
                    <span className="flex items-center gap-2.5 border-r border-rule px-4 py-3 font-mono text-sm">
                      <span className="h-[5px] w-[5px] bg-signal" />
                      {step.filename}
                    </span>
                    <span aria-hidden className="s-mono px-4 text-faint">
                      {step.number} / {String(steps.length).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="overflow-x-auto p-4 font-mono text-[0.8125rem] lg:p-5">
                    <code
                      data-reveal="lines"
                      style={{ "--n": step.code.split("\n").length } as CSSProperties}
                      className="block whitespace-pre"
                    >
                      {step.code.split("\n").map((line, i) => (
                        <span key={i} className="block leading-[1.85]">
                          <span className="mr-5 inline-block w-4 select-none text-right text-faint">{i + 1}</span>
                          {highlightLine(line)}
                        </span>
                      ))}
                    </code>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </Row>
  );
}
