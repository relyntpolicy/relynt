"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { useAppAuth } from "../../auth-context";
import {
  CheckCircle2,
  Circle,
  Building2,
  Bot,
  Key,
  Shield,
  Plug,
  MessageSquare,
  Play,
  Loader2,
  ArrowRight,
  RefreshCw,
  AlertTriangle,
  PartyPopper,
} from "lucide-react";

import { API_URL } from "@/lib/api-url";
const SKIP_KEY = "relynt-onboarding-skipped";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface ChecklistItem {
  done: boolean;
  label: string;
  detail: string;
  href?: string;
}

interface ChecklistData {
  checklist: {
    organization: ChecklistItem;
    slack: ChecklistItem;
    agent: ChecklistItem;
    credential: ChecklistItem;
    policy: ChecklistItem;
    connector: ChecklistItem;
    test_request: ChecklistItem;
  };
  progress: {
    completed: number;
    total: number;
    percentage: number;
  };
}

// ---------------------------------------------------------------------------
// Step icon mapping
// ---------------------------------------------------------------------------
const STEP_ICONS: Record<string, typeof Building2> = {
  organization: Building2,
  agent: Bot,
  credential: Key,
  policy: Shield,
  connector: Plug,
  slack: MessageSquare,
  test_request: Play,
};

const STEP_ORDER: Array<keyof ChecklistData["checklist"]> = [
  "organization",
  "slack",
  "agent",
  "credential",
  "policy",
  "connector",
  "test_request",
];

// ---------------------------------------------------------------------------
// Progress ring
// ---------------------------------------------------------------------------
function ProgressRing({
  percentage,
  completed,
  total,
}: {
  percentage: number;
  completed: number;
  total: number;
}) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg width="128" height="128" className="-rotate-90">
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-neutral-200 dark:text-neutral-800"
        />
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn(
            "transition-all duration-700 ease-out",
            percentage === 100
              ? "text-emerald-500"
              : percentage >= 50
              ? "text-blue-500"
              : "text-amber-500"
          )}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={cn(
            "text-3xl font-bold",
            percentage === 100
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-neutral-900 dark:text-white"
          )}
        >
          {completed}
        </span>
        <span className="text-xs text-neutral-500">of {total}</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Checklist row
