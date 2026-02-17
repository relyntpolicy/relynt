"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { cn } from "@/lib/cn";
import { useAppAuth } from "../../auth-context";
import { usePolicy } from "./policy-context";
import {
  Plus,
  CheckCircle2,
  Circle,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { API_URL } from "@/lib/api-url";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function PolicyVersionsPage() {
  const params = useParams();
  const policyId = params.id as string;
  const { policy, refetch } = usePolicy();
  const { getDashboardHeaders, onUnauthorized } = useAppAuth();
  const [activating, setActivating] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  if (!policy) return null;

  async function handleActivate(versionId: string) {
    setActivating(versionId);
    setError(null);

    try {
      const headers = getDashboardHeaders();
      const res = await fetch(
        `${API_URL}/v1/dashboard/policies/${policyId}/activate`,
        {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ policy_version_id: versionId }),
        }
      );

      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message ?? `Failed to activate: ${res.status}`);
      }

      refetch();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to activate version");
    } finally {
      setActivating(null);
    }
  }

  const versions = policy.versions ?? [];

  return (
    <div className="space-y-4 pt-2">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
          Versions ({versions.length})
        </h2>
        <Link
          href={`/app/policies/${policyId}/new-version`}
          className={cn(
            "inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium",
            "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900",
            "hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors"
          )}
        >
          <Plus className="h-4 w-4" />
          New Version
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

      {versions.length === 0 ? (
        <div
          className={cn(
            "rounded-xl p-8 text-center",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}
        >
          <p className="text-neutral-500 text-sm">
            No versions yet. Create your first version to define policy rules.
          </p>
        </div>
      ) : (
        <div
          className={cn(
            "rounded-xl overflow-hidden divide-y divide-neutral-100 dark:divide-white/[0.06]",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}
        >
          {versions.map((v) => (
            <div
              key={v.id}
              className="px-5 py-4 flex items-center gap-4"
            >
              <div className="shrink-0">
                {v.is_active ? (
                  <CheckCircle2 className="h-5 w-5 text-orange-500" />
                ) : (
                  <Circle className="h-5 w-5 text-neutral-300 dark:text-neutral-600" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-neutral-900 dark:text-white">
                    v{v.version_number}
                  </span>
                  {v.is_active && (
                    <span className="text-xs font-medium text-orange-600 dark:text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Created {formatDate(v.created_at)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!v.is_active && (
                  <button
                    type="button"
                    onClick={() => handleActivate(v.id)}
                    disabled={activating === v.id}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium",
                      "bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300",
                      "hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors",
                      "disabled:opacity-50 disabled:cursor-not-allowed"
                    )}
                  >
                    {activating === v.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : null}
                    Activate
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
