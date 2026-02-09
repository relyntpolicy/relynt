"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { cn } from "@/lib/cn";
import { useAppAuth } from "../../auth-context";
import {
  ArrowLeft,
  Bot,
  Settings,
  Code2,
  Loader2,
} from "lucide-react";
import { AgentContext, type AgentData } from "./agent-context";

import { API_URL } from "@/lib/api-url";

const TABS = [
  { label: "Overview", href: "", icon: Settings },
  { label: "Integration", href: "/integration", icon: Code2 },
] as const;

export default function AgentDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const pathname = usePathname();
  const agentId = params.id as string;

  const [agent, setAgent] = React.useState<AgentData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const { getDashboardHeaders, onUnauthorized } = useAppAuth();

  const fetchAgent = React.useCallback(async () => {
    const headers = getDashboardHeaders();
    if (!headers.Authorization) {
      setLoading(false);
      return;
    }
    try {
      const response = await fetch(
        `${API_URL}/v1/dashboard/agents/${agentId}`,
        { headers }
      );

      if (response.status === 401) {
        onUnauthorized();
        return;
      }
      if (!response.ok) {
        if (response.status === 404) throw new Error("Agent not found");
        throw new Error(`Failed to fetch agent: ${response.status}`);
      }

      const data = await response.json();
      setAgent(data.agent);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch agent");
    } finally {
      setLoading(false);
    }
  }, [agentId, getDashboardHeaders, onUnauthorized]);

  React.useEffect(() => {
    fetchAgent();
  }, [fetchAgent]);

  const basePath = `/app/agents/${agentId}`;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-8 w-8 text-neutral-400 animate-spin" />
        <p className="mt-4 text-sm text-neutral-500">Loading agent...</p>
      </div>
    );
  }

  if (error || !agent) {
    return (
      <div className="space-y-6">
        <Link
          href="/app/agents"
          className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Agents
        </Link>
        <div
          className={cn(
            "rounded-xl p-8 flex flex-col items-center",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}
        >
          <Bot className="h-12 w-12 text-neutral-300 dark:text-neutral-700" />
          <h2 className="mt-4 text-lg font-medium text-neutral-900 dark:text-white">
            {error || "Agent not found"}
          </h2>
          <p className="mt-2 text-sm text-neutral-500">
            The agent may not exist or the backend may not be running.
          </p>
        </div>
      </div>
    );
  }

  return (
    <AgentContext.Provider value={{ agent, loading, error, refetch: fetchAgent }}>
      <div className="space-y-6">
        {/* Back link */}
        <Link
          href="/app/agents"
          className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Agents
        </Link>

        {/* Agent header */}
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-neutral-100 dark:bg-neutral-800">
            <Bot className="h-6 w-6 text-neutral-700 dark:text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight truncate">
                {agent.name}
              </h1>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium",
                  agent.is_active
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "bg-neutral-100 dark:bg-neutral-800 text-neutral-500"
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    agent.is_active ? "bg-emerald-500" : "bg-neutral-400"
                  )}
                />
                {agent.is_active ? "Active" : "Inactive"}
              </span>
            </div>
            {agent.description && (
              <p className="mt-1 text-neutral-500 dark:text-neutral-400">
                {agent.description}
              </p>
            )}
          </div>
        </div>

        {/* Tab navigation */}
        <div className="border-b border-neutral-200 dark:border-neutral-800">
          <nav className="flex gap-0 -mb-px">
            {TABS.map(({ label, href, icon: Icon }) => {
              const tabPath = `${basePath}${href}`;
              const isActive =
                href === ""
                  ? pathname === basePath
                  : pathname.startsWith(tabPath);

              return (
                <Link
                  key={label}
                  href={tabPath}
                  className={cn(
                    "inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors",
                    isActive
                      ? "border-neutral-900 dark:border-white text-neutral-900 dark:text-white"
                      : "border-transparent text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:border-neutral-300 dark:hover:border-neutral-600"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Tab content */}
        {children}
      </div>
    </AgentContext.Provider>
  );
}
