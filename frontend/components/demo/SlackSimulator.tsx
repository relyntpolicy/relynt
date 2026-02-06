"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import {
  Bot,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Loader2,
  ExternalLink,
} from "lucide-react";

interface PendingApproval {
  id: string;
  agent_id: string;
  agent_name: string;
  action: string;
  resource: string;
  payload: Record<string, unknown>;
  risk_level: "low" | "medium" | "high";
  request_summary: string | null;
  created_at: string;
  expires_at: string | null;
}

interface SlackSimulatorProps {
  approval: PendingApproval;
  onDecide: (approvalId: string, decision: "approved" | "denied") => Promise<void>;
  isLoading?: boolean;
  result?: {
    success: boolean;
    decision: "approved" | "denied";
    receipt_id?: string;
    message?: string;
    error?: string;
  } | null;
}

const riskConfig = {
  low: {
    emoji: "🟢",
    label: "Low Risk",
    color: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-500/10",
  },
  medium: {
    emoji: "🟡",
    label: "Medium Risk",
    color: "text-amber-600 dark:text-amber-400",
    bgColor: "bg-amber-500/10",
  },
  high: {
    emoji: "🔴",
    label: "High Risk",
    color: "text-red-600 dark:text-red-400",
    bgColor: "bg-red-500/10",
  },
} as const;

function formatPayloadChanges(payload: Record<string, unknown>): {
  field: string;
  previous?: string;
  current: string;
}[] {
  const changes: { field: string; previous?: string; current: string }[] = [];

  for (const [key, value] of Object.entries(payload)) {
    if (key.startsWith("previous_")) {
      continue; // Handle together with the main field
    }

    const previousKey = `previous_${key}`;
    const previousValue = payload[previousKey];

    if (previousValue !== undefined) {
      changes.push({
        field: key,
        previous: String(previousValue),
        current: String(value),
      });
    } else {
      changes.push({
        field: key,
        current: String(value),
      });
    }
  }

  return changes;
}

function formatTimeAgo(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  return date.toLocaleDateString();
}

export function SlackSimulator({
  approval,
  onDecide,
  isLoading = false,
  result = null,
}: SlackSimulatorProps) {
  const risk = riskConfig[approval.risk_level];
  const changes = formatPayloadChanges(approval.payload);

  return (
    <div
      className={cn(
        "rounded-lg overflow-hidden",
        "bg-white dark:bg-[#1a1d21]",
        "border border-neutral-200 dark:border-neutral-700",
        "shadow-sm"
      )}
    >
      {/* Slack-style header bar */}
      <div className="px-4 py-2 bg-neutral-50 dark:bg-[#222529] border-b border-neutral-200 dark:border-neutral-700 flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-[#4A154B]" />
        <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
          Slack Approval Request
        </span>
        <span className="text-xs text-neutral-400 dark:text-neutral-500 ml-auto">
          {formatTimeAgo(approval.created_at)}
        </span>
      </div>

      {/* Message content */}
      <div className="p-4 space-y-4">
        {/* Header with risk emoji */}
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-9 h-9 rounded bg-[#4A154B] flex items-center justify-center">
            <Bot className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-neutral-900 dark:text-white">
                Relynt Gateway
              </span>
              <span className="text-[10px] px-1 py-0.5 rounded bg-neutral-200 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300 font-medium">
                APP
              </span>
            </div>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 mt-1">
              {risk.emoji} <strong>Approval Required</strong> - {approval.agent_name} wants to perform an action
            </p>
          </div>
        </div>

        {/* Details block */}
        <div className="ml-12 space-y-3">
          {/* Risk badge */}
          <div className="flex items-center gap-2">
            <span className={cn("px-2 py-1 rounded text-xs font-medium", risk.bgColor, risk.color)}>
              {risk.label}
            </span>
          </div>

          {/* Action info - Slack block style */}
          <div className="bg-neutral-50 dark:bg-neutral-800/50 rounded-md p-3 border-l-4 border-[#4A154B] space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-neutral-500 dark:text-neutral-400 w-16">Action</span>
              <code className="text-sm font-medium text-neutral-900 dark:text-white bg-neutral-200 dark:bg-neutral-700 px-1.5 py-0.5 rounded">
                {approval.action}
              </code>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-neutral-500 dark:text-neutral-400 w-16">Resource</span>
              <code className="text-sm text-neutral-700 dark:text-neutral-300 font-mono">
                {approval.resource}
              </code>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-neutral-500 dark:text-neutral-400 w-16">Agent</span>
              <span className="text-sm text-neutral-700 dark:text-neutral-300">
                {approval.agent_name}
              </span>
            </div>
          </div>

          {/* Changes preview */}
          {changes.length > 0 && (
            <div className="bg-neutral-50 dark:bg-neutral-800/50 rounded-md p-3 space-y-2">
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                Requested Changes
              </span>
              <div className="space-y-1.5">
                {changes.map(({ field, previous, current }) => (
                  <div key={field} className="flex items-center gap-2 text-sm">
                    <span className="text-neutral-600 dark:text-neutral-400 capitalize">
                      {field.replace(/_/g, " ")}:
                    </span>
                    {previous !== undefined ? (
                      <>
                        <span className="text-red-600 dark:text-red-400 line-through">
                          {previous}
                        </span>
                        <span className="text-neutral-400">→</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                          {current}
                        </span>
                      </>
                    ) : (
                      <span className="text-neutral-900 dark:text-white font-medium">
                        {current}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Result message */}
          {result && (
            <div
              className={cn(
                "rounded-md p-3 flex items-start gap-3",
                result.success
                  ? result.decision === "approved"
                    ? "bg-emerald-500/10"
                    : "bg-red-500/10"
                  : "bg-red-500/10"
              )}
            >
              {result.success ? (
                result.decision === "approved" ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0" />
                )
              ) : (
                <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <p
                  className={cn(
                    "text-sm font-medium",
                    result.success
                      ? result.decision === "approved"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-red-600 dark:text-red-400"
                      : "text-red-600 dark:text-red-400"
                  )}
                >
                  {result.message || (result.success ? "Decision processed" : "Failed to process")}
                </p>
                {result.receipt_id && (
                  <a
                    href={`/app/receipts/${result.receipt_id}`}
                    className="text-xs text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 inline-flex items-center gap-1 mt-1"
                  >
                    View receipt: {result.receipt_id.slice(0, 8)}...
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {result.error && (
                  <p className="text-xs text-red-500 mt-1">{result.error}</p>
                )}
              </div>
            </div>
          )}

          {/* Action buttons - Slack style */}
          {!result && (
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => onDecide(approval.id, "approved")}
                disabled={isLoading}
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-2 rounded",
                  "bg-[#007a5a] hover:bg-[#148567] text-white",
                  "text-sm font-medium",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                  "transition-colors"
                )}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                Approve
              </button>
              <button
                type="button"
                onClick={() => onDecide(approval.id, "denied")}
                disabled={isLoading}
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-2 rounded",
                  "bg-[#e01e5a] hover:bg-[#d91c55] text-white",
                  "text-sm font-medium",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                  "transition-colors"
                )}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                Deny
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export type { PendingApproval };
