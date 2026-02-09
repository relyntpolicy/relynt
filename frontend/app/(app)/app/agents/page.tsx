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
  },
  inactive: {
    label: "Inactive",
    dotColor: "bg-neutral-400 dark:bg-neutral-600",
    textColor: "text-neutral-500",
  },
} as const;

function AgentCardSkeleton() {
  return (
    <div
      className={cn(
        "rounded-xl p-5 animate-pulse",
        "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
      )}
    >
      <div className="flex items-start gap-3">
        <div className="p-2.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 w-10 h-10" />
        <div className="flex-1">
          <div className="h-5 w-32 bg-neutral-100 dark:bg-neutral-800 rounded" />
          <div className="h-3 w-16 bg-neutral-100 dark:bg-neutral-800 rounded mt-2" />
        </div>
      </div>
      <div className="h-4 w-full bg-neutral-100 dark:bg-neutral-800 rounded mt-4" />
      <div className="h-4 w-2/3 bg-neutral-100 dark:bg-neutral-800 rounded mt-2" />
    </div>
  );
}

export default function AgentsPage() {
  const [agents, setAgents] = React.useState<Agent[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const { getDashboardHeaders, onUnauthorized } = useAppAuth();

  React.useEffect(() => {
    async function fetchAgents() {
      const headers = getDashboardHeaders();
      if (!headers.Authorization) {
        setLoading(false);
        return;
      }
      try {
        const response = await fetch(`${API_URL}/v1/dashboard/agents?limit=50&offset=0`, {
          headers,
        });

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

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight">
            Agents
          </h1>
          <p className="mt-1 text-neutral-500 dark:text-neutral-400">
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

      {/* Error banner */}
      {error && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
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
        ) : agents.length === 0 && !error ? (
          <div className="col-span-full text-center py-12">
            <Bot className="h-12 w-12 text-neutral-300 dark:text-neutral-700 mx-auto" />
            <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
              No agents registered yet
            </p>
            <p className="mt-1 text-xs text-neutral-400 dark:text-neutral-500">
              Run the demo setup to create a sample agent, or register a new one.
            </p>
          </div>
        ) : (
          agents.map((agent) => {
            const status = agent.is_active
              ? statusConfig.active
              : statusConfig.inactive;
            return (
              <Link
                key={agent.id}
                href={`/app/agents/${agent.id}`}
                className={cn(
                  "group rounded-xl p-5",
                  "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
                  "hover:border-neutral-300 dark:hover:border-neutral-700",
                  "transition-all duration-200"
                )}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-lg bg-neutral-100 dark:bg-neutral-800">
                    <Bot className="h-5 w-5 text-neutral-700 dark:text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-neutral-900 dark:text-white truncate">
                      {agent.name}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          status.dotColor
                        )}
                      />
                      <span
                        className={cn("text-xs font-medium", status.textColor)}
                      >
                        {status.label}
                      </span>
                    </div>
                  </div>
                </div>

                {agent.description && (
                  <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400 line-clamp-2">
                    {agent.description}
                  </p>
                )}

                <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-800">
                  <div className="flex items-center gap-1.5">
                    <Activity className="h-3.5 w-3.5 text-neutral-400 dark:text-neutral-600" />
                    <code className="text-xs text-neutral-400 dark:text-neutral-500 font-mono truncate">
                      {agent.id}
                    </code>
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
