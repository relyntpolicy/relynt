"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { useAppAuth } from "../auth-context";
import {
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  Download,
  ChevronRight,
  Hash,
  RefreshCw,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { API_URL } from "@/lib/api-url";

type Decision = "allow" | "deny" | "pending_approval";
type RiskLevel = "low" | "medium" | "high";

interface Receipt {
  id: string;
  agent_id: string;
  agent_name: string | null;
  instance_id: string;
  action: string;
  resource: string;
  decision: Decision;
  risk_level: RiskLevel;
  policy_version: string;
  has_approval: boolean;
  approval_id?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

interface ReceiptsResponse {
  receipts: Receipt[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

const decisionConfig = {
  allow: {
    label: "Allowed",
    icon: CheckCircle2,
    className: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
  },
  deny: {
    label: "Denied",
    icon: XCircle,
    className: "text-red-600 dark:text-red-400 bg-red-500/10",
  },
  pending_approval: {
    label: "Pending",
    icon: Clock,
    className: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
  },
} as const;

const riskConfig = {
  low: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
  medium: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
  high: "text-red-600 dark:text-red-400 bg-red-500/10",
} as const;

function formatTime(timestamp: string) {
  const date = new Date(timestamp);
  return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

function formatDate(timestamp: string) {
  const date = new Date(timestamp);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatRelativeTime(timestamp: string) {
  const now = new Date();
  const date = new Date(timestamp);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(timestamp);
}

export default function ReceiptsPage() {
  const [receipts, setReceipts] = React.useState<Receipt[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [pagination, setPagination] = React.useState({ total: 0, limit: 20, offset: 0 });

  const { getDashboardHeaders, onUnauthorized } = useAppAuth();

  const fetchReceipts = React.useCallback(async (offset = 0) => {
    const headers = getDashboardHeaders();
    if (!headers.Authorization) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/v1/dashboard/receipts?limit=20&offset=${offset}`,
        { headers }
      );

      if (response.status === 401) {
        onUnauthorized();
        return;
      }
      if (!response.ok) {
        throw new Error(`Failed to fetch receipts: ${response.status}`);
      }

      const data: ReceiptsResponse = await response.json();
      setReceipts(data.receipts);
      setPagination(data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch receipts");
    } finally {
      setLoading(false);
    }
  }, [getDashboardHeaders, onUnauthorized]);

  React.useEffect(() => {
    fetchReceipts();
  }, [fetchReceipts]);

  const handleRefresh = () => {
    fetchReceipts(pagination.offset);
  };

  const handlePrevious = () => {
    const newOffset = Math.max(0, pagination.offset - pagination.limit);
    fetchReceipts(newOffset);
  };

  const handleNext = () => {
    const newOffset = pagination.offset + pagination.limit;
    if (newOffset < pagination.total) {
      fetchReceipts(newOffset);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight">
            Receipts
          </h1>
          <p className="mt-1 text-neutral-500 dark:text-neutral-400">
            Audit trail of all agent authorization requests and decisions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg",
              "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
              "text-neutral-600 dark:text-neutral-300 text-sm font-medium",
              "hover:bg-neutral-50 dark:hover:bg-white/[0.06] hover:text-neutral-900 dark:hover:text-white transition-colors",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/50",
              "disabled:opacity-50"
            )}
          >
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            Refresh
          </button>
          <button
            type="button"
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg",
              "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
              "text-neutral-600 dark:text-neutral-300 text-sm font-medium",
              "hover:bg-neutral-50 dark:hover:bg-white/[0.06] hover:text-neutral-900 dark:hover:text-white transition-colors",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/50"
            )}
          >
            <Filter className="h-4 w-4" />
            Filter
          </button>
          <button
            type="button"
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg",
              "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
              "text-neutral-600 dark:text-neutral-300 text-sm font-medium",
              "hover:bg-neutral-50 dark:hover:bg-white/[0.06] hover:text-neutral-900 dark:hover:text-white transition-colors",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/50"
            )}
          >
            <Download className="h-4 w-4" />
            Export
          </button>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className={cn(
          "rounded-xl p-4 flex items-center gap-3",
          "bg-red-500/10 border border-red-500/20"
        )}>
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p>
            <p className="text-xs text-red-500/80 mt-1">
              Make sure the backend is running and the demo tenant is set up.
            </p>
          </div>
        </div>
      )}

      {/* Loading state */}
      {loading && receipts.length === 0 && (
        <div className={cn(
          "rounded-xl p-12 flex flex-col items-center justify-center",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}>
          <Loader2 className="h-8 w-8 text-neutral-400 animate-spin" />
          <p className="mt-4 text-sm text-neutral-500">Loading receipts...</p>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && receipts.length === 0 && (
        <div className={cn(
          "rounded-xl p-12 flex flex-col items-center justify-center",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}>
          <Hash className="h-12 w-12 text-neutral-300 dark:text-neutral-700" />
          <h3 className="mt-4 text-lg font-medium text-neutral-900 dark:text-white">No receipts yet</h3>
          <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400 text-center max-w-sm">
            Run some demo actions to see receipts appear here. Each authorization request creates a signed receipt.
          </p>
          <Link
            href="/app/demo"
            className={cn(
              "mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg",
              "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900",
              "text-sm font-medium",
              "hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors"
            )}
          >
            Go to Demo
          </Link>
        </div>
      )}

      {/* Receipts list */}
      {receipts.length > 0 && (
        <div
          className={cn(
            "rounded-xl overflow-hidden",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}
        >
          <div className="divide-y divide-neutral-100 dark:divide-white/[0.06]">
            {receipts.map((receipt) => {
              const decision = decisionConfig[receipt.decision];
              const DecisionIcon = decision.icon;
              return (
                <Link
                  key={receipt.id}
                  href={`/app/receipts/${receipt.id}`}
                  className="block px-5 py-4 hover:bg-neutral-50 dark:hover:bg-white/[0.03] transition-colors group"
                >
                  <div className="flex items-start gap-4">
                    {/* Status icon */}
                    <div className={cn("p-2 rounded-lg shrink-0", decision.className)}>
                      <DecisionIcon className="h-4 w-4" />
                    </div>

                    {/* Main content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <code className="text-sm font-medium text-neutral-900 dark:text-white bg-neutral-100 dark:bg-neutral-800 px-1.5 py-0.5 rounded">
                          {receipt.action}
                        </code>
                        <span className="text-neutral-400 dark:text-neutral-600 text-sm">on</span>
                        <span className="text-sm text-neutral-500 dark:text-neutral-400 font-mono truncate">
                          {receipt.resource}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 mt-2">
                        <div className="flex items-center gap-1.5 text-xs text-neutral-400 dark:text-neutral-600">
                          <Hash className="h-3 w-3" />
                          <span className="font-mono">{receipt.id.slice(0, 8)}...</span>
                        </div>
                        <span className="text-neutral-300 dark:text-neutral-700">&middot;</span>
                        <span className="text-xs text-neutral-500">{receipt.agent_name || "Unknown Agent"}</span>
                        <span className="text-neutral-300 dark:text-neutral-700">&middot;</span>
                        <span className="text-xs text-neutral-400 dark:text-neutral-600 font-mono">
                          {receipt.policy_version}
                        </span>
                        {receipt.has_approval && (
                          <>
                            <span className="text-neutral-300 dark:text-neutral-700">&middot;</span>
                            <span className="text-xs text-amber-600 dark:text-amber-400">Has Approval</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Right side */}
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="flex flex-col items-end gap-1.5">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "px-2 py-0.5 rounded text-xs font-medium capitalize",
                              riskConfig[receipt.risk_level]
                            )}
                          >
                            {receipt.risk_level}
                          </span>
                          <span
                            className={cn(
                              "px-2.5 py-1 rounded-md text-xs font-medium",
                              decision.className
                            )}
                          >
                            {decision.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-neutral-400 dark:text-neutral-600">
                          <span>{formatRelativeTime(receipt.created_at)}</span>
                          <span className="hidden sm:inline">{formatTime(receipt.created_at)}</span>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-neutral-300 dark:text-neutral-700 group-hover:text-neutral-500 transition-colors" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="px-5 py-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
            <span className="text-sm text-neutral-500">
              Showing {pagination.offset + 1}-{Math.min(pagination.offset + receipts.length, pagination.total)} of {pagination.total} receipts
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevious}
                disabled={pagination.offset === 0 || loading}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-sm text-neutral-500 dark:text-neutral-400 font-medium",
                  "hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-white/[0.06] transition-colors",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                Previous
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={pagination.offset + pagination.limit >= pagination.total || loading}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-sm text-neutral-500 dark:text-neutral-400 font-medium",
                  "hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-white/[0.06] transition-colors",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
