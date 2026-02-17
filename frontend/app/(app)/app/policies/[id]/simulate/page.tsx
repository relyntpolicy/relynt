"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { cn } from "@/lib/cn";
import { useAppAuth } from "../../../auth-context";
import { usePolicy } from "../policy-context";
import {
  Play,
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock,
  Info,
} from "lucide-react";
import { API_URL } from "@/lib/api-url";

interface SimulationResult {
  decision: "allow" | "deny" | "pending_approval";
  risk_level: string;
  requires_approval: boolean;
  reason?: string;
  policy_version: string;
}

const decisionConfig = {
  allow: {
    label: "Allowed",
    icon: CheckCircle2,
    className: "text-orange-600 dark:text-orange-400 bg-orange-500/10",
  },
  deny: {
    label: "Denied",
    icon: XCircle,
    className: "text-red-600 dark:text-red-400 bg-red-500/10",
  },
  pending_approval: {
    label: "Pending Approval",
    icon: Clock,
    className: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
  },
};

export default function PolicySimulatePage() {
  const params = useParams();
  const policyId = params.id as string;
  const { policy } = usePolicy();
  const { getDashboardHeaders, onUnauthorized } = useAppAuth();

  const [action, setAction] = React.useState("update_deal");
  const [resource, setResource] = React.useState("crm:deal:123");
  const [payloadStr, setPayloadStr] = React.useState(
    JSON.stringify({ amount: 50000, previous_amount: 5000 }, null, 2)
  );
  const [parseError, setParseError] = React.useState<string | null>(null);
  const [running, setRunning] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<SimulationResult | null>(null);

  function handlePayloadChange(value: string) {
    setPayloadStr(value);
    setParseError(null);
    try {
      JSON.parse(value);
    } catch {
      setParseError("Invalid JSON");
    }
  }

  async function handleSimulate(e: React.FormEvent) {
    e.preventDefault();

    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(payloadStr);
    } catch {
      setParseError("Invalid JSON");
      return;
    }

    setRunning(true);
    setError(null);
    setResult(null);

    try {
      const headers = getDashboardHeaders();
      const res = await fetch(
        `${API_URL}/v1/dashboard/policies/${policyId}/simulate`,
        {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ action, resource, payload }),
        }
      );

      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message ?? `Simulation failed: ${res.status}`);
      }

      const data = await res.json();
      setResult(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Simulation failed");
    } finally {
      setRunning(false);
    }
  }

  if (!policy) return null;

  return (
    <div className="space-y-5 pt-2 max-w-3xl">
      <div className="flex items-center gap-2">
        <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
          Simulate
        </h2>
        <span
          className={cn(
            "inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium",
            "bg-blue-500/10 text-blue-600 dark:text-blue-400"
          )}
        >
          <Info className="h-3 w-3" />
          No side effects
        </span>
      </div>

      <p className="text-sm text-neutral-500">
        Test how this policy evaluates a request. No receipts or approvals are created.
      </p>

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

      <form onSubmit={handleSimulate} className="space-y-4">
        <div
          className={cn(
            "rounded-xl p-6 space-y-4",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-neutral-900 dark:text-white mb-1.5">
                Action
              </label>
              <input
                type="text"
                value={action}
                onChange={(e) => setAction(e.target.value)}
                placeholder="e.g. update_deal"
                required
                className={cn(
                  "w-full px-3.5 py-2.5 rounded-lg text-sm",
                  "bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700",
                  "text-neutral-900 dark:text-white placeholder:text-neutral-400",
                  "focus:outline-none focus:ring-2 focus:ring-neutral-400/50 focus:border-transparent"
                )}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-900 dark:text-white mb-1.5">
                Resource
              </label>
              <input
                type="text"
                value={resource}
                onChange={(e) => setResource(e.target.value)}
                placeholder="e.g. crm:deal:123"
                required
                className={cn(
                  "w-full px-3.5 py-2.5 rounded-lg text-sm",
                  "bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700",
                  "text-neutral-900 dark:text-white placeholder:text-neutral-400",
                  "focus:outline-none focus:ring-2 focus:ring-neutral-400/50 focus:border-transparent"
                )}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-900 dark:text-white mb-1.5">
              Payload (JSON)
            </label>
            <textarea
              value={payloadStr}
              onChange={(e) => handlePayloadChange(e.target.value)}
              rows={6}
              spellCheck={false}
              className={cn(
                "w-full px-3.5 py-2.5 rounded-lg text-sm font-mono",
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
              <p className="mt-1 text-xs text-red-500">{parseError}</p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={running || !!parseError || !action || !resource}
          className={cn(
            "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium",
            "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900",
            "hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors",
            "disabled:opacity-50 disabled:cursor-not-allowed"
          )}
        >
          {running ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          Run Simulation
        </button>
      </form>

      {/* Result panel */}
      {result && (
        <div
          className={cn(
            "rounded-xl p-6",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}
        >
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white mb-4">
            Result
          </h3>

          <div className="space-y-4">
            {/* Decision badge */}
            <div className="flex items-center gap-3">
              {(() => {
                const cfg = decisionConfig[result.decision];
                const Icon = cfg.icon;
                return (
                  <span
                    className={cn(
                      "inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold",
                      cfg.className
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {cfg.label}
                  </span>
                );
              })()}
            </div>

            {/* Details */}
            <div className="grid gap-3 sm:grid-cols-2 text-sm">
              <div>
                <span className="text-neutral-500">Risk Level</span>
                <p className="font-medium text-neutral-900 dark:text-white capitalize">
                  {result.risk_level}
                </p>
              </div>
              <div>
                <span className="text-neutral-500">Requires Approval</span>
                <p className="font-medium text-neutral-900 dark:text-white">
                  {result.requires_approval ? "Yes" : "No"}
                </p>
              </div>
              <div>
                <span className="text-neutral-500">Policy Version</span>
                <p className="font-medium text-neutral-900 dark:text-white font-mono text-xs">
                  {result.policy_version}
                </p>
              </div>
            </div>

            {result.reason && (
              <div>
                <span className="text-sm text-neutral-500">Reason</span>
                <p className="mt-1 text-sm text-neutral-900 dark:text-white bg-neutral-50 dark:bg-neutral-800 px-3 py-2 rounded-lg">
                  {result.reason}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
