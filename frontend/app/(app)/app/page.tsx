"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import {
  Bot,
  FileText,
  Receipt,
  TrendingUp,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowUpRight,
  Loader2,
  AlertCircle,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const ADMIN_KEY = process.env.NEXT_PUBLIC_ADMIN_KEY || "dev-admin-key-change-me";

interface StatsData {
  total_receipts: number;
  receipts_24h: number;
  pending_approvals: number;
  approval_rate: string;
  by_decision: {
    allow: number;
    deny: number;
    pending_approval: number;
  };
}

interface ActivityItem {
  id: string;
  action: string;
  resource: string;
  agent_name: string;
  decision: "allow" | "deny" | "pending_approval";
  risk_level: string;
  time: string;
  created_at: string;
}

const statusConfig = {
  allow: {
    label: "Allowed",
    icon: CheckCircle2,
    className: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
  },
  pending_approval: {
    label: "Pending",
    icon: Clock,
    className: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
  },
  deny: {
    label: "Denied",
    icon: XCircle,
    className: "text-red-600 dark:text-red-400 bg-red-500/10",
  },
} as const;

function StatsCard({
  label,
  value,
  change,
  icon: Icon,
  isLoading,
}: {
  label: string;
  value: string;
  change: string;
  icon: typeof Bot;
  isLoading?: boolean;
}) {
  return (
    <div
      className={cn(
        "group rounded-xl p-5",
        "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
        "hover:border-neutral-300 dark:hover:border-neutral-700",
        "transition-all duration-200"
      )}
    >
      <div className="flex items-center justify-between">
        <div className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-800">
          <Icon className="h-4 w-4 text-neutral-700 dark:text-white" />
        </div>
        <ArrowUpRight className="h-4 w-4 text-neutral-300 dark:text-neutral-600 group-hover:text-neutral-400 transition-colors" />
      </div>
      <div className="mt-4">
        {isLoading ? (
          <div className="h-8 w-16 bg-neutral-100 dark:bg-neutral-800 rounded animate-pulse" />
        ) : (
          <p className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight">
            {value}
          </p>
        )}
        <p className="text-sm text-neutral-500 mt-0.5">{label}</p>
      </div>
      {isLoading ? (
        <div className="mt-3 h-4 w-24 bg-neutral-100 dark:bg-neutral-800 rounded animate-pulse" />
      ) : (
        <p className="mt-3 text-xs text-neutral-400 dark:text-neutral-500">{change}</p>
      )}
    </div>
  );
}

function ActivitySkeleton() {
  return (
    <div className="px-5 py-4 flex items-center gap-4 animate-pulse">
      <div className="w-10 h-10 rounded-lg bg-neutral-100 dark:bg-neutral-800" />
      <div className="flex-1">
        <div className="h-4 w-32 bg-neutral-100 dark:bg-neutral-800 rounded mb-2" />
        <div className="h-3 w-24 bg-neutral-100 dark:bg-neutral-800 rounded" />
      </div>
      <div className="h-6 w-16 bg-neutral-100 dark:bg-neutral-800 rounded" />
    </div>
  );
}

