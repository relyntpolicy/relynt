"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { useAppAuth } from "../auth-context";
import {
  MoreHorizontal,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Shield,
  ChevronRight,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { API_URL } from "@/lib/api-url";

type PolicyStatus = "active" | "draft" | "deprecated";

interface PolicyRow {
  id: string;
  name: string;
  description: string | null;
  version: string;
  status: PolicyStatus;
  rules: number;
  lastModified: string;
}

function formatLastModified(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / 86400000);
  const diffWeeks = Math.floor(diffDays / 7);
  if (diffDays < 1) return "today";
  if (diffDays === 1) return "yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffWeeks === 1) return "1 week ago";
  if (diffWeeks < 4) return `${diffWeeks} weeks ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const statusConfig: Record<
  PolicyStatus,
  { label: string; icon: typeof CheckCircle2; className: string }
> = {
  active: {
    label: "Active",
    icon: CheckCircle2,
    className: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
  },
  draft: {
    label: "Draft",
    icon: Clock,
    className: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
  },
  deprecated: {
    label: "Deprecated",
    icon: AlertTriangle,
    className: "text-neutral-500 bg-neutral-500/10",
  },
};

interface ApiPolicy {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  active_version: number | null;
  latest_version: number | null;
  version_count: number;
}

export default function PoliciesPage() {
  const { getDashboardHeaders, onUnauthorized } = useAppAuth();
  const [policies, setPolicies] = React.useState<PolicyRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const headers = getDashboardHeaders();
    if (!headers.Authorization) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch(`${API_URL}/v1/dashboard/policies?limit=50&offset=0`, { headers })
      .then((res) => {
        if (res.status === 401) {
          onUnauthorized();
          return null;
        }
        if (!res.ok) throw new Error(`Failed to fetch policies: ${res.status}`);
        return res.json();
      })
      .then((data: { policies: ApiPolicy[] } | null) => {
        if (cancelled || data == null) return;
        const rows: PolicyRow[] = data.policies.map((p) => {
          const ver = p.active_version ?? p.latest_version;
          const status: PolicyStatus = p.is_active
            ? "active"
            : (p.version_count > 0 ? "draft" : "deprecated");
          return {
            id: p.id,
            name: p.name,
            description: p.description,
            version: ver != null ? `v${ver}` : "—",
            status,
            rules: p.version_count,
            lastModified: formatLastModified(p.updated_at),
          };
        });
        setPolicies(rows);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load policies");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [getDashboardHeaders, onUnauthorized]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight">
            Policies
          </h1>
          <p className="mt-1 text-neutral-500 dark:text-neutral-400">
            Define and manage authorization rules for agent actions.
          </p>
        </div>
        <Link
          href="/app/policies/new"
          className={cn(
            "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg",
            "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium text-sm",
            "hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/50 focus-visible:ring-offset-2"
          )}
        >
          <Plus className="h-4 w-4" />
          Create Policy
        </Link>
      </div>

      {error && (
        <div
          className={cn(
            "flex items-center gap-2 px-4 py-3 rounded-lg",
            "bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20"
          )}
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center py-16 text-neutral-500">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      )}

      {!loading && !error && (
        <div
          className={cn(
            "rounded-xl overflow-hidden",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}
        >
          {policies.length === 0 ? (
            <div className="px-5 py-12 text-center text-neutral-500 dark:text-neutral-400">
              <Shield className="h-10 w-10 mx-auto mb-3 opacity-50" />
              <p className="font-medium">No policies yet</p>
              <p className="text-sm mt-1">Create a policy to define authorization rules for your agents.</p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-100 dark:divide-white/[0.06]">
              {policies.map((policy) => {
                const status = statusConfig[policy.status];
                const StatusIcon = status.icon;
                return (
                  <Link
                    key={policy.id}
                    href={`/app/policies/${policy.id}`}
                    className="px-5 py-4 flex items-center gap-4 hover:bg-neutral-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer group"
                  >
                    <div className="p-2.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 shrink-0">
                      <Shield className="h-5 w-5 text-neutral-700 dark:text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-neutral-900 dark:text-white">
                          {policy.name}
                        </h3>
                        <code className="text-xs text-neutral-500 dark:text-neutral-600 bg-neutral-100 dark:bg-neutral-900 px-1.5 py-0.5 rounded font-mono">
                          {policy.version}
                        </code>
                      </div>
                      <p className="text-sm text-neutral-500 mt-0.5 truncate">
                        {policy.description ?? "—"}
                      </p>
                    </div>
                    <div className="hidden sm:flex items-center gap-6 shrink-0">
                      <div className="text-right">
                        <p className="text-sm font-medium text-neutral-900 dark:text-white">{policy.rules}</p>
                        <p className="text-xs text-neutral-500 dark:text-neutral-600">versions</p>
                      </div>
                      <div className="text-right min-w-[80px]">
                        <p className="text-xs text-neutral-500">{policy.lastModified}</p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium shrink-0",
                        status.className
                      )}
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      {status.label}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        className={cn(
                          "p-1.5 rounded-lg text-neutral-400 dark:text-neutral-600",
                          "hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-white/[0.06] transition-colors",
                          "opacity-0 group-hover:opacity-100 focus:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/50"
                        )}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                      <ChevronRight className="h-4 w-4 text-neutral-300 dark:text-neutral-700 group-hover:text-neutral-500 transition-colors" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
