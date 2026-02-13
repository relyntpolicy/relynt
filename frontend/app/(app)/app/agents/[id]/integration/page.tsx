"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import {
  Copy,
  Check,
  RotateCcw,
  AlertTriangle,
  Loader2,
  Play,
  CheckCircle2,
  Clock,
  XCircle,
  ExternalLink,
  Eye,
  EyeOff,
  Terminal,
  Globe,
  Key,
  X,
  ArrowRight,
  Shield,
  FileText,
  RefreshCw,
  Fingerprint,
} from "lucide-react";
import { useAgent } from "../agent-context";
import { useAppAuth } from "../../../auth-context";

import { API_URL } from "@/lib/api-url";

// ---------------------------------------------------------------------------
// Copy button component
// ---------------------------------------------------------------------------
function CopyButton({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium",
        "text-neutral-500 hover:text-neutral-900 dark:hover:text-white",
        "hover:bg-neutral-100 dark:hover:bg-neutral-800",
        "transition-colors",
        className
      )}
      title="Copy to clipboard"
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-orange-500" />
          Copied
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" />
          Copy
        </>
      )}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Code block with copy
// ---------------------------------------------------------------------------
function CodeBlock({
  code,
  language,
}: {
  code: string;
  language?: string;
}) {
  // Simple syntax highlighting for display
  const highlightCode = (src: string) => {
    return src.split("\n").map((line, i) => {
      // Comment lines
      if (/^\s*(\/\/|#)/.test(line)) {
        return (
          <span key={i}>
            <span className="text-neutral-500 italic">{line}</span>
            {"\n"}
          </span>
        );
      }
      // Highlight strings, keywords, and values
      const parts = line.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/g);
      return (
        <span key={i}>
          {parts.map((part, j) =>
            /^["'`]/.test(part) ? (
              <span key={j} className="text-orange-400">{part}</span>
            ) : (
              <span key={j}>
                {part
                  .replace(
                    /\b(const|let|var|import|from|export|async|await|function|return|if|new|process)\b/g,
                    "%%KW%%$1%%/KW%%"
                  )
                  .replace(
                    /\b(def|os|uuid|time|requests|print|int|str|raise_for_status)\b/g,
                    "%%KW%%$1%%/KW%%"
                  )
                  .split(/%%KW%%(.*?)%%\/KW%%/g)
                  .map((seg, k) =>
                    k % 2 === 1 ? (
                      <span key={k} className="text-blue-400">{seg}</span>
                    ) : (
                      <span key={k}>{seg}</span>
                    )
                  )}
              </span>
            )
          )}
          {"\n"}
        </span>
      );
    });
  };

  return (
    <div className="relative group rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-700/60 shadow-sm">
      <div className="flex items-center justify-between px-4 py-2.5 bg-neutral-100 dark:bg-neutral-800/90 border-b border-neutral-200 dark:border-neutral-700/60">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-300 dark:bg-neutral-600" />
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-300 dark:bg-neutral-600" />
            <span className="h-2.5 w-2.5 rounded-full bg-neutral-300 dark:bg-neutral-600" />
          </div>
          <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider ml-2">
            {language || "text"}
          </span>
        </div>
        <CopyButton text={code} />
      </div>
      <pre className="p-5 overflow-x-auto bg-[#0d1117] text-sm leading-relaxed">
        <code className="text-neutral-200 font-mono text-[13px]">
          {highlightCode(code)}
        </code>
      </pre>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Env var row
// ---------------------------------------------------------------------------
function EnvVarRow({
  name,
  value,
  isSecret,
}: {
  name: string;
  value: string;
  isSecret?: boolean;
}) {
  const [visible, setVisible] = React.useState(false);
  const displayValue = isSecret && !visible ? "********" : value;

  return (
    <div className="flex items-center gap-3 py-2.5 group">
      <code className="text-sm font-mono font-medium text-neutral-900 dark:text-white min-w-[200px] shrink-0">
        {name}
      </code>
      <span className="text-neutral-300 dark:text-neutral-700">=</span>
      <code className="text-sm font-mono text-neutral-500 dark:text-neutral-400 flex-1 min-w-0 truncate">
        {displayValue}
      </code>
      <div className="flex items-center gap-1 shrink-0">
        {isSecret && (
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            className="p-1 rounded text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors"
            title={visible ? "Hide" : "Show"}
          >
            {visible ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
          </button>
        )}
        <CopyButton text={value} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Credential modal
// ---------------------------------------------------------------------------
function CredentialModal({
  secret,
  agentName,
  onClose,
}: {
  secret: string;
  agentName: string;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div
        className={cn(
          "relative w-full max-w-lg rounded-2xl p-6",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
          "shadow-xl"
        )}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-start gap-3 mb-4">
          <div className="p-2 rounded-lg bg-amber-500/10">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">
              New Credential for {agentName}
            </h3>
            <p className="text-sm text-neutral-500 mt-1">
              Copy this secret now. It will not be shown again.
            </p>
          </div>
        </div>

        <div className="mt-4 p-4 rounded-lg bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
              Agent Secret
            </span>
            <CopyButton text={secret} />
          </div>
          <code className="block text-sm font-mono text-neutral-900 dark:text-white break-all select-all">
            {secret}
          </code>
        </div>

        <div className="mt-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
          <p className="text-xs text-amber-700 dark:text-amber-300">
            This is the only time this secret will be displayed.
            Store it in a secure secrets manager or environment variable.
            Never commit it to version control.
          </p>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className={cn(
              "px-4 py-2.5 rounded-lg text-sm font-medium",
              "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900",
              "hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors"
            )}
          >
            I&apos;ve saved the secret
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Decision badge
// ---------------------------------------------------------------------------
const decisionConfig = {
  allow: {
    label: "Allowed",
    icon: CheckCircle2,
    className: "text-orange-600 dark:text-orange-400 bg-orange-500/10",
  },
  pending_approval: {
    label: "Pending Approval",
    icon: Clock,
    className: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
  },
  deny: {
    label: "Denied",
    icon: XCircle,
    className: "text-red-600 dark:text-red-400 bg-red-500/10",
  },
} as const;

// ---------------------------------------------------------------------------
// Stage indicator for live status pipeline
// ---------------------------------------------------------------------------
function StageIndicator({
  label,
  icon,
  state,
}: {
  label: string;
  icon: React.ReactNode;
  state: "pending" | "active" | "done" | "error";
}) {
  return (
    <div className="flex items-center gap-1.5">
      <div
        className={cn(
          "flex items-center justify-center h-6 w-6 rounded-full transition-all duration-300",
          state === "active" &&
            "bg-blue-500/15 text-blue-600 dark:text-blue-400 ring-2 ring-blue-500/30",
          state === "done" &&
            "bg-orange-500/15 text-orange-600 dark:text-orange-400",
          state === "error" &&
            "bg-red-500/15 text-red-600 dark:text-red-400",
          state === "pending" &&
            "bg-neutral-100 dark:bg-neutral-800 text-neutral-400"
        )}
      >
        {state === "active" ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : state === "done" ? (
          <Check className="h-3 w-3" />
        ) : state === "error" ? (
          <XCircle className="h-3 w-3" />
        ) : (
          icon
        )}
      </div>
      <span
        className={cn(
          "text-xs font-medium transition-colors",
          state === "active" && "text-blue-600 dark:text-blue-400",
          state === "done" && "text-orange-600 dark:text-orange-400",
          state === "error" && "text-red-600 dark:text-red-400",
          state === "pending" && "text-neutral-400"
        )}
      >
        {label}
      </span>
    </div>
  );
}

function StageDivider({ active }: { active: boolean }) {
  return (
    <div
      className={cn(
        "h-px w-8 mx-2 transition-colors duration-300",
        active
          ? "bg-orange-400 dark:bg-orange-500"
          : "bg-neutral-200 dark:bg-neutral-700"
      )}
    />
  );
}

// ---------------------------------------------------------------------------
// Detail item for result grid
// ---------------------------------------------------------------------------
function DetailItem({
  label,
  mono,
  children,
}: {
  label: string;
  mono?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <span className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400">
        {label}
      </span>
      <div
        className={cn(
          "text-sm text-neutral-700 dark:text-neutral-300",
          mono && "font-mono"
        )}
      >
        {children}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
export default function IntegrationPage() {
  const { agent, refetch } = useAgent();
  const { getDashboardHeaders, organizationId, onUnauthorized } = useAppAuth();

  // Credential rotation state
  const [rotating, setRotating] = React.useState(false);
  const [rotatedSecret, setRotatedSecret] = React.useState<string | null>(null);
  const [rotateError, setRotateError] = React.useState<string | null>(null);
  const [hasRotatedRecently, setHasRotatedRecently] = React.useState(false);

  // Test request state
  type TestStage = "idle" | "sending" | "evaluating" | "receipt" | "done" | "error";
  const [testStage, setTestStage] = React.useState<TestStage>("idle");
  const [testResult, setTestResult] = React.useState<{
    decision: string;
    receipt_id: string;
    risk_level: string;
    reason?: string;
    approval_id?: string;
    policy_version: string;
    idempotency_key: string | null;
    timestamp: string;
  } | null>(null);
  const [testError, setTestError] = React.useState<string | null>(null);
  const [currentIdempotencyKey, setCurrentIdempotencyKey] = React.useState<string>("");
  const [testHistory, setTestHistory] = React.useState<
    Array<{
      decision: string;
      receipt_id: string;
      risk_level: string;
      timestamp: string;
      idempotency_key: string;
    }>
  >([]);

  // Snippet tab state
  const [activeSnippet, setActiveSnippet] = React.useState<
    "node" | "python" | "curl"
  >("node");

  if (!agent) return null;

  const apiBaseUrl = API_URL;
  const hasActiveCredential = agent.agent_credentials.some(
    (c) => c.is_active && !c.revoked_at
  );

  // Rotate credential handler
  const handleRotate = async () => {
    setRotating(true);
    setRotateError(null);

    try {
      const headers = { ...getDashboardHeaders(), "Content-Type": "application/json" };
      const response = await fetch(
        `${API_URL}/v1/dashboard/agents/${agent.id}/credentials/rotate`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({ credential_name: "default" }),
        }
      );

      if (response.status === 401) {
        onUnauthorized();
        return;
      }
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || `Failed to rotate: ${response.status}`);
      }

      const data = await response.json();
      setRotatedSecret(data.secret);
      setHasRotatedRecently(true);
      refetch(); // Refresh agent data to show new credential
    } catch (err) {
      setRotateError(
        err instanceof Error ? err.message : "Failed to rotate credential"
      );
    } finally {
      setRotating(false);
    }
  };

  // Generate a fresh idempotency key (crypto.randomUUID)
  const generateIdempotencyKey = () => {
    const key = crypto.randomUUID();
    setCurrentIdempotencyKey(key);
    return key;
  };

  // Test request handler with live stages
  const handleTestRequest = async () => {
    const idempotencyKey = generateIdempotencyKey();
    setTestResult(null);
    setTestError(null);

    // Stage 1: Sending
    setTestStage("sending");
    await new Promise((r) => setTimeout(r, 300));

    try {
      // Stage 2: Evaluating
      setTestStage("evaluating");

      const headers = { ...getDashboardHeaders(), "Content-Type": "application/json" };
      const response = await fetch(
        `${API_URL}/v1/dashboard/agents/${agent.id}/test-request`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({ idempotency_key: idempotencyKey }),
        }
      );

      if (response.status === 401) {
        onUnauthorized();
        return;
      }
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || `Test failed: ${response.status}`);
      }

      // Stage 3: Creating receipt
      setTestStage("receipt");
      await new Promise((r) => setTimeout(r, 200));

      const data = await response.json();
      setTestResult(data);
      setTestHistory((prev) => [
        {
          decision: data.decision,
          receipt_id: data.receipt_id,
          risk_level: data.risk_level,
          timestamp: data.timestamp,
          idempotency_key: idempotencyKey,
        },
        ...prev.slice(0, 4), // keep last 5
      ]);

      // Stage 4: Done
      setTestStage("done");
    } catch (err) {
      setTestError(
        err instanceof Error ? err.message : "Test request failed"
      );
      setTestStage("error");
    }
  };

  // Snippet code — raw HTTP (no SDK required for v0)
  const nodeSnippet = `// No SDK required — works with any Node.js 18+ / TypeScript runtime
import { randomUUID } from "crypto";

const RELYNT_API = process.env.RELYNT_API_BASE_URL!;
const AGENT_ID   = "${agent.id}";
const SECRET     = process.env.RELYNT_AGENT_SECRET!;

async function callRelynt() {
  const res = await fetch(\`\${RELYNT_API}/v1/agent-tool-call\`, {
    method: "POST",
    headers: {
      "Authorization": \`Bearer \${AGENT_ID}:\${SECRET}\`,
      "Content-Type": "application/json",
      "Idempotency-Key": randomUUID(),        // safe retries
    },
    body: JSON.stringify({
      instance_id: \`run-\${Date.now()}\`,       // unique per execution
      action: "update_deal",
      resource: "crm:deal:123",
      payload: { amount: 52000, previous_amount: 50000 },
    }),
  });

  const data = await res.json();
  console.log("Decision:", data.decision);   // "allow" | "deny" | "pending_approval"
  console.log("Receipt:", data.receipt_id);

  if (data.decision === "pending_approval") {
    console.log("Approval pending — check Slack or poll approval_id:", data.approval_id);
  }

  return data;
}

callRelynt();`;

  const pythonSnippet = `# No SDK required — uses the requests library
import os, uuid, time, requests

RELYNT_API = os.environ["RELYNT_API_BASE_URL"]
AGENT_ID   = "${agent.id}"
SECRET     = os.environ["RELYNT_AGENT_SECRET"]

def call_relynt():
    res = requests.post(
        f"{RELYNT_API}/v1/agent-tool-call",
        headers={
            "Authorization": f"Bearer {AGENT_ID}:{SECRET}",
            "Content-Type": "application/json",
            "Idempotency-Key": str(uuid.uuid4()),       # safe retries
        },
        json={
            "instance_id": f"run-{int(time.time())}",   # unique per execution
            "action": "update_deal",
            "resource": "crm:deal:123",
            "payload": {"amount": 52000, "previous_amount": 50000},
        },
    )
    res.raise_for_status()
    data = res.json()

    print("Decision:", data["decision"])   # "allow" | "deny" | "pending_approval"
    print("Receipt:", data["receipt_id"])

    if data["decision"] == "pending_approval":
        print("Approval pending — check Slack or poll approval_id:", data.get("approval_id"))

    return data

call_relynt()`;

  const curlSnippet = `curl -X POST ${apiBaseUrl}/v1/agent-tool-call \\
  -H "Authorization: Bearer ${agent.id}:\${RELYNT_AGENT_SECRET}" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: $(uuidgen)" \\
  -d '{
    "instance_id": "my-instance-1",
    "action": "update_deal",
    "resource": "crm:deal:123",
    "payload": {
      "amount": 52000,
      "previous_amount": 50000
    }
  }'`;

  const snippets = { node: nodeSnippet, python: pythonSnippet, curl: curlSnippet };
  const snippetLabels = {
    node: "Node / TypeScript",
    python: "Python",
    curl: "cURL",
  } as const;

  return (
    <div className="space-y-8 pt-2">
      {/* Docs link */}
      <div className="flex items-center justify-end">
        <a
          href="https://docs.relyntpolicy.com/docs/quickstart"
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "inline-flex items-center gap-1.5 text-xs font-medium",
            "text-neutral-500 hover:text-neutral-900 dark:hover:text-white",
            "transition-colors"
          )}
        >
          <FileText className="h-3.5 w-3.5" />
          Full integration guide
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      {/* Agent info bar */}
      <div
        className={cn(
          "rounded-xl p-5",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-neutral-400" />
              <span className="text-sm text-neutral-500">API Base URL</span>
            </div>
            <div className="flex items-center gap-2">
              <code className="text-sm font-mono text-neutral-900 dark:text-white bg-neutral-100 dark:bg-neutral-800 px-3 py-1.5 rounded-lg">
                {apiBaseUrl}
              </code>
              <CopyButton text={apiBaseUrl} />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-neutral-500">Agent ID:</span>
            <code className="text-sm font-mono text-neutral-700 dark:text-neutral-300">
              {agent.id.slice(0, 8)}...
            </code>
            <CopyButton text={agent.id} />
          </div>
        </div>
      </div>

      {/* Rotate credential */}
      <div
        className={cn(
          "rounded-xl p-6",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Key className="h-4 w-4 text-neutral-400" />
              <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                Agent Credentials
              </h2>
            </div>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Rotate the agent secret. The new secret is shown exactly once.
              Previous credentials are automatically revoked.
            </p>
            <div className="mt-2 flex items-center gap-1.5">
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  hasActiveCredential ? "bg-orange-500" : "bg-amber-500"
                )}
              />
              <span
                className={cn(
                  "text-xs font-medium",
                  hasActiveCredential
                    ? "text-orange-600 dark:text-orange-400"
                    : "text-amber-600 dark:text-amber-400"
                )}
              >
                {hasActiveCredential ? "Active credential" : "No active credential"}
              </span>
            </div>
            {hasRotatedRecently && (
              <p className="mt-1 text-xs text-orange-600 dark:text-orange-400 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Credential rotated this session
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleRotate}
            disabled={rotating}
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg shrink-0",
              "text-sm font-medium",
              "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900",
              "hover:bg-neutral-800 dark:hover:bg-neutral-100",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "transition-colors"
            )}
          >
            {rotating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Rotating...
              </>
            ) : (
              <>
                <RotateCcw className="h-4 w-4" />
                Rotate Credential
              </>
            )}
          </button>
        </div>

        {rotateError && (
          <div className="mt-4 px-4 py-3 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 text-sm">
            {rotateError}
          </div>
        )}
      </div>

      {/* Secret modal */}
      {rotatedSecret && (
        <CredentialModal
          secret={rotatedSecret}
          agentName={agent.name}
          onClose={() => setRotatedSecret(null)}
        />
      )}

      {/* Environment variables */}
      <div
        className={cn(
          "rounded-xl p-6",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <div className="flex items-center gap-2 mb-1">
          <Terminal className="h-4 w-4 text-neutral-400" />
          <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
            Environment Variables
          </h2>
        </div>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-4">
          Set these in your agent runtime. Never commit secrets to source control.
        </p>

        <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
          <EnvVarRow name="RELYNT_API_BASE_URL" value={apiBaseUrl} />
          <EnvVarRow name="RELYNT_AGENT_ID" value={agent.id} />
          <EnvVarRow
            name="RELYNT_AGENT_SECRET"
            value={
              hasRotatedRecently
                ? "(rotated this session - see modal)"
                : "(rotate to generate)"
            }
            isSecret
          />
          <EnvVarRow name="RELYNT_ORG_ID" value={organizationId ?? "(no organization)"} />
        </div>
      </div>

      {/* Required request shape */}
      <div
        className={cn(
          "rounded-xl p-6",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <div className="flex items-center gap-2 mb-1">
          <FileText className="h-4 w-4 text-neutral-400" />
          <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
            Request Shape
          </h2>
        </div>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-4">
          Every call to the gateway must include these fields.
        </p>

        <div className="space-y-0 divide-y divide-neutral-100 dark:divide-neutral-800">
          {[
            {
              field: "instance_id",
              type: "string",
              required: true,
              desc: "Unique identifier per agent execution or run. Use a new value each time your agent starts.",
            },
            {
              field: "action",
              type: "string",
              required: true,
              desc: "The operation to perform, e.g. update_deal, close_ticket.",
            },
            {
              field: "resource",
              type: "string",
              required: true,
              desc: "Target identifier, e.g. crm:deal:123, ticket:INC-4451.",
            },
            {
              field: "payload",
              type: "object",
              required: false,
              desc: "Arbitrary data for the action. Passed to connectors and logged in receipts.",
            },
          ].map((row) => (
            <div key={row.field} className="flex items-start gap-3 py-3">
              <code className="text-sm font-mono font-medium text-neutral-900 dark:text-white min-w-[120px] shrink-0 pt-0.5">
                {row.field}
              </code>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-500">
                    {row.type}
                  </span>
                  {row.required && (
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-red-500">
                      required
                    </span>
                  )}
                </div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {row.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-800">
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-2 font-medium">
            Headers
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <code className="text-xs font-mono bg-neutral-100 dark:bg-neutral-800 px-2 py-1 rounded text-neutral-700 dark:text-neutral-300">
                Authorization: Bearer {'<agent_id>:<agent_secret>'}
              </code>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-red-500">
                required
              </span>
            </div>
            <div className="flex items-center gap-2">
              <code className="text-xs font-mono bg-neutral-100 dark:bg-neutral-800 px-2 py-1 rounded text-neutral-700 dark:text-neutral-300">
                Idempotency-Key: {'<uuid>'}
              </code>
              <span className="text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                recommended
              </span>
            </div>
          </div>
          <p className="text-xs text-neutral-400 mt-2">
            Send the same Idempotency-Key to safely retry without re-executing the action.
          </p>
        </div>
      </div>

      {/* Quickstart snippets */}
      <div
        className={cn(
          "rounded-xl overflow-hidden",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <div className="p-6 pb-5">
          <div className="flex items-center gap-2 mb-1">
            <Terminal className="h-4 w-4 text-neutral-400" />
            <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
              Quickstart Snippets
            </h2>
          </div>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Drop-in integration for any runtime. No SDK required &mdash; just HTTP.
          </p>
        </div>

        {/* Snippet tabs as a top border-style tab bar */}
        <div className="px-6">
          <div className="flex gap-0 border-b border-neutral-200 dark:border-neutral-700/60">
            {(Object.keys(snippetLabels) as Array<keyof typeof snippetLabels>).map(
              (key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveSnippet(key)}
                  className={cn(
                    "relative px-4 py-2.5 text-sm font-medium transition-colors",
                    activeSnippet === key
                      ? "text-neutral-900 dark:text-white"
                      : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                  )}
                >
                  {snippetLabels[key]}
                  {activeSnippet === key && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-t" />
                  )}
                </button>
              )
            )}
          </div>
        </div>

        <div className="p-6 pt-4">
          <CodeBlock
            code={snippets[activeSnippet]}
            language={activeSnippet === "curl" ? "bash" : activeSnippet === "node" ? "typescript" : "python"}
          />
        </div>
      </div>

      {/* Test integration */}
      <div
        className={cn(
          "rounded-xl overflow-hidden",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        {/* Header */}
        <div className="p-6 pb-0">
          <div className="flex items-center gap-2 mb-1">
            <Play className="h-4 w-4 text-neutral-400" />
            <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
              Test Integration
            </h2>
          </div>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Send a safe test request through the policy engine. Each click generates a unique idempotency key.
          </p>
        </div>

        {/* Compact request preview */}
        <div className="px-6 pt-5 pb-4">
          <div
            className={cn(
              "rounded-xl overflow-hidden",
              "border border-neutral-200 dark:border-neutral-700/60"
            )}
          >
            {/* Endpoint bar */}
            <div className="flex items-center gap-3 px-4 py-3 bg-neutral-50 dark:bg-neutral-800/60 border-b border-neutral-200 dark:border-neutral-700/60">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-500/15 text-blue-600 dark:text-blue-400 uppercase tracking-wide border border-blue-500/20">
                POST
              </span>
              <span className="text-sm font-mono text-neutral-700 dark:text-neutral-200">
                /v1/agent-tool-call
              </span>
            </div>

            {/* Body fields */}
            <div className="px-4 py-3.5 bg-white dark:bg-[#0d1117]">
              <div className="grid grid-cols-2 gap-x-8 gap-y-2.5">
                <div className="flex items-baseline gap-3">
                  <span className="text-[11px] font-mono text-neutral-500 dark:text-neutral-500 w-16 shrink-0">action</span>
                  <code className="text-[13px] font-mono text-orange-600 dark:text-orange-400">
                    &quot;update_deal&quot;
                  </code>
                </div>
                <div className="flex items-baseline gap-3">
                  <span className="text-[11px] font-mono text-neutral-500 dark:text-neutral-500 w-16 shrink-0">resource</span>
                  <code className="text-[13px] font-mono text-orange-600 dark:text-orange-400">
                    &quot;crm:deal:test&quot;
                  </code>
                </div>
                <div className="flex items-baseline gap-3 col-span-2">
                  <span className="text-[11px] font-mono text-neutral-500 dark:text-neutral-500 w-16 shrink-0">payload</span>
                  <code className="text-[13px] font-mono text-neutral-600 dark:text-neutral-300">
                    {"{"}{" "}
                    <span className="text-blue-600 dark:text-blue-400">amount</span>: 52000,{" "}
                    <span className="text-blue-600 dark:text-blue-400">previous_amount</span>: 50000{" "}
                    {"}"}
                  </code>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action bar: idempotency key + send button */}
        <div className="px-6 pb-5">
          <div className="flex items-center gap-4">
            {/* Idempotency key display */}
            <div className="flex-1 flex items-center gap-2 min-w-0 px-3 py-2 rounded-lg bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200/60 dark:border-neutral-700/40">
              <Fingerprint className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
              <span className="text-[11px] font-medium text-neutral-400 shrink-0 uppercase tracking-wide">Key</span>
              <span className="text-neutral-300 dark:text-neutral-600">|</span>
              {currentIdempotencyKey ? (
                <code className="text-xs font-mono text-neutral-600 dark:text-neutral-400 truncate">
                  {currentIdempotencyKey}
                </code>
              ) : (
                <span className="text-xs text-neutral-400 italic">
                  auto-generated on send
                </span>
              )}
              {currentIdempotencyKey && (
                <CopyButton text={currentIdempotencyKey} className="shrink-0 ml-auto" />
              )}
            </div>

            {/* Send button */}
            <button
              type="button"
              onClick={handleTestRequest}
              disabled={testStage === "sending" || testStage === "evaluating" || testStage === "receipt"}
              className={cn(
                "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg shrink-0",
                "text-sm font-medium",
                "bg-blue-600 text-white",
                "hover:bg-blue-500",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "transition-all shadow-sm",
                "focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              )}
            >
              {testStage === "sending" || testStage === "evaluating" || testStage === "receipt" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  Send Test Request
                </>
              )}
            </button>
          </div>
        </div>

        {/* Live status pipeline */}
        {testStage !== "idle" && (() => {
          const stageOrder: TestStage[] = ["sending", "evaluating", "receipt", "done"];
          const currentIdx = stageOrder.indexOf(testStage);
          const isError = testStage === "error";

          const getSendState = (): "active" | "done" | "error" | "pending" => {
            if (testStage === "sending") return "active";
            if (isError && !testResult) return "error";
            if (currentIdx > 0 || testStage === "done") return "done";
            return "pending";
          };

          const getPolicyState = (): "active" | "done" | "error" | "pending" => {
            if (testStage === "evaluating") return "active";
            if (isError && !testResult) return "error";
            if (testStage === "receipt" || testStage === "done") return "done";
            return "pending";
          };

          const getReceiptState = (): "active" | "done" | "error" | "pending" => {
            if (testStage === "receipt") return "active";
            if (testStage === "done") return "done";
            return "pending";
          };

          return (
            <div className="px-6 pb-5">
              <div className="flex items-center gap-0">
                <StageIndicator
                  label="Sending"
                  icon={<ArrowRight className="h-3 w-3" />}
                  state={getSendState()}
                />
                <StageDivider active={getSendState() === "done"} />
                <StageIndicator
                  label="Policy"
                  icon={<Shield className="h-3 w-3" />}
                  state={getPolicyState()}
                />
                <StageDivider active={getPolicyState() === "done"} />
                <StageIndicator
                  label="Receipt"
                  icon={<FileText className="h-3 w-3" />}
                  state={getReceiptState()}
                />
              </div>
            </div>
          );
        })()}

        {/* Test error */}
        {testError && (
          <div className="mx-6 mb-5 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-sm flex items-start gap-2">
            <XCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{testError}</span>
          </div>
        )}

        {/* Test result */}
        {testResult && testStage === "done" && (
          <div className="border-t border-neutral-200 dark:border-neutral-800">
            <div className="p-6 space-y-4">
              {/* Decision + timestamp row */}
              <div className="flex items-center justify-between">
                {(() => {
                  const d =
                    decisionConfig[
                      testResult.decision as keyof typeof decisionConfig
                    ];
                  if (!d) return null;
                  const Icon = d.icon;
                  return (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold",
                        d.className
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {d.label}
                    </span>
                  );
                })()}
                <span className="text-xs text-neutral-400 font-mono">
                  {new Date(testResult.timestamp).toLocaleTimeString()}
                </span>
              </div>

              {/* Detail grid */}
              <div
                className={cn(
                  "grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-lg",
                  "bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200/60 dark:border-neutral-700/60"
                )}
              >
                <DetailItem label="Receipt ID" mono>
                  {testResult.receipt_id.slice(0, 20)}...
                </DetailItem>
                <DetailItem label="Risk Level">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 capitalize",
                      testResult.risk_level === "low" && "text-orange-600 dark:text-orange-400",
                      testResult.risk_level === "medium" && "text-amber-600 dark:text-amber-400",
                      testResult.risk_level === "high" && "text-red-600 dark:text-red-400"
                    )}
                  >
                    {testResult.risk_level}
                  </span>
                </DetailItem>
                <DetailItem label="Policy Version" mono>
                  {testResult.policy_version}
                </DetailItem>
                {testResult.reason && (
                  <DetailItem label="Reason">
                    {testResult.reason}
                  </DetailItem>
                )}
                {testResult.approval_id && (
                  <DetailItem label="Approval ID" mono>
                    <span className="flex items-center gap-2">
                      {testResult.approval_id.slice(0, 12)}...
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 font-medium uppercase">
                        Awaiting Slack
                      </span>
                    </span>
                  </DetailItem>
                )}
              </div>

              {/* Prominent View Receipt link */}
              <div className="flex items-center gap-3">
                <Link
                  href={`/app/receipts/${testResult.receipt_id}`}
                  className={cn(
                    "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg",
                    "text-sm font-medium",
                    "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900",
                    "hover:bg-neutral-800 dark:hover:bg-neutral-100",
                    "transition-colors",
                    "focus:outline-none focus:ring-2 focus:ring-neutral-900/20 dark:focus:ring-white/20"
                  )}
                >
                  <FileText className="h-4 w-4" />
                  View Receipt
                </Link>
                <button
                  type="button"
                  onClick={handleTestRequest}
                  className={cn(
                    "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg",
                    "text-sm font-medium",
                    "bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300",
                    "hover:bg-neutral-200 dark:hover:bg-neutral-700",
                    "transition-colors"
                  )}
                >
                  <RefreshCw className="h-4 w-4" />
                  Run Again
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Test history */}
        {testHistory.length > 1 && (
          <div className="border-t border-neutral-200 dark:border-neutral-800 px-6 py-4">
            <span className="text-[10px] uppercase tracking-widest font-semibold text-neutral-400 block mb-3">
              Recent Tests
            </span>
            <div className="space-y-1.5">
              {testHistory.slice(1).map((entry) => {
                const d =
                  decisionConfig[entry.decision as keyof typeof decisionConfig];
                const Icon = d?.icon || CheckCircle2;
                return (
                  <div
                    key={entry.idempotency_key}
                    className="flex items-center gap-3 py-1.5 text-xs"
                  >
                    <Icon
                      className={cn(
                        "h-3.5 w-3.5 shrink-0",
                        d?.className?.split(" ").find((c) => c.startsWith("text-")) || "text-neutral-400"
                      )}
                    />
                    <span className="text-neutral-500 font-mono w-20 shrink-0">
                      {new Date(entry.timestamp).toLocaleTimeString()}
                    </span>
                    <span className="text-neutral-600 dark:text-neutral-400 capitalize">
                      {entry.decision.replace("_", " ")}
                    </span>
                    <span className="text-neutral-400 mx-1">·</span>
                    <Link
                      href={`/app/receipts/${entry.receipt_id}`}
                      className="text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 font-mono hover:underline"
                    >
                      {entry.receipt_id.slice(0, 8)}...
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