// ---------------------------------------------------------------------------
function ChecklistRow({
  stepKey,
  item,
  index,
}: {
  stepKey: string;
  item: ChecklistItem;
  index: number;
}) {
  const Icon = STEP_ICONS[stepKey] || Circle;

  const content = (
    <div
      className={cn(
        "group flex items-start gap-4 p-4 rounded-xl transition-all duration-200",
        item.done
          ? "bg-emerald-500/[0.04] dark:bg-emerald-500/[0.06]"
          : "bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800/50",
        "border",
        item.done
          ? "border-emerald-500/20 dark:border-emerald-500/15"
          : "border-neutral-200 dark:border-neutral-800"
      )}
    >
      <div className="pt-0.5 shrink-0">
        {item.done ? (
          <div className="h-8 w-8 rounded-full bg-emerald-500/15 flex items-center justify-center">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          </div>
        ) : (
          <div className="h-8 w-8 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
            <span className="text-xs font-semibold text-neutral-400">
              {index + 1}
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <Icon
            className={cn(
              "h-4 w-4 shrink-0",
              item.done
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-neutral-400"
            )}
          />
          <span
            className={cn(
              "text-sm font-medium",
              item.done
                ? "text-emerald-700 dark:text-emerald-300"
                : "text-neutral-900 dark:text-white"
            )}
          >
            {item.label}
          </span>
        </div>
        <p
          className={cn(
            "mt-1 text-sm pl-6",
            item.done
              ? "text-emerald-600/70 dark:text-emerald-400/60"
              : "text-neutral-500 dark:text-neutral-400"
          )}
        >
          {item.detail}
        </p>
      </div>

      {item.href && !item.done && (
        <div className="pt-1 shrink-0">
          <ArrowRight className="h-4 w-4 text-neutral-300 dark:text-neutral-600 group-hover:text-neutral-500 dark:group-hover:text-neutral-400 transition-colors" />
        </div>
      )}
    </div>
  );

  if (item.href && !item.done) {
    return <Link href={item.href}>{content}</Link>;
  }

  return content;
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
export default function OnboardingPage() {
  const { getDashboardHeaders, onUnauthorized } = useAppAuth();
  const [data, setData] = React.useState<ChecklistData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [refreshing, setRefreshing] = React.useState(false);
  const [skipped, setSkipped] = React.useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(SKIP_KEY) === "1";
  });

  const fetchChecklist = React.useCallback(async (isRefresh = false) => {
    const headers = getDashboardHeaders();
    if (!headers.Authorization) {
      setError("Not authenticated");
      setLoading(false);
      return;
    }
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}/v1/dashboard/onboarding-checklist`,
        { headers }
      );

      if (response.status === 401) {
        onUnauthorized();
        return;
      }
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || `Failed: ${response.status}`);
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load checklist"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [getDashboardHeaders, onUnauthorized]);

  React.useEffect(() => {
    fetchChecklist();
  }, [fetchChecklist]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-7 w-48 bg-neutral-200 dark:bg-neutral-800 rounded-lg animate-pulse" />
          <div className="h-4 w-72 bg-neutral-100 dark:bg-neutral-800/60 rounded mt-2 animate-pulse" />
        </div>
        <div className="space-y-3">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="h-20 rounded-xl bg-neutral-100 dark:bg-neutral-800/40 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold text-neutral-900 dark:text-white">
            Setup Checklist
          </h1>
        </div>
        <div
          className={cn(
            "flex items-start gap-3 p-4 rounded-xl",
            "bg-red-500/10 border border-red-500/20"
          )}
        >
          <AlertTriangle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-600 dark:text-red-400">
              Failed to load checklist
            </p>
            <p className="text-sm text-red-500/80 mt-1">{error}</p>
            <button
              type="button"
              onClick={() => fetchChecklist()}
              className="mt-3 text-sm font-medium text-red-600 dark:text-red-400 hover:underline"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (skipped) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold text-neutral-900 dark:text-white">
            Setup Checklist
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            You can complete setup later from this page.
          </p>
        </div>
        <div
          className={cn(
            "rounded-xl p-6 border",
            "bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800"
          )}
        >
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-4">
            Go to the dashboard to manage agents, policies, and receipts.
          </p>
          <Link
            href="/app"
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg",
              "text-sm font-medium bg-neutral-900 dark:bg-white text-white dark:text-neutral-900",
              "hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors"
            )}
          >
            <ArrowRight className="h-4 w-4" />
            Go to Overview
          </Link>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { checklist, progress } = data;
  const allDone = progress.percentage === 100;

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-widest font-semibold text-neutral-400 mb-1">
            Getting Started
          </p>
          <h1 className="text-xl font-semibold text-neutral-900 dark:text-white">
            Setup Checklist
          </h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Complete these steps to get your Relynt gateway running end-to-end.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (typeof window !== "undefined") {
                localStorage.setItem(SKIP_KEY, "1");
              }
              setSkipped(true);
            }}
            className={cn(
              "inline-flex items-center gap-2 px-3.5 py-2 rounded-lg shrink-0",
              "text-sm font-medium text-neutral-600 dark:text-neutral-400",
              "hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800",
              "transition-colors"
            )}
          >
            Skip for now
          </button>
          <button
            type="button"
            onClick={() => fetchChecklist(true)}
            disabled={refreshing}
            className={cn(
              "inline-flex items-center gap-2 px-3.5 py-2 rounded-lg shrink-0",
              "text-sm font-medium",
              "bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300",
              "hover:bg-neutral-200 dark:hover:bg-neutral-700",
              "disabled:opacity-50 transition-colors"
            )}
          >
            <RefreshCw
              className={cn("h-4 w-4", refreshing && "animate-spin")}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Progress overview */}
      <div
        className={cn(
          "rounded-xl p-6",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <ProgressRing
            percentage={progress.percentage}
            completed={progress.completed}
            total={progress.total}
          />
          <div className="flex-1 text-center sm:text-left">
            {allDone ? (
              <>
                <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                  <PartyPopper className="h-5 w-5 text-emerald-500" />
                  <h2 className="text-lg font-semibold text-emerald-600 dark:text-emerald-400">
                    All set!
                  </h2>
                </div>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                  Your Relynt gateway is fully configured. Agents can now send
                  requests through the policy engine, and approvals will route
                  to Slack.
                </p>
                <Link
                  href="/app/demo"
                  className={cn(
                    "inline-flex items-center gap-2 mt-4 px-4 py-2.5 rounded-lg",
                    "text-sm font-medium",
                    "bg-emerald-600 text-white hover:bg-emerald-700",
                    "transition-colors"
                  )}
                >
                  <Play className="h-4 w-4" />
                  Try the Demo
                </Link>
              </>
            ) : (
              <>
                <h2 className="text-lg font-semibold text-neutral-900 dark:text-white mb-1">
                  {progress.completed === 0
                    ? "Let's get started"
                    : `${progress.completed} of ${progress.total} steps complete`}
                </h2>
                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                  {progress.completed === 0
                    ? "Follow the steps below to configure your authorization gateway."
                    : "You're making progress. Complete the remaining steps to unlock the full demo flow."}
                </p>
                <div className="mt-4 h-2 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden max-w-xs mx-auto sm:mx-0">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-700 ease-out",
                      progress.percentage >= 50
                        ? "bg-blue-500"
                        : "bg-amber-500"
                    )}
                    style={{ width: `${progress.percentage}%` }}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Checklist items */}
      <div className="space-y-3">
        {STEP_ORDER.map((key, index) => (
          <ChecklistRow
            key={key}
            stepKey={key}
            item={checklist[key]}
            index={index}
          />
        ))}
      </div>

      {/* Help footer */}
      <div
        className={cn(
          "rounded-xl p-5",
          "bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Need help?{" "}
          <Link
            href="/app/demo"
            className="text-neutral-700 dark:text-neutral-300 font-medium hover:underline"
          >
            Visit the Demo page
          </Link>{" "}
          to test the full request flow interactively, or check the{" "}
          <Link
            href="/app/agents"
            className="text-neutral-700 dark:text-neutral-300 font-medium hover:underline"
          >
            Agents page
          </Link>{" "}
          to register your first agent.
        </p>
      </div>
    </div>
  );
}
