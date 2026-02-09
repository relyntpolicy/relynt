"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { cn } from "@/lib/cn";
import { useAppAuth } from "../../auth-context";
import {
  CheckCircle2,
  XCircle,
  Clock,
  ArrowLeft,
  Hash,
  Bot,
  Shield,
  FileText,
  Fingerprint,
  CheckCheck,
  AlertTriangle,
  Copy,
  Check,
  Loader2,
  AlertCircle,
  Zap,
  User,
  MessageSquare,
  FileJson,
} from "lucide-react";
import { DiffViewer } from "@/components/demo/DiffViewer";

import { API_URL } from "@/lib/api-url";

type Decision = "allow" | "deny" | "pending_approval";
type RiskLevel = "low" | "medium" | "high";

interface ReceiptDetail {
  id: string;
  agent: {
    id: string;
    name: string;
    description: string | null;
  } | null;
  instance_id: string;
  action: string;
  resource: string;
  decision: Decision;
  risk_level: RiskLevel;
  policy_version: string;
  request_hash: string;
  response_hash: string | null;
  signature: string;
  idempotency_key: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  approval: {
    id: string;
    status: string;
    risk_level: string;
    requested_at: string;
    decided_at: string | null;
    decided_by: string | null;
    decision_reason: string | null;
  } | null;
}

const decisionConfig = {
  allow: {
    label: "Allowed",
    icon: CheckCircle2,
    className: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
    description: "This action was authorized and executed successfully.",
  },
  deny: {
    label: "Denied",
    icon: XCircle,
    className: "text-red-600 dark:text-red-400 bg-red-500/10",
    description: "This action was blocked by policy.",
  },
  pending_approval: {
    label: "Pending Approval",
    icon: Clock,
    className: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
    description: "This action requires human approval before execution.",
  },
} as const;

const riskConfig = {
  low: {
    label: "Low Risk",
    className: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
  },
  medium: {
    label: "Medium Risk",
    className: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
  },
  high: {
    label: "High Risk",
    className: "text-red-600 dark:text-red-400 bg-red-500/10",
  },
} as const;

function formatDateTime(timestamp: string) {
  const date = new Date(timestamp);
  return date.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function CopyButton({ text }: { text: string }) {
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
        "p-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors",
        "text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300"
      )}
      title="Copy to clipboard"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

function TimelineItem({
  icon: Icon,
  iconClassName,
  title,
  description,
  timestamp,
  isLast = false,
}: {
  icon: typeof CheckCircle2;
  iconClassName: string;
  title: string;
  description?: string;
  timestamp?: string;
  isLast?: boolean;
}) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className={cn("p-2 rounded-full", iconClassName)}>
          <Icon className="h-4 w-4" />
        </div>
        {!isLast && <div className="w-0.5 flex-1 bg-neutral-200 dark:bg-neutral-800 my-2" />}
      </div>
      <div className={cn("pb-6", isLast && "pb-0")}>
        <p className="font-medium text-neutral-900 dark:text-white">{title}</p>
        {description && (
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">{description}</p>
        )}
        {timestamp && (
          <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">{formatDateTime(timestamp)}</p>
        )}
      </div>
    </div>
  );
}

