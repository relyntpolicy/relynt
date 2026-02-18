"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { useAppAuth } from "./auth-context";
import {
  Bot,
  FileText,
  Receipt,
  TrendingUp,
  CheckCircle2,
  Clock,
  XCircle,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { API_URL } from "@/lib/api-url";

interface Summary {
  active_agents: number;
  active_policies: number;
  total_receipts: number;
  pending_approvals: number;
  active_connectors: number;
  receipts_last_24h: number;
}

interface ActivityItem {
  id: string;
  action: string;
  resource: string;
  agent_name: string | null;
  decision: string;
  created_at: string;
}

const statusConfig: Record<string, { label: string; icon: typeof CheckCircle2; className: string }> = {
  allow: {
    label: "Approved",
    icon: CheckCircle2,
    className: "text-accent bg-accent/10",
  },
  pending_approval: {
    label: "Pending",
    icon: Clock,
    className: "text-amber-400 bg-amber-400/10",
  },
  deny: {
    label: "Denied",
    icon: XCircle,
    className: "text-destructive bg-destructive/10",
  },
};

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
  return date.toLocaleDateString();
}

const STATS_CONFIG = [
  { key: "active_agents" as const, label: "Total Agents", icon: Bot, changeKey: null },
  { key: "active_policies" as const, label: "Active Policies", icon: FileText, changeKey: null },
  { key: "receipts_last_24h" as const, label: "Receipts (24h)", icon: Receipt, changeKey: "total_receipts" as const },
  { key: "pending_approvals" as const, label: "Pending Approvals", icon: TrendingUp, changeKey: null },
] as const;

export default function DashboardOverviewPage() {
  const { getDashboardHeaders, onUnauthorized } = useAppAuth();
  const [summary, setSummary] = React.useState<Summary | null>(null);
  const [activity, setActivity] = React.useState<ActivityItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    async function fetchData() {
      const headers = getDashboardHeaders();
      if (!headers.Authorization) {
        setLoading(false);
        return;
      }
      try {
        const [summaryRes, receiptsRes] = await Promise.all([
          fetch(`${API_URL}/v1/dashboard`, { headers }),
          fetch(`${API_URL}/v1/dashboard/receipts?limit=5&offset=0`, { headers }),
        ]);

        if (summaryRes.status === 401 || receiptsRes.status === 401) {
          onUnauthorized();
          return;
        }
        if (!summaryRes.ok) throw new Error(`Failed to fetch summary: ${summaryRes.status}`);
        const summaryData = await summaryRes.json();
        setSummary(summaryData.summary ?? null);

        if (receiptsRes.ok) {
          const receiptsData = await receiptsRes.json();
          const list = receiptsData.receipts ?? [];
          setActivity(
            list.map((r: { id: string; action: string; resource: string; agent_name: string | null; decision: string; created_at: string }) => ({
              id: r.id,
              action: r.action,
              resource: r.resource,
              agent_name: r.agent_name,
              decision: r.decision,
              created_at: r.created_at,
            }))
          );
        }
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [getDashboardHeaders, onUnauthorized]);

  if (loading && !summary) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-8 w-8 text-neutral-400 animate-spin" />
        <p className="mt-4 text-sm text-neutral-500">Loading overview...</p>
      </div>
    );
  }

  if (error && !summary) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white">Overview</h1>
          <p className="mt-1 text-neutral-500 dark:text-neutral-400">Monitor your AI agent activity and authorization metrics.</p>
        </div>
        <div className="rounded-xl p-6 bg-red-500/10 border border-red-500/20 flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
        </div>
      </div>
    );
  }

  const s = summary ?? {
    active_agents: 0,
    active_policies: 0,
    total_receipts: 0,
    pending_approvals: 0,
    active_connectors: 0,
    receipts_last_24h: 0,
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight">Overview</h1>
        <p className="mt-1 text-neutral-500 dark:text-neutral-400">
          Monitor your AI agent activity and authorization metrics.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATS_CONFIG.map(({ key, label, icon: Icon, changeKey }) => (
          <div
            key={key}
            className={cn(
              "rounded-2xl p-5",
              "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
              "hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
            )}
          >
            <div className="flex items-start justify-between">
              <div className="p-2 rounded-xl bg-accent/10">
                <Icon className="h-5 w-5 text-accent" />
              </div>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-semibold text-neutral-900 dark:text-white">{String(s[key] ?? 0)}</p>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">{label}</p>
            </div>
            {changeKey && s[changeKey] !== undefined && (
              <p className="mt-2 text-xs text-neutral-400 dark:text-neutral-500">
                {s.total_receipts} total receipts
              </p>
            )}
          </div>
        ))}
      </div>

      <div
        className={cn(
          "rounded-2xl",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
          <h2 className="text-lg font-medium text-neutral-900 dark:text-white">Recent Activity</h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Latest agent authorization requests and decisions.
          </p>
        </div>
        <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
          {activity.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-neutral-500 dark:text-neutral-400">
              No recent activity. Run a test request from an agent Integration page.
            </div>
          ) : (
            activity.map((item) => {
              const status = statusConfig[item.decision] ?? statusConfig.allow;
              const StatusIcon = status.icon;
              return (
                <Link
                  key={item.id}
                  href={`/app/receipts/${item.id}`}
                  className="flex items-center gap-4 px-5 py-4 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
                >
                  <div className={cn("p-2 rounded-xl", status.className)}>
                    <StatusIcon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm text-neutral-900 dark:text-white">
                        {item.action}
                      </span>
                      <span className="text-neutral-500">on</span>
                      <span className="font-mono text-sm text-neutral-500 dark:text-neutral-400 truncate">
                        {item.resource}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-neutral-500 dark:text-neutral-400">
                        by {item.agent_name ?? "agent"}
                      </span>
                      <span className="text-neutral-400">·</span>
                      <span className="text-xs text-neutral-500 dark:text-neutral-400">
                        {formatRelativeTime(item.created_at)}
                      </span>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "px-2.5 py-1 rounded-full text-xs font-medium",
                      status.className
                    )}
                  >
                    {status.label}
                  </span>
                </Link>
              );
            })
          )}
        </div>
        <div className="px-5 py-3 border-t border-neutral-200 dark:border-neutral-800">
          <Link
            href="/app/receipts"
            className="text-sm text-accent hover:text-accent/80 transition-colors font-medium"
          >
            View all activity
          </Link>
        </div>
      </div>
    </div>
  );
}
