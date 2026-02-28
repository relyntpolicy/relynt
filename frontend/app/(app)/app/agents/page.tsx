"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { useAppAuth } from "../auth-context";
import {
  Bot,
  Plus,
  Activity,
  Loader2,
  AlertCircle,
  ArrowRight,
  Search,
  Zap,
} from "lucide-react";

import { API_URL } from "@/lib/api-url";

interface Agent {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

const statusConfig = {
  active: {
    label: "Active",
    dotColor: "bg-emerald-500",
    textColor: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-50 dark:bg-emerald-400/10",
  },
  inactive: {
    label: "Inactive",
    dotColor: "bg-neutral-400 dark:bg-neutral-600",
    textColor: "text-neutral-500",
    bgColor: "bg-neutral-100 dark:bg-neutral-800",
  },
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

function AgentCardSkeleton() {
  return (
    <div
      className={cn(
        "rounded-xl animate-pulse overflow-hidden",
        "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
      )}
    >
      <div className="h-1 bg-neutral-100 dark:bg-neutral-800" />
      <div className="p-5">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-lg bg-neutral-100 dark:bg-neutral-800" />
          <div className="flex-1 space-y-2">
            <div className="h-5 w-32 bg-neutral-100 dark:bg-neutral-800 rounded" />
            <div className="h-3 w-16 bg-neutral-100 dark:bg-neutral-800 rounded" />
          </div>
        </div>
        <div className="h-4 w-full bg-neutral-100 dark:bg-neutral-800 rounded mt-4" />
      </div>
    </div>
  );
}

export default function AgentsPage() {
  const [agents, setAgents] = React.useState<Agent[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState("");

  const { getDashboardHeaders, onUnauthorized } = useAppAuth();

  React.useEffect(() => {
    async function fetchAgents() {
      const headers = getDashboardHeaders();
      if (!headers.Authorization) {
        setLoading(false);
        return;
      }
      try {
        const response = await fetch(
          `${API_URL}/v1/dashboard/agents?limit=50&offset=0`,
          { headers }
        );

        if (response.status === 401) {
          onUnauthorized();
          return;
        }
        if (!response.ok) {
          throw new Error(`Failed to fetch agents: ${response.status}`);
        }

        const data = await response.json();
        setAgents(data.agents ?? []);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch agents");
      } finally {
        setLoading(false);
      }
    }

    fetchAgents();
  }, [getDashboardHeaders, onUnauthorized]);

  const activeCount = agents.filter((a) => a.is_active).length;
  const inactiveCount = agents.length - activeCount;

  const filteredAgents = search
    ? agents.filter(
        (a) =>
          a.name.toLowerCase().includes(search.toLowerCase()) ||
          a.id.toLowerCase().includes(search.toLowerCase())
      )
    : agents;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight">
            Agents
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            Manage and monitor your registered AI agents.
          </p>
        </div>
        <Link
          href="/app/agents/new"
          className={cn(
            "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg",
            "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium text-sm",
            "hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/50 focus-visible:ring-offset-2"
          )}
        >
          <Plus className="h-4 w-4" />
          Register Agent
        </Link>
      </div>

      {/* Summary strip + search */}
      {!loading && agents.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-neutral-500 dark:text-neutral-400">Total</span>
              <span className="font-semibold text-neutral-900 dark:text-white">{agents.length}</span>
            </div>
            <span className="h-4 w-px bg-neutral-200 dark:bg-neutral-700" />
            <div className="flex items-center gap-1.5 text-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-neutral-500 dark:text-neutral-400">{activeCount} active</span>
            </div>
            {inactiveCount > 0 && (
              <>
                <span className="h-4 w-px bg-neutral-200 dark:bg-neutral-700" />
                <div className="flex items-center gap-1.5 text-sm">
                  <span className="h-2 w-2 rounded-full bg-neutral-400" />
                  <span className="text-neutral-500 dark:text-neutral-400">{inactiveCount} inactive</span>
                </div>
              </>
            )}
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search agents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={cn(
                "w-full sm:w-64 pl-9 pr-3 py-2 rounded-lg text-sm",
                "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
                "text-neutral-900 dark:text-white placeholder:text-neutral-400",
                "focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent/50",
                "transition-colors"
              )}
            />
          </div>
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium">Unable to load agents</p>
            <p className="text-xs mt-0.5 opacity-80">
              Make sure the backend is running and demo is set up.
            </p>
          </div>
        </div>
      )}

      {/* Agents grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {loading ? (
          <>
            <AgentCardSkeleton />
            <AgentCardSkeleton />
            <AgentCardSkeleton />
          </>
        ) : filteredAgents.length === 0 && !error ? (
          agents.length === 0 ? (
            /* True empty state */
            <div className="col-span-full">
              <div className={cn(
                "rounded-xl p-12 flex flex-col items-center justify-center text-center",
                "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
              )}>
                <div className="h-14 w-14 rounded-2xl bg-accent/10 flex items-center justify-center mb-4">
                  <Bot className="h-7 w-7 text-accent" />
                </div>
                <h3 className="text-lg font-medium text-neutral-900 dark:text-white">
                  No agents registered
                </h3>
                <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400 max-w-sm">
                  Register your first AI agent to start controlling its write actions through policies.
                </p>
                <div className="flex items-center gap-3 mt-6">
                  <Link
                    href="/app/agents/new"
                    className={cn(
                      "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg",
                      "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900",
                      "text-sm font-medium hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors"
                    )}
                  >
                    <Plus className="h-4 w-4" />
                    Register Agent
                  </Link>
                  <Link
                    href="/app/demo"
                    className={cn(
                      "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg",
                      "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
                      "text-sm font-medium text-neutral-600 dark:text-neutral-300",
                      "hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                    )}
                  >
                    <Zap className="h-4 w-4" />
                    Run Demo
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            /* Search no results */
            <div className="col-span-full text-center py-12">
              <Search className="h-10 w-10 text-neutral-300 dark:text-neutral-700 mx-auto" />
              <p className="mt-3 text-sm font-medium text-neutral-700 dark:text-neutral-300">
                No agents match &ldquo;{search}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-2 text-sm text-accent hover:text-accent/80 transition-colors"
              >
                Clear search
              </button>
            </div>
          )
        ) : (
          filteredAgents.map((agent) => {
            const status = agent.is_active
              ? statusConfig.active
              : statusConfig.inactive;
            return (
              <Link
                key={agent.id}
                href={`/app/agents/${agent.id}`}
                className={cn(
                  "group rounded-xl overflow-hidden",
                  "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
                  "hover:border-neutral-300 dark:hover:border-neutral-700 hover:shadow-md",
                  "transition-all duration-200"
                )}
              >
                <div className={cn(
                  "h-1 bg-gradient-to-r",
                  agent.is_active
                    ? "from-accent to-accent/60"
                    : "from-neutral-300 dark:from-neutral-700 to-neutral-200 dark:to-neutral-800"
                )} />
                <div className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className={cn(
                        "h-10 w-10 rounded-lg flex items-center justify-center shrink-0",
                        agent.is_active ? "bg-accent/10" : "bg-neutral-100 dark:bg-neutral-800"
                      )}>
                        <Bot className={cn(
                          "h-5 w-5",
                          agent.is_active ? "text-accent" : "text-neutral-500 dark:text-neutral-400"
                        )} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-neutral-900 dark:text-white truncate">
                          {agent.name}
                        </h3>
                        <div className={cn(
                          "inline-flex items-center gap-1.5 mt-1 px-2 py-0.5 rounded-full text-xs font-medium",
                          status.bgColor, status.textColor
                        )}>
                          <span className={cn("h-1.5 w-1.5 rounded-full", status.dotColor)} />
                          {status.label}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-neutral-300 dark:text-neutral-600 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                  </div>

                  {agent.description && (
                    <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400 line-clamp-2">
                      {agent.description}
                    </p>
                  )}

                  <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Activity className="h-3.5 w-3.5 text-neutral-400 dark:text-neutral-600" />
                      <code className="text-[11px] text-neutral-400 dark:text-neutral-500 font-mono truncate">
                        {agent.id.slice(0, 12)}...
                      </code>
                    </div>
                    <span className="text-[11px] text-neutral-400 dark:text-neutral-500">
                      {formatRelativeTime(agent.updated_at)}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