export default function ReceiptDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [receipt, setReceipt] = React.useState<ReceiptDetail | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [verifying, setVerifying] = React.useState(false);
  const [signatureValid, setSignatureValid] = React.useState<boolean | null>(null);

  const { getDashboardHeaders, onUnauthorized } = useAppAuth();

  React.useEffect(() => {
    async function fetchReceipt() {
      const headers = getDashboardHeaders();
      if (!headers.Authorization) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`${API_URL}/v1/dashboard/receipts/${id}`, {
          headers,
        });

        if (response.status === 401) {
          onUnauthorized();
          return;
        }
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error("Receipt not found");
          }
          throw new Error(`Failed to fetch receipt: ${response.status}`);
        }

        const data = await response.json();
        setReceipt(data.receipt);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch receipt");
      } finally {
        setLoading(false);
      }
    }

    fetchReceipt();
  }, [id, getDashboardHeaders, onUnauthorized]);

  const handleVerifySignature = async () => {
    setVerifying(true);
    try {
      const response = await fetch(`${API_URL}/v1/receipts/${id}/verify`);
      const data = await response.json();
      setSignatureValid(data.valid);
    } catch {
      setSignatureValid(false);
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-8 w-8 text-neutral-400 animate-spin" />
        <p className="mt-4 text-sm text-neutral-500">Loading receipt...</p>
      </div>
    );
  }

  if (error || !receipt) {
    return (
      <div className="space-y-6">
        <Link
          href="/app/receipts"
          className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Receipts
        </Link>

        <div className={cn(
          "rounded-xl p-8 flex flex-col items-center",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}>
          <AlertCircle className="h-12 w-12 text-red-500" />
          <h2 className="mt-4 text-lg font-medium text-neutral-900 dark:text-white">
            {error || "Receipt not found"}
          </h2>
          <p className="mt-2 text-sm text-neutral-500">
            The receipt may not exist or you may not have access to it.
          </p>
        </div>
      </div>
    );
  }

  const decision = decisionConfig[receipt.decision];
  const risk = riskConfig[receipt.risk_level];
  const DecisionIcon = decision.icon;

  // Build timeline based on receipt data
  const timeline: Array<{
    icon: typeof CheckCircle2;
    iconClassName: string;
    title: string;
    description?: string;
    timestamp?: string;
  }> = [
    {
      icon: Bot,
      iconClassName: "bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400",
      title: "Request Received",
      description: `Agent "${receipt.agent?.name || "Unknown"}" requested to ${receipt.action} on ${receipt.resource}`,
      timestamp: receipt.created_at,
    },
    {
      icon: Shield,
      iconClassName: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      title: "Policy Evaluated",
      description: `Policy ${receipt.policy_version} evaluated the request as ${risk.label}`,
    },
  ];

  if (receipt.decision === "pending_approval" && receipt.approval) {
    timeline.push({
      icon: Clock,
      iconClassName: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
      title: "Approval Requested",
      description: "Request sent to Slack channel for human review",
      timestamp: receipt.approval.requested_at,
    });

    if (receipt.approval.decided_at) {
      timeline.push({
        icon: receipt.approval.status === "approved" ? CheckCircle2 : XCircle,
        iconClassName: receipt.approval.status === "approved"
          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          : "bg-red-500/10 text-red-600 dark:text-red-400",
        title: receipt.approval.status === "approved" ? "Approved" : "Rejected",
        description: receipt.approval.decided_by
          ? `Decided by ${receipt.approval.decided_by}`
          : receipt.approval.decision_reason || undefined,
        timestamp: receipt.approval.decided_at,
      });
    }
  }

  if (receipt.decision === "allow" && receipt.response_hash) {
    timeline.push({
      icon: Zap,
      iconClassName: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      title: "Action Executed",
      description: "The tool action was executed via the configured connector",
    });
  }

  timeline.push({
    icon: Fingerprint,
    iconClassName: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
    title: "Receipt Signed",
    description: "Cryptographic signature created for audit trail",
  });

  return (
    <div className="space-y-8">
      {/* Back link */}
      <Link
        href="/app/receipts"
        className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Receipts
      </Link>

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className={cn("p-3 rounded-xl", decision.className)}>
            <DecisionIcon className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight">
                Receipt Details
              </h1>
              <span className={cn("px-3 py-1 rounded-lg text-sm font-medium", decision.className)}>
                {decision.label}
              </span>
            </div>
            <p className="mt-1 text-neutral-500 dark:text-neutral-400">
              {decision.description}
            </p>
          </div>
        </div>

        {/* Signature verification */}
        <div className="flex items-center gap-3">
          {signatureValid === true && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-sm font-medium">
              <CheckCheck className="h-4 w-4" />
              Signature Valid
            </span>
          )}
          {signatureValid === false && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 text-sm font-medium">
              <AlertTriangle className="h-4 w-4" />
              Invalid Signature
            </span>
          )}
          <button
            type="button"
            onClick={handleVerifySignature}
            disabled={verifying}
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2 rounded-lg",
              "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900",
              "text-sm font-medium",
              "hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors",
              "disabled:opacity-50"
            )}
          >
            {verifying ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Fingerprint className="h-4 w-4" />
            )}
            Verify Signature
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Action details */}
          <div className={cn(
            "rounded-xl p-6",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}>
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-white mb-4">
              Action Details
            </h2>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-24 text-sm text-neutral-500">Action</div>
                <code className="px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800 text-sm font-medium text-neutral-900 dark:text-white">
                  {receipt.action}
                </code>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-24 text-sm text-neutral-500">Resource</div>
                <code className="px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800 text-sm font-mono text-neutral-700 dark:text-neutral-300">
                  {receipt.resource}
                </code>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-24 text-sm text-neutral-500">Risk Level</div>
                <span className={cn("px-2.5 py-1 rounded-lg text-sm font-medium", risk.className)}>
                  {risk.label}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-24 text-sm text-neutral-500">Agent</div>
                <div className="flex items-center gap-2">
                  <Bot className="h-4 w-4 text-neutral-400" />
                  <span className="text-sm text-neutral-900 dark:text-white">
                    {receipt.agent?.name || "Unknown Agent"}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-24 text-sm text-neutral-500">Instance</div>
                <code className="text-sm text-neutral-600 dark:text-neutral-400 font-mono">
                  {receipt.instance_id}
                </code>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className={cn(
            "rounded-xl p-6",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}>
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-white mb-6">
              Timeline
            </h2>
            <div>
              {timeline.map((item, index) => (
                <TimelineItem
                  key={index}
                  {...item}
                  isLast={index === timeline.length - 1}
                />
              ))}
            </div>
          </div>

          {/* Payload Changes */}
          {receipt.metadata && (receipt.metadata as { payload?: Record<string, unknown> }).payload && (
            <div className={cn(
              "rounded-xl p-6",
              "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
            )}>
              <h2 className="text-lg font-semibold text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
                <FileJson className="h-5 w-5 text-neutral-400" />
                Payload Changes
              </h2>
              <DiffViewer
                payload={(receipt.metadata as { payload: Record<string, unknown> }).payload}
                showRaw
              />
            </div>
          )}

          {/* Additional Metadata */}
          {receipt.metadata && Object.keys(receipt.metadata).filter(k => k !== 'payload').length > 0 && (
            <div className={cn(
              "rounded-xl p-6",
              "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
            )}>
              <h2 className="text-lg font-semibold text-neutral-900 dark:text-white mb-4">
                Additional Metadata
              </h2>
              <pre className="p-4 rounded-lg bg-neutral-50 dark:bg-neutral-800 overflow-auto text-sm text-neutral-700 dark:text-neutral-300 font-mono">
                {JSON.stringify(
                  Object.fromEntries(
                    Object.entries(receipt.metadata).filter(([k]) => k !== 'payload')
                  ),
                  null,
                  2
                )}
              </pre>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Receipt ID */}
          <div className={cn(
            "rounded-xl p-6",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}>
            <h3 className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mb-3">
              Receipt ID
            </h3>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-sm font-mono text-neutral-900 dark:text-white break-all">
                {receipt.id}
              </code>
              <CopyButton text={receipt.id} />
            </div>
          </div>

          {/* Hashes */}
          <div className={cn(
            "rounded-xl p-6",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}>
            <h3 className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mb-4">
              Cryptographic Hashes
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-neutral-400">Request Hash</span>
                  <CopyButton text={receipt.request_hash} />
                </div>
                <code className="text-xs font-mono text-neutral-600 dark:text-neutral-400 break-all">
                  {receipt.request_hash}
                </code>
              </div>
              {receipt.response_hash && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-neutral-400">Response Hash</span>
                    <CopyButton text={receipt.response_hash} />
                  </div>
                  <code className="text-xs font-mono text-neutral-600 dark:text-neutral-400 break-all">
                    {receipt.response_hash}
                  </code>
                </div>
              )}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-neutral-400">Signature</span>
                  <CopyButton text={receipt.signature} />
                </div>
                <code className="text-xs font-mono text-neutral-600 dark:text-neutral-400 break-all">
                  {receipt.signature.slice(0, 32)}...
                </code>
              </div>
            </div>
          </div>

          {/* Policy info */}
          <div className={cn(
            "rounded-xl p-6",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}>
            <h3 className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mb-3">
              Policy
            </h3>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-neutral-400" />
              <span className="text-sm font-mono text-neutral-900 dark:text-white">
                {receipt.policy_version}
              </span>
            </div>
          </div>

          {/* Approval info */}
          {receipt.approval && (
            <div className={cn(
              "rounded-xl p-6",
              "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
            )}>
              <h3 className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mb-3">
                Approval
              </h3>
              <div className="space-y-3">
                {(receipt.metadata as { approval_source?: string } | null)?.approval_source === "slack_interactive" && (
                  <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#4A154B]/10 text-[#4A154B] dark:text-[#E8A0E8] text-sm">
                    <MessageSquare className="h-4 w-4 flex-shrink-0" />
                    <span>
                      Approved via Slack
                      {receipt.approval.decided_by && (
                        <span className="opacity-90"> by {receipt.approval.decided_by}</span>
                      )}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "px-2 py-0.5 rounded text-xs font-medium capitalize",
                    receipt.approval.status === "approved"
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : receipt.approval.status === "rejected"
                      ? "bg-red-500/10 text-red-600 dark:text-red-400"
                      : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  )}>
                    {receipt.approval.status}
                  </span>
                </div>
                {receipt.approval.decided_by && (
                  <div className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
                    <User className="h-4 w-4" />
                    <span>{receipt.approval.decided_by}</span>
                  </div>
                )}
                {receipt.approval.decision_reason && (
                  <div className="flex items-start gap-2 text-sm text-neutral-600 dark:text-neutral-400">
                    <MessageSquare className="h-4 w-4 mt-0.5" />
                    <span>{receipt.approval.decision_reason}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Timestamp */}
          <div className={cn(
            "rounded-xl p-6",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}>
            <h3 className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mb-3">
              Created
            </h3>
            <p className="text-sm text-neutral-900 dark:text-white">
              {formatDateTime(receipt.created_at)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
