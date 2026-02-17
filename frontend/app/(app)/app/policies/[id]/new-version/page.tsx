"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import { useAppAuth } from "../../../auth-context";
import { usePolicy } from "../policy-context";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { API_URL } from "@/lib/api-url";

const EXAMPLE_CONTENT = JSON.stringify(
  {
    rules: [
      {
        action: "update_deal",
        resource_pattern: "crm:deal:*",
        risk_level: "medium",
        conditions: {
          max_amount_change: 10000,
          require_approval_if_stage: ["closed_won", "closed_lost"],
          deny_fields: ["owner_id"],
        },
      },
      {
        action: "*",
        resource_pattern: "*",
        decision: "deny",
        risk_level: "high",
      },
    ],
    default_decision: "deny",
  },
  null,
  2
);

export default function NewVersionPage() {
  const router = useRouter();
  const params = useParams();
  const policyId = params.id as string;
  const { policy, refetch } = usePolicy();
  const { getDashboardHeaders, onUnauthorized } = useAppAuth();

  // Pre-fill with latest version content or example
  const initialContent = React.useMemo(() => {
    if (policy?.versions?.length) {
      const latest = policy.versions[0];
      return JSON.stringify(latest.content, null, 2);
    }
    return EXAMPLE_CONTENT;
  }, [policy]);

  const [content, setContent] = React.useState(initialContent);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [parseError, setParseError] = React.useState<string | null>(null);

  function handleContentChange(value: string) {
    setContent(value);
    setParseError(null);
    try {
      JSON.parse(value);
    } catch {
      setParseError("Invalid JSON");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(content);
    } catch {
      setParseError("Invalid JSON - please fix syntax errors");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const headers = getDashboardHeaders();
      const res = await fetch(
        `${API_URL}/v1/dashboard/policies/${policyId}/versions`,
        {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ content: parsed }),
        }
      );

      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const message =
          body?.error?.message ??
          (body?.error?.details?.formErrors?.length
            ? body.error.details.formErrors.join(", ")
            : null) ??
          `Failed to create version: ${res.status}`;
        throw new Error(message);
      }

      refetch();
      router.push(`/app/policies/${policyId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create version");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5 pt-2 max-w-3xl">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
          New Version
        </h2>
        <Link
          href={`/app/policies/${policyId}`}
          className="text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
        >
          Cancel
        </Link>
      </div>

      {error && (
        <div
          className={cn(
            "flex items-start gap-2 px-4 py-3 rounded-lg",
            "bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20"
          )}
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <p className="text-sm whitespace-pre-wrap">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-neutral-900 dark:text-white mb-1.5">
            Policy Content (JSON)
          </label>
          <textarea
            value={content}
            onChange={(e) => handleContentChange(e.target.value)}
            rows={20}
            spellCheck={false}
            className={cn(
              "w-full px-4 py-3 rounded-lg text-sm font-mono leading-relaxed",
              "bg-neutral-50 dark:bg-neutral-800 border",
              parseError
                ? "border-red-400 dark:border-red-500"
                : "border-neutral-200 dark:border-neutral-700",
              "text-neutral-900 dark:text-white placeholder:text-neutral-400",
              "focus:outline-none focus:ring-2 focus:ring-neutral-400/50 focus:border-transparent",
              "resize-y"
            )}
          />
          {parseError && (
            <p className="mt-1.5 text-xs text-red-500">{parseError}</p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving || !!parseError}
            className={cn(
              "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium",
              "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900",
              "hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Create Version
          </button>
        </div>
      </form>
    </div>
  );
}
