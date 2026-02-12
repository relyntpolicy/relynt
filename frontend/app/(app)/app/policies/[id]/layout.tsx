"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { cn } from "@/lib/cn";
import { useAppAuth } from "../../auth-context";
import { ArrowLeft, Shield, Layers, Settings, Play, Loader2 } from "lucide-react";
import { API_URL } from "@/lib/api-url";

interface PolicyVersion {
  id: string;
  version_number: number;
  is_active: boolean;
  content: Record<string, unknown>;
  created_by: string | null;
  created_at: string;
}

interface PolicyData {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  versions: PolicyVersion[];
  active_version: PolicyVersion | null;
}

interface PolicyContextValue {
  policy: PolicyData | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const PolicyContext = React.createContext<PolicyContextValue>({
  policy: null,
  loading: true,
  error: null,
  refetch: () => {},
});

export function usePolicy() {
  return React.useContext(PolicyContext);
}

const TABS = [
  { label: "Versions", href: "", icon: Layers },
  { label: "Simulate", href: "/simulate", icon: Play },
  { label: "Settings", href: "/settings", icon: Settings },
] as const;

export default function PolicyDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const pathname = usePathname();
  const policyId = params.id as string;

  const [policy, setPolicy] = React.useState<PolicyData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const { getDashboardHeaders, onUnauthorized } = useAppAuth();

  const fetchPolicy = React.useCallback(async () => {
    const headers = getDashboardHeaders();
    if (!headers.Authorization) {
      setLoading(false);
      return;
    }
    try {
      const response = await fetch(
        `${API_URL}/v1/dashboard/policies/${policyId}`,
        { headers }
      );

      if (response.status === 401) {
        onUnauthorized();
        return;
      }
      if (!response.ok) {
        if (response.status === 404) throw new Error("Policy not found");
        throw new Error(`Failed to fetch policy: ${response.status}`);
      }

      const data = await response.json();
      setPolicy(data.policy);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch policy");
    } finally {
      setLoading(false);
    }
  }, [policyId, getDashboardHeaders, onUnauthorized]);

  React.useEffect(() => {
    fetchPolicy();
  }, [fetchPolicy]);

  const basePath = `/app/policies/${policyId}`;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-8 w-8 text-neutral-400 animate-spin" />
        <p className="mt-4 text-sm text-neutral-500">Loading policy...</p>
      </div>
    );
  }

  if (error || !policy) {
    return (
      <div className="space-y-6">
        <Link
          href="/app/policies"
          className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Policies
        </Link>
        <div
          className={cn(
            "rounded-xl p-8 flex flex-col items-center",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}
        >
          <Shield className="h-12 w-12 text-neutral-300 dark:text-neutral-700" />
          <h2 className="mt-4 text-lg font-medium text-neutral-900 dark:text-white">
            {error || "Policy not found"}
          </h2>
        </div>
      </div>
    );
  }

  return (
    <PolicyContext.Provider value={{ policy, loading, error, refetch: fetchPolicy }}>
      <div className="space-y-6">
        <Link
          href="/app/policies"
          className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Policies
        </Link>

        {/* Policy header */}
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-neutral-100 dark:bg-neutral-800">
            <Shield className="h-6 w-6 text-neutral-700 dark:text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight truncate">
                {policy.name}
              </h1>
              {policy.active_version && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium",
                    "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  )}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  v{policy.active_version.version_number} active
                </span>
              )}
            </div>
            {policy.description && (
              <p className="mt-1 text-neutral-500 dark:text-neutral-400">
                {policy.description}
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
                  ? pathname === basePath || pathname.startsWith(`${basePath}/new-version`)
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
    </PolicyContext.Provider>
  );
}