export default function OverviewPage() {
  const [stats, setStats] = React.useState<StatsData | null>(null);
  const [activity, setActivity] = React.useState<ActivityItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch(`${API_URL}/internal/demo/stats`, {
          headers: {
            "X-Admin-Key": ADMIN_KEY,
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch stats: ${response.status}`);
        }

        const data = await response.json();
        setStats(data.stats);
        setActivity(data.recent_activity || []);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch stats");
        // Use fallback data
        setStats(null);
        setActivity([]);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();

    // Refresh every 30 seconds
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  // Build stats cards from real data
  const statsCards = [
    {
      label: "Total Receipts",
      value: stats ? stats.total_receipts.toLocaleString() : "—",
      change: stats
        ? `${stats.by_decision.allow} allowed, ${stats.by_decision.deny} denied`
        : "Loading...",
      icon: Receipt,
    },
    {
      label: "Receipts (24h)",
      value: stats ? stats.receipts_24h.toLocaleString() : "—",
      change: stats ? "In the last 24 hours" : "Loading...",
      icon: TrendingUp,
    },
    {
      label: "Pending Approvals",
      value: stats ? stats.pending_approvals.toLocaleString() : "—",
      change: stats
        ? stats.pending_approvals > 0
          ? "Awaiting decision"
          : "All clear"
        : "Loading...",
      icon: Clock,
    },
    {
      label: "Approval Rate",
      value: stats ? stats.approval_rate : "—",
      change: stats ? "Allow vs Deny ratio" : "Loading...",
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight">
          Overview
        </h1>
        <p className="mt-1 text-neutral-500 dark:text-neutral-400">
          Monitor your AI agent activity and authorization metrics.
        </p>
      </div>

      {/* Error banner */}
      {error && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium">Unable to load live data</p>
            <p className="text-xs mt-0.5 opacity-80">
              Make sure the backend is running and demo is set up. Go to{" "}
              <Link href="/app/demo" className="underline hover:no-underline">
                Demo Mode
              </Link>{" "}
              to configure.
            </p>
          </div>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statsCards.map(({ label, value, change, icon }) => (
          <StatsCard
            key={label}
            label={label}
            value={value}
            change={change}
            icon={icon}
            isLoading={loading}
          />
        ))}
      </div>

      {/* Recent activity */}
      <div
        className={cn(
          "rounded-xl overflow-hidden",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
          <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
            Recent Activity
          </h2>
          <p className="text-sm text-neutral-500 mt-0.5">
            Latest agent authorization requests and decisions.
          </p>
        </div>
        <div className="divide-y divide-neutral-100 dark:divide-white/[0.06]">
          {loading ? (
            // Loading skeleton
            <>
              <ActivitySkeleton />
              <ActivitySkeleton />
              <ActivitySkeleton />
              <ActivitySkeleton />
            </>
          ) : activity.length === 0 ? (
            // Empty state
            <div className="px-5 py-12 text-center">
              <Receipt className="h-12 w-12 text-neutral-300 dark:text-neutral-700 mx-auto" />
              <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
                No activity yet
              </p>
              <p className="mt-1 text-xs text-neutral-400 dark:text-neutral-500">
                Run some demo scenarios to see receipts here
              </p>
              <Link
                href="/app/demo"
                className={cn(
                  "inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-lg",
                  "bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white",
                  "text-sm font-medium hover:bg-neutral-200 dark:hover:bg-neutral-700",
                  "transition-colors"
                )}
              >
                Go to Demo Mode
              </Link>
            </div>
          ) : (
            // Activity list
            activity.map((item) => {
              const status = statusConfig[item.decision];
              const StatusIcon = status.icon;
              return (
                <Link
                  key={item.id}
                  href={`/app/receipts/${item.id}`}
                  className="px-5 py-4 flex items-center gap-4 hover:bg-neutral-50 dark:hover:bg-white/[0.03] transition-colors"
                >
                  <div className={cn("p-2 rounded-lg", status.className)}>
                    <StatusIcon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <code className="text-sm font-medium text-neutral-900 dark:text-white">
                        {item.action}
                      </code>
                      <span className="text-neutral-400 dark:text-neutral-600">on</span>
                      <code className="text-sm text-neutral-500 dark:text-neutral-400 truncate">
                        {item.resource}
                      </code>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-neutral-400 dark:text-neutral-500">
                        by {item.agent_name}
                      </span>
                      <span className="text-neutral-300 dark:text-neutral-700">&middot;</span>
                      <span className="text-xs text-neutral-400 dark:text-neutral-600">
                        {item.time}
                      </span>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "px-2.5 py-1 rounded-md text-xs font-medium",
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
        {activity.length > 0 && (
          <div className="px-5 py-3 border-t border-neutral-200 dark:border-neutral-800">
            <Link
              href="/app/receipts"
              className="text-sm text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
            >
              View all activity
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
