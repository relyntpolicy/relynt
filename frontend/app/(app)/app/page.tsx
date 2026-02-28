"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { useAppAuth } from "./auth-context";
import {
  Bot,
  Shield,
  Receipt,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertCircle,
  ArrowRight,
  Play,
  Plus,
  FileText,
  Zap,
  Activity,
  Cpu,
  Wifi,
} from "lucide-react";

import { API_URL } from "@/lib/api-url";

/* ── types ── */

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

/* ── decision config ── */

const statusConfig: Record<
  string,
  { label: string; icon: typeof CheckCircle2; className: string }
> = {
  allow: {
    label: "Allowed",
    icon: CheckCircle2,
    className: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-400/10",
  },
  pending_approval: {
    label: "Pending",
    icon: Clock,
    className: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-400/10",
  },
  deny: {
    label: "Denied",
    icon: XCircle,
    className: "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-400/10",
  },
};

/* ── helpers ── */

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

/* ── donut chart — real data ── */

function DonutChart({
  segments,
  size = 96,
  strokeWidth = 8,
}: {
  segments: { value: number; color: string }[];
  size?: number;
  strokeWidth?: number;
}) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  let offset = 0;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="transform -rotate-90">
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        className="stroke-neutral-100 dark:stroke-neutral-800"
        strokeWidth={strokeWidth}
      />
      {total > 0 &&
        segments
          .filter((s) => s.value > 0)
          .map((seg, i) => {
            const pct = seg.value / total;
            const dash = pct * circumference;
            const gap = circumference - dash;
            const currentOffset = offset;
            offset += dash;
            return (
              <circle
                key={i}
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${dash} ${gap}`}
                strokeDashoffset={-currentOffset}
                strokeLinecap="round"
              />
            );
          })}
    </svg>
  );
}

/* ── time-aware greeting ── */

function getGreeting(hour: number): string {
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  if (hour >= 17 && hour < 21) return "Good evening";
  return "Good night";
}

/* ── live clock hook ── */

function useLiveClock() {
  const [now, setNow] = React.useState(() => new Date());

  React.useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return now;
}

/* ── uptime hook (session duration) ── */

function useUptime() {
  const startRef = React.useRef(Date.now());
  const [elapsed, setElapsed] = React.useState(0);

  React.useEffect(() => {
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startRef.current) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const h = Math.floor(elapsed / 3600);
  const m = Math.floor((elapsed % 3600) / 60);
  const s = elapsed % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/* ── techy command header ── */

function CommandHeader({ summary }: { summary: Summary | null }) {
  const now = useLiveClock();
  const uptime = useUptime();
  const greeting = getGreeting(now.getHours());

  const timeStr = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const dateStr = now.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const s = summary ?? {
    active_agents: 0,
    active_policies: 0,
    total_receipts: 0,
    pending_approvals: 0,
    active_connectors: 0,
    receipts_last_24h: 0,
  };

  return (
    <div className="rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 overflow-hidden">
      <div className="p-5">
        {/* Greeting + clock row */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight">
              {greeting}
            </h1>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-300">
              Monitor your AI agent activity and authorization metrics.
            </p>
          </div>

          <div className="shrink-0 sm:text-right flex sm:flex-col items-baseline sm:items-end gap-2 sm:gap-0">
            <span className="font-mono text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight tabular-nums leading-none">
              {timeStr}
            </span>
            <span className="text-xs text-neutral-500 dark:text-neutral-400 sm:mt-1">
              {dateStr}
            </span>
          </div>
        </div>

        {/* Telemetry strip */}
        <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-800 flex flex-wrap gap-x-5 gap-y-2 text-xs font-mono text-neutral-500 dark:text-neutral-400">
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
            </span>
            <span className="text-emerald-600 dark:text-emerald-400">Online</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Cpu className="h-3 w-3" />
            <span>{uptime}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Activity className="h-3 w-3" />
            <span>{s.receipts_last_24h} events/24h</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Bot className="h-3 w-3" />
            <span>{s.active_agents} agent{s.active_agents !== 1 ? "s" : ""}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Wifi className="h-3 w-3" />
            <span>{s.active_connectors} connector{s.active_connectors !== 1 ? "s" : ""}</span>
          </div>

          {s.pending_approvals > 0 && (
            <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
              <Zap className="h-3 w-3" />
              <span>{s.pending_approvals} pending</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── page ── */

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
          fetch(`${API_URL}/v1/dashboard/receipts?limit=10&offset=0`, { headers }),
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
        <Loader2 className="h-6 w-6 text-neutral-400 animate-spin" />
        <p className="mt-4 text-sm text-neutral-500">Loading overview...</p>
      </div>
    );
  }

  if (error && !summary) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white">Overview</h1>
        <div className="rounded-lg p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0" />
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

  const counts = activity.reduce(
    (acc, item) => {
      if (item.decision === "allow") acc.allowed++;
      else if (item.decision === "deny") acc.denied++;
      else if (item.decision === "pending_approval") acc.pending++;
      return acc;
    },
    { allowed: 0, denied: 0, pending: 0 }
  );
  const totalDecisions = counts.allowed + counts.denied + counts.pending;

  return (
    <div className="space-y-4">
      {/* ── command header ── */}
      <CommandHeader summary={summary} />

      {/* ── stat cards with colored left borders ── */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* Agents */}
        <Link
          href="/app/agents"
          className="group rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 hover:shadow-md transition-all overflow-hidden"
        >
          <div className="h-1 bg-gradient-to-r from-accent to-accent/60" />
          <div className="p-5">
            <div className="flex items-center justify-between">
              <Bot className="h-5 w-5 text-accent" />
              <ArrowRight className="h-4 w-4 text-neutral-300 dark:text-neutral-500 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
            </div>
            <p className="text-3xl font-bold text-neutral-900 dark:text-white mt-3 tracking-tight">
              {s.active_agents}
            </p>
            <p className="text-sm text-neutral-500 dark:text-neutral-300 mt-1">Active agents</p>
          </div>
        </Link>

        {/* Policies */}
        <Link
          href="/app/policies"
          className="group rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 hover:shadow-md transition-all overflow-hidden"
        >
          <div className="h-1 bg-gradient-to-r from-blue-500 to-blue-400" />
          <div className="p-5">
            <div className="flex items-center justify-between">
              <Shield className="h-5 w-5 text-blue-500" />
              <ArrowRight className="h-4 w-4 text-neutral-300 dark:text-neutral-500 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
            </div>
            <p className="text-3xl font-bold text-neutral-900 dark:text-white mt-3 tracking-tight">
              {s.active_policies}
            </p>
            <p className="text-sm text-neutral-500 dark:text-neutral-300 mt-1">Active policies</p>
          </div>
        </Link>

        {/* Receipts */}
        <Link
          href="/app/receipts"
          className="group rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 hover:shadow-md transition-all overflow-hidden"
        >
          <div className="h-1 bg-gradient-to-r from-violet-500 to-violet-400" />
          <div className="p-5">
            <div className="flex items-center justify-between">
              <Receipt className="h-5 w-5 text-violet-500" />
              <ArrowRight className="h-4 w-4 text-neutral-300 dark:text-neutral-500 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
            </div>
            <p className="text-3xl font-bold text-neutral-900 dark:text-white mt-3 tracking-tight">
              {s.total_receipts}
            </p>
            <p className="text-sm text-neutral-500 dark:text-neutral-300 mt-1">Total receipts</p>
            {s.receipts_last_24h > 0 && (
              <p className="text-xs text-violet-500 dark:text-violet-400 mt-1 font-medium">
                +{s.receipts_last_24h} today
              </p>
            )}
          </div>
        </Link>

        {/* Pending approvals */}
        <Link
          href="/app/receipts"
          className={cn(
            "group rounded-xl bg-white dark:bg-neutral-900 border hover:shadow-md transition-all overflow-hidden",
            s.pending_approvals > 0
              ? "border-amber-300 dark:border-amber-500/40"
              : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700"
          )}
        >
          <div className={cn(
            "h-1 bg-gradient-to-r",
            s.pending_approvals > 0 ? "from-amber-500 to-amber-400" : "from-neutral-300 dark:from-neutral-700 to-neutral-200 dark:to-neutral-800"
          )} />
          <div className="p-5">
            <div className="flex items-center justify-between">
              <Clock className={cn("h-5 w-5", s.pending_approvals > 0 ? "text-amber-500" : "text-neutral-400")} />
              {s.pending_approvals > 0 && (
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-60" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500" />
                </span>
              )}
            </div>
            <p className={cn(
              "text-3xl font-bold mt-3 tracking-tight",
              s.pending_approvals > 0 ? "text-amber-500" : "text-neutral-900 dark:text-white"
            )}>
              {s.pending_approvals}
            </p>
            <p className="text-sm text-neutral-500 dark:text-neutral-300 mt-1">Pending approvals</p>
            {s.pending_approvals > 0 && (
              <p className="text-xs text-amber-500 mt-1 font-medium">Needs review</p>
            )}
          </div>
        </Link>
      </div>

      {/* ── two-column: activity + insights sidebar ── */}
      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">

        {/* ── activity feed ── */}
        <div className="rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-100 dark:border-neutral-800">
            <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
              Recent activity
            </h2>
            <Link
              href="/app/receipts"
              className="text-sm text-neutral-500 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white transition-colors flex items-center gap-1"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* table header */}
          {activity.length > 0 && (
            <div className="grid grid-cols-[1fr_auto] gap-4 px-5 py-2 border-b border-neutral-100 dark:border-neutral-800 text-[11px] font-medium text-neutral-400 dark:text-neutral-400 uppercase tracking-wider">
              <span>Action</span>
              <span>Decision</span>
            </div>
          )}

          <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {activity.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800 mb-3">
                  <Receipt className="h-5 w-5 text-neutral-400 dark:text-neutral-300" />
                </div>
                <p className="text-sm font-medium text-neutral-700 dark:text-neutral-200">No activity yet</p>
                <p className="text-sm text-neutral-500 dark:text-neutral-300 mt-1 max-w-xs mx-auto">
                  Send your first agent request through the policy gateway.
                </p>
                <Link
                  href="/app/demo"
                  className="inline-flex items-center gap-2 mt-4 text-sm font-medium text-accent hover:text-accent/80 transition-colors"
                >
                  <Play className="h-4 w-4" />
                  Run the demo
                </Link>
              </div>
            ) : (
              activity.map((item) => {
                const status = statusConfig[item.decision] ?? statusConfig.allow;
                const StatusIcon = status.icon;
                return (
                  <Link
                    key={item.id}
                    href={`/app/receipts/${item.id}`}
                    className="group grid grid-cols-[1fr_auto] gap-4 items-center px-5 py-3 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-medium text-neutral-900 dark:text-white truncate">
                          {item.action}
                        </span>
                        <span className="text-neutral-300 dark:text-neutral-500 text-xs hidden sm:inline">on</span>
                        <span className="font-mono text-sm text-neutral-500 dark:text-neutral-300 truncate hidden sm:inline">
                          {item.resource}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-400 dark:text-neutral-400 mt-0.5">
                        {item.agent_name ?? "agent"} &middot; {formatRelativeTime(item.created_at)}
                      </p>
                    </div>
                    <div className={cn("flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium shrink-0", status.className)}>
                      <StatusIcon className="h-3 w-3" />
                      {status.label}
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>

        {/* ── right sidebar ── */}
        <div className="space-y-4">

          {/* decision breakdown with donut */}
          {totalDecisions > 0 && (
            <div className="rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-5">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-white mb-4">
                Decision breakdown
              </h3>
              <div className="flex items-center gap-6">
                <DonutChart
                  segments={[
                    { value: counts.allowed, color: "#10b981" },
                    { value: counts.pending, color: "#f59e0b" },
                    { value: counts.denied, color: "#ef4444" },
                  ]}
                />
                <div className="space-y-3 flex-1">
                  {[
                    { label: "Allowed", count: counts.allowed, color: "bg-emerald-500", textColor: "text-emerald-600 dark:text-emerald-400" },
                    { label: "Pending", count: counts.pending, color: "bg-amber-500", textColor: "text-amber-600 dark:text-amber-400" },
                    { label: "Denied", count: counts.denied, color: "bg-red-500", textColor: "text-red-600 dark:text-red-400" },
                  ].filter(d => d.count > 0).map((d) => (
                    <div key={d.label} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={cn("h-2.5 w-2.5 rounded-full", d.color)} />
                        <span className="text-sm text-neutral-600 dark:text-neutral-300">{d.label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={cn("text-sm font-semibold", d.textColor)}>{d.count}</span>
                        <span className="text-xs text-neutral-400 dark:text-neutral-400">
                          ({Math.round((d.count / totalDecisions) * 100)}%)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* quick actions */}
          <div className="rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-100 dark:border-neutral-800">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">Quick actions</h3>
            </div>
            <div className="p-2 space-y-0.5">
              {[
                { label: "Run demo", desc: "Test the policy engine with sample requests", href: "/app/demo", icon: Play, color: "text-accent bg-accent/10" },
                { label: "Register agent", desc: "Add a new AI agent to your organization", href: "/app/agents/new", icon: Plus, color: "text-blue-500 bg-blue-500/10" },
                { label: "Create policy", desc: "Define authorization rules for agent actions", href: "/app/policies/new", icon: FileText, color: "text-violet-500 bg-violet-500/10" },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="group flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
                  >
                    <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center shrink-0", action.color)}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-900 dark:text-white">{action.label}</p>
                      <p className="text-xs text-neutral-500 dark:text-neutral-300 line-clamp-1">{action.desc}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-neutral-300 dark:text-neutral-500 shrink-0 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* system & setup */}
          <div className="rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-5 space-y-4">
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">System</h3>
            <div className="space-y-3">
              {[
                { label: "Gateway", value: "Operational", ok: true },
                { label: "Connectors", value: `${s.active_connectors} active`, ok: s.active_connectors > 0 },
                { label: "Receipt signing", value: "Operational", ok: true },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-sm text-neutral-500 dark:text-neutral-300">{item.label}</span>
                  <div className="flex items-center gap-2">
                    <span className={cn("h-2 w-2 rounded-full", item.ok ? "bg-emerald-500" : "bg-neutral-300 dark:bg-neutral-600")} />
                    <span className={cn("text-xs font-medium", item.ok ? "text-emerald-600 dark:text-emerald-400" : "text-neutral-400")}>{item.value}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* setup checklist */}
            {(s.active_agents === 0 || s.active_policies === 0 || s.total_receipts === 0) && (
              <>
                <div className="border-t border-neutral-100 dark:border-neutral-800 pt-4">
                  <h4 className="text-xs font-semibold text-neutral-900 dark:text-white uppercase tracking-wider mb-3">
                    Setup checklist
                  </h4>
                  <div className="space-y-2">
                    {[
                      { done: s.active_agents > 0, label: "Register an agent", href: "/app/agents/new" },
                      { done: s.active_policies > 0, label: "Create a policy", href: "/app/policies/new" },
                      { done: s.total_receipts > 0, label: "Send a test request", href: "/app/demo" },
                    ].map((step) => (
                      <Link
                        key={step.label}
                        href={step.href}
                        className={cn(
                          "flex items-center gap-2.5 py-1 text-sm transition-colors",
                          step.done ? "text-neutral-400 dark:text-neutral-400" : "text-neutral-700 dark:text-neutral-200 hover:text-accent"
                        )}
                      >
                        <div className={cn(
                          "h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors",
                          step.done ? "bg-emerald-500 border-emerald-500" : "border-neutral-300 dark:border-neutral-600"
                        )}>
                          {step.done && <CheckCircle2 className="h-3 w-3 text-white" />}
                        </div>
                        <span className={step.done ? "line-through" : ""}>{step.label}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
