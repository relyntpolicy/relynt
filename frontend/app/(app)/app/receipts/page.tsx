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
  Receipt,
  Search,
  Zap,
  ChevronDown,
} from "lucide-react";

import { API_URL } from "@/lib/api-url";

type Decision = "allow" | "deny" | "pending_approval";
type RiskLevel = "low" | "medium" | "high";

interface ReceiptItem {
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
  receipts: ReceiptItem[];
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
    className: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-400/10",
    dotColor: "bg-emerald-500",
  },
  deny: {
    label: "Denied",
    icon: XCircle,
    className: "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-400/10",
    dotColor: "bg-red-500",
  },
  pending_approval: {
    label: "Pending",
    icon: Clock,
    className: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-400/10",
    dotColor: "bg-amber-500",
  },
} as const;

const riskConfig = {
  low: { label: "Low", className: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-400/10" },
  medium: { label: "Medium", className: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-400/10" },
  high: { label: "High", className: "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-400/10" },
} as const;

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
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatTime(timestamp: string) {
  return new Date(timestamp).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ReceiptsPage() {
  const [receipts, setReceipts] = React.useState<ReceiptItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [pagination, setPagination] = React.useState({
    total: 0,
    limit: 20,
    offset: 0,
  });
  const [decisionFilter, setDecisionFilter] = React.useState<Decision | "all">("all");
  const [filterOpen, setFilterOpen] = React.useState(false);

  const { getDashboardHeaders, onUnauthorized } = useAppAuth();

  const fetchReceipts = React.useCallback(
    async (offset = 0) => {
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
        setError(
          err instanceof Error ? err.message : "Failed to fetch receipts"
        );
      } finally {
        setLoading(false);
      }
    },
    [getDashboardHeaders, onUnauthorized]
  );

  React.useEffect(() => {
    fetchReceipts();
  }, [fetchReceipts]);

  const handleRefresh = () => fetchReceipts(pagination.offset);
  const handlePrevious = () => {
    const newOffset = Math.max(0, pagination.offset - pagination.limit);
    fetchReceipts(newOffset);
  };
  const handleNext = () => {
    const newOffset = pagination.offset + pagination.limit;
    if (newOffset < pagination.total) fetchReceipts(newOffset);
  };

  // Decision counts from current page
  const counts = receipts.reduce(
    (acc, r) => {
      if (r.decision === "allow") acc.allowed++;
      else if (r.decision === "deny") acc.denied++;
      else if (r.decision === "pending_approval") acc.pending++;
      return acc;
    },
    { allowed: 0, denied: 0, pending: 0 }
  );

  const filteredReceipts =
    decisionFilter === "all"
      ? receipts
      : receipts.filter((r) => r.decision === decisionFilter);

  const currentPage = Math.floor(pagination.offset / pagination.limit) + 1;
  const totalPages = Math.ceil(pagination.total / pagination.limit);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight">
            Receipts
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            Audit trail of all agent authorization decisions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className={cn(
              "inline-flex items-center gap-2 px-3.5 py-2 rounded-lg",
              "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
              "text-neutral-600 dark:text-neutral-300 text-sm font-medium",
              "hover:bg-neutral-50 dark:hover:bg-white/[0.06] hover:text-neutral-900 dark:hover:text-white transition-colors",
              "disabled:opacity-50"
            )}
          >
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          {/* Filter dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setFilterOpen(!filterOpen)}
              className={cn(
                "inline-flex items-center gap-2 px-3.5 py-2 rounded-lg",
                "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
                "text-neutral-600 dark:text-neutral-300 text-sm font-medium",
                "hover:bg-neutral-50 dark:hover:bg-white/[0.06] hover:text-neutral-900 dark:hover:text-white transition-colors",
                decisionFilter !== "all" && "border-accent/50 text-accent"
              )}
            >
              <Filter className="h-4 w-4" />
              <span className="hidden sm:inline">
                {decisionFilter === "all" ? "Filter" : decisionConfig[decisionFilter].label}
              </span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {filterOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setFilterOpen(false)}
                />
                <div className="absolute right-0 top-full mt-1 z-20 w-40 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-lg overflow-hidden">
                  {[
                    { key: "all" as const, label: "All decisions" },
                    { key: "allow" as const, label: "Allowed" },
                    { key: "deny" as const, label: "Denied" },
                    { key: "pending_approval" as const, label: "Pending" },
                  ].map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => {
                        setDecisionFilter(opt.key);
                        setFilterOpen(false);
                      }}
                      className={cn(
                        "w-full text-left px-3 py-2 text-sm transition-colors",
                        decisionFilter === opt.key
                          ? "bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white font-medium"
                          : "text-neutral-600 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <button
            type="button"
            className={cn(
              "inline-flex items-center gap-2 px-3.5 py-2 rounded-lg",
              "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
              "text-neutral-600 dark:text-neutral-300 text-sm font-medium",
              "hover:bg-neutral-50 dark:hover:bg-white/[0.06] hover:text-neutral-900 dark:hover:text-white transition-colors"
            )}
          >
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Summary strip */}
      {!loading && receipts.length > 0 && (
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-neutral-500 dark:text-neutral-400">Total</span>
            <span className="font-semibold text-neutral-900 dark:text-white">{pagination.total}</span>
          </div>
          <span className="h-4 w-px bg-neutral-200 dark:bg-neutral-700" />
          <div className="flex items-center gap-1.5 text-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-neutral-500 dark:text-neutral-400">{counts.allowed} allowed</span>
          </div>
          {counts.denied > 0 && (
            <>
              <span className="h-4 w-px bg-neutral-200 dark:bg-neutral-700" />
              <div className="flex items-center gap-1.5 text-sm">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                <span className="text-neutral-500 dark:text-neutral-400">{counts.denied} denied</span>
              </div>
            </>
          )}
          {counts.pending > 0 && (
            <>
              <span className="h-4 w-px bg-neutral-200 dark:bg-neutral-700" />
              <div className="flex items-center gap-1.5 text-sm">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                <span className="text-neutral-500 dark:text-neutral-400">{counts.pending} pending</span>
              </div>
            </>
          )}
        </div>
      )}

      {/* Error state */}
      {error && (
        <div
          className={cn(
            "rounded-xl p-4 flex items-center gap-3",
            "bg-red-500/10 border border-red-500/20"
          )}
        >
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
            <p className="text-xs text-red-500/80 mt-1">
              Make sure the backend is running and the demo tenant is set up.
            </p>
          </div>
        </div>
      )}

      {/* Loading state */}
      {loading && receipts.length === 0 && (
        <div
          className={cn(
            "rounded-xl p-12 flex flex-col items-center justify-center",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}
        >
          <Loader2 className="h-8 w-8 text-neutral-400 animate-spin" />
          <p className="mt-4 text-sm text-neutral-500">Loading receipts...</p>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && receipts.length === 0 && (
        <div
          className={cn(
            "rounded-xl p-12 flex flex-col items-center justify-center text-center",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}
        >
          <div className="h-14 w-14 rounded-2xl bg-violet-500/10 flex items-center justify-center mb-4">
            <Receipt className="h-7 w-7 text-violet-500" />
          </div>
          <h3 className="text-lg font-medium text-neutral-900 dark:text-white">
            No receipts yet
          </h3>
          <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400 max-w-sm">
            Run some demo actions to see receipts appear here. Each
            authorization request creates a signed receipt.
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
            <Zap className="h-4 w-4" />
            Go to Demo
          </Link>
        </div>
      )}

      {/* Receipts table */}
      {filteredReceipts.length > 0 && (
        <div
          className={cn(
            "rounded-xl overflow-hidden",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}
        >
          {/* Table header */}
          <div className="hidden md:grid grid-cols-[1fr_120px_80px_90px_90px_28px] gap-4 items-center px-5 py-2.5 border-b border-neutral-100 dark:border-neutral-800 text-[11px] font-medium text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
            <span>Action / Resource</span>
            <span>Agent</span>
            <span>Risk</span>
            <span>Decision</span>
            <span>Time</span>
            <span />
          </div>

          <div className="divide-y divide-neutral-100 dark:divide-white/[0.06]">
            {filteredReceipts.map((receipt) => {
              const decision = decisionConfig[receipt.decision];
              const risk = riskConfig[receipt.risk_level];
              const DecisionIcon = decision.icon;
              return (
                <Link
                  key={receipt.id}
                  href={`/app/receipts/${receipt.id}`}
                  className="group flex md:grid md:grid-cols-[1fr_120px_80px_90px_90px_28px] gap-4 items-center px-5 py-3 hover:bg-neutral-50 dark:hover:bg-white/[0.03] transition-colors"
                >
                  {/* Action / Resource */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <code className="text-sm font-medium text-neutral-900 dark:text-white bg-neutral-100 dark:bg-neutral-800 px-1.5 py-0.5 rounded font-mono">
                        {receipt.action}
                      </code>
                      <span className="text-neutral-400 dark:text-neutral-600 text-xs">
                        on
                      </span>
                      <span className="text-sm text-neutral-500 dark:text-neutral-400 font-mono truncate">
                        {receipt.resource}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1 md:hidden">
                      <span className="text-xs text-neutral-500">
                        {receipt.agent_name || "Unknown"}
                      </span>
                      <span className="text-neutral-300 dark:text-neutral-700">
                        &middot;
                      </span>
                      <span className="text-xs text-neutral-400">
                        {formatRelativeTime(receipt.created_at)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1 text-xs text-neutral-400 dark:text-neutral-500">
                      <Hash className="h-3 w-3" />
                      <span className="font-mono">
                        {receipt.id.slice(0, 8)}
                      </span>
                      {receipt.has_approval && (
                        <>
                          <span className="text-neutral-300 dark:text-neutral-700">
                            &middot;
                          </span>
                          <span className="text-amber-500 font-medium">
                            Approval
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Agent */}
                  <div className="hidden md:block text-sm text-neutral-600 dark:text-neutral-400 truncate">
                    {receipt.agent_name || "Unknown"}
                  </div>

                  {/* Risk */}
                  <div className="hidden md:block">
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-full text-xs font-medium capitalize",
                        risk.className
                      )}
                    >
                      {risk.label}
                    </span>
                  </div>

                  {/* Decision */}
                  <div className="shrink-0">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium",
                        decision.className
                      )}
                    >
                      <DecisionIcon className="h-3 w-3" />
                      {decision.label}
                    </span>
                  </div>

                  {/* Time */}
                  <div className="hidden md:block text-right">
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      {formatRelativeTime(receipt.created_at)}
                    </p>
                    <p className="text-[11px] text-neutral-400 dark:text-neutral-500">
                      {formatTime(receipt.created_at)}
                    </p>
                  </div>

                  {/* Arrow */}
                  <ChevronRight className="hidden md:block h-4 w-4 text-neutral-300 dark:text-neutral-700 group-hover:text-neutral-500 transition-colors shrink-0" />
                </Link>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="px-5 py-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
            <span className="text-sm text-neutral-500">
              {pagination.offset + 1}&ndash;
              {Math.min(
                pagination.offset + receipts.length,
                pagination.total
              )}{" "}
              of {pagination.total}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-xs text-neutral-400 dark:text-neutral-500">
                Page {currentPage} of {totalPages}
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
                  disabled={
                    pagination.offset + pagination.limit >= pagination.total ||
                    loading
                  }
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
        </div>
      )}

      {/* Filtered empty */}
      {receipts.length > 0 && filteredReceipts.length === 0 && (
        <div className={cn(
          "rounded-xl p-8 text-center",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}>
          <Filter className="h-8 w-8 text-neutral-300 dark:text-neutral-700 mx-auto" />
          <p className="mt-3 text-sm font-medium text-neutral-700 dark:text-neutral-300">
            No receipts match this filter
          </p>
          <button
            type="button"
            onClick={() => setDecisionFilter("all")}
            className="mt-2 text-sm text-accent hover:text-accent/80 transition-colors"
          >
            Clear filter
          </button>
        </div>
      )}
    </div>
  );
}
