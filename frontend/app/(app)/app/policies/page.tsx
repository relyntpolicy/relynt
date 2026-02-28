"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { useAppAuth } from "../auth-context";
import {
  Plus,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Shield,
  ChevronRight,
  Loader2,
  AlertCircle,
  Search,
  FileText,
} from "lucide-react";

import { API_URL } from "@/lib/api-url";

type PolicyStatus = "active" | "draft" | "deprecated";

interface PolicyRow {
  id: string;
  name: string;
  description: string | null;
  version: string;
  status: PolicyStatus;
  versionCount: number;
  lastModified: string;
  lastModifiedRaw: string;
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
  { label: string; icon: typeof CheckCircle2; className: string; dotColor: string }
> = {
  active: {
    label: "Active",
    icon: CheckCircle2,
    className: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-400/10",
    dotColor: "bg-emerald-500",
  },
  draft: {
    label: "Draft",
    icon: Clock,
    className: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-400/10",
    dotColor: "bg-amber-500",
  },
  deprecated: {
    label: "Deprecated",
    icon: AlertTriangle,
    className: "text-neutral-500 bg-neutral-100 dark:bg-neutral-800",
    dotColor: "bg-neutral-400",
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
  const [search, setSearch] = React.useState("");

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
            : p.version_count > 0
              ? "draft"
              : "deprecated";
          return {
            id: p.id,
            name: p.name,
            description: p.description,
            version: ver != null ? `v${ver}` : "—",
            status,
            versionCount: p.version_count,
            lastModified: formatLastModified(p.updated_at),
            lastModifiedRaw: p.updated_at,
          };
        });
        setPolicies(rows);
      })
      .catch((err) => {
        if (!cancelled)
          setError(err instanceof Error ? err.message : "Failed to load policies");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [getDashboardHeaders, onUnauthorized]);

  const activeCount = policies.filter((p) => p.status === "active").length;
  const draftCount = policies.filter((p) => p.status === "draft").length;

  const filteredPolicies = search
    ? policies.filter(
        (p) =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          (p.description ?? "").toLowerCase().includes(search.toLowerCase())
      )
    : policies;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight">
            Policies
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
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

      {/* Summary strip + search */}
      {!loading && policies.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-neutral-500 dark:text-neutral-400">Total</span>
              <span className="font-semibold text-neutral-900 dark:text-white">{policies.length}</span>
            </div>
            <span className="h-4 w-px bg-neutral-200 dark:bg-neutral-700" />
            <div className="flex items-center gap-1.5 text-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-neutral-500 dark:text-neutral-400">{activeCount} active</span>
            </div>
            {draftCount > 0 && (
              <>
                <span className="h-4 w-px bg-neutral-200 dark:bg-neutral-700" />
                <div className="flex items-center gap-1.5 text-sm">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <span className="text-neutral-500 dark:text-neutral-400">{draftCount} draft</span>
                </div>
              </>
            )}
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search policies..."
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

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <div>
            <p className="text-sm font-medium">{error}</p>
            <p className="text-xs mt-0.5 opacity-80">Make sure the backend is running and the demo tenant is set up.</p>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className={cn(
          "rounded-xl p-12 flex flex-col items-center justify-center",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}>
          <Loader2 className="h-8 w-8 text-neutral-400 animate-spin" />
          <p className="mt-4 text-sm text-neutral-500">Loading policies...</p>
        </div>
      )}

      {/* Policy table */}
      {!loading && !error && (
        <div
          className={cn(
            "rounded-xl overflow-hidden",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}
        >
          {filteredPolicies.length === 0 ? (
            policies.length === 0 ? (
              /* True empty state */
              <div className="px-5 py-12 flex flex-col items-center justify-center text-center">
                <div className="h-14 w-14 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-4">
                  <Shield className="h-7 w-7 text-blue-500" />
                </div>
                <h3 className="text-lg font-medium text-neutral-900 dark:text-white">
                  No policies yet
                </h3>
                <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400 max-w-sm">
                  Create a policy to define authorization rules for your AI agents.
                </p>
                <div className="flex items-center gap-3 mt-6">
                  <Link
                    href="/app/policies/new"
                    className={cn(
                      "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg",
                      "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900",
                      "text-sm font-medium hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors"
                    )}
                  >
                    <Plus className="h-4 w-4" />
                    Create Policy
                  </Link>
                </div>
              </div>
            ) : (
              /* Search no results */
              <div className="px-5 py-12 text-center">
                <Search className="h-10 w-10 text-neutral-300 dark:text-neutral-700 mx-auto" />
                <p className="mt-3 text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  No policies match &ldquo;{search}&rdquo;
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
            <>
              {/* Column headers */}
              <div className="hidden sm:grid grid-cols-[1fr_80px_80px_100px_28px] gap-4 items-center px-5 py-2.5 border-b border-neutral-100 dark:border-neutral-800 text-[11px] font-medium text-neutral-400 dark:text-neutral-500 uppercase tracking-wider">
                <span>Policy</span>
                <span>Version</span>
                <span>Versions</span>
                <span>Status</span>
                <span />
              </div>
              <div className="divide-y divide-neutral-100 dark:divide-white/[0.06]">
                {filteredPolicies.map((policy) => {
                  const status = statusConfig[policy.status];
                  const StatusIcon = status.icon;
                  return (
                    <Link
                      key={policy.id}
                      href={`/app/policies/${policy.id}`}
                      className="group flex sm:grid sm:grid-cols-[1fr_80px_80px_100px_28px] gap-4 items-center px-5 py-3.5 hover:bg-neutral-50 dark:hover:bg-white/[0.03] transition-colors"
                    >
                      {/* Policy info */}
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className={cn(
                          "h-9 w-9 rounded-lg flex items-center justify-center shrink-0",
                          policy.status === "active" ? "bg-blue-500/10" : "bg-neutral-100 dark:bg-neutral-800"
                        )}>
                          <Shield className={cn(
                            "h-4 w-4",
                            policy.status === "active" ? "text-blue-500" : "text-neutral-500 dark:text-neutral-400"
                          )} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white truncate">
                            {policy.name}
                          </h3>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                            {policy.description ?? "No description"}
                            <span className="sm:hidden ml-2 text-neutral-400 dark:text-neutral-500">
                              &middot; {policy.lastModified}
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Version */}
                      <div className="hidden sm:block">
                        <code className="text-xs text-neutral-600 dark:text-neutral-300 bg-neutral-100 dark:bg-neutral-800 px-1.5 py-0.5 rounded font-mono">
                          {policy.version}
                        </code>
                      </div>

                      {/* Version count */}
                      <div className="hidden sm:flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 text-neutral-400 dark:text-neutral-500" />
                        <span className="text-sm text-neutral-600 dark:text-neutral-400">{policy.versionCount}</span>
                      </div>

                      {/* Status badge */}
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium shrink-0 w-fit",
                          status.className
                        )}
                      >
                        <StatusIcon className="h-3 w-3" />
                        {status.label}
                      </span>

                      {/* Arrow */}
                      <ChevronRight className="hidden sm:block h-4 w-4 text-neutral-300 dark:text-neutral-700 group-hover:text-neutral-500 transition-colors shrink-0" />
                    </Link>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
