"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { Building2, RefreshCw, Loader2, AlertCircle } from "lucide-react";

export interface Deal {
  id: string;
  name: string;
  stage: string;
  amount: number;
  owner: string;
  created_at: string;
  updated_at: string;
}

interface CrmStatePanelProps {
  apiUrl: string;
  adminKey: string;
  refreshTrigger?: number;
  className?: string;
}

function formatCurrency(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);
}

function stageBadgeClass(stage: string): string {
  const s = stage.toLowerCase();
  if (s.includes("closed-won") || s.includes("closed_won"))
    return "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40";
  if (s.includes("closed-lost") || s.includes("closed_lost"))
    return "bg-red-500/20 text-red-700 dark:text-red-300 border-red-500/40";
  return "bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40";
}

export function CrmStatePanel({
  apiUrl,
  adminKey,
  refreshTrigger = 0,
  className,
}: CrmStatePanelProps) {
  const [deals, setDeals] = React.useState<Deal[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [highlightId, setHighlightId] = React.useState<string | null>(null);
  const prevDealsRef = React.useRef<Deal[]>([]);

  const fetchDeals = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${apiUrl}/internal/demo/crm-state`, {
        headers: { "X-Admin-Key": adminKey },
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || `HTTP ${res.status}`);
      }
      const data = await res.json();
      const list = Array.isArray(data.deals) ? data.deals : [];
      setDeals(list);
      list.forEach((d: Deal) => {
        const prev = prevDealsRef.current.find((p) => p.id === d.id);
        if (prev && (prev.updated_at !== d.updated_at || prev.stage !== d.stage || prev.amount !== d.amount)) {
          setHighlightId(d.id);
          setTimeout(() => setHighlightId(null), 1500);
        }
      });
      prevDealsRef.current = list;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load CRM state");
      setDeals([]);
    } finally {
      setLoading(false);
    }
  }, [apiUrl, adminKey]);

  React.useEffect(() => {
    fetchDeals();
  }, [fetchDeals, refreshTrigger]);

  return (
    <div
      className={cn(
        "rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800",
        "bg-white dark:bg-neutral-900",
        className
      )}
    >
      <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-neutral-600 dark:text-neutral-400" />
          <h3 className="font-semibold text-neutral-900 dark:text-white">
            Live CRM State
          </h3>
        </div>
        <button
          type="button"
          onClick={() => fetchDeals()}
          disabled={loading}
          className="p-1.5 rounded-md text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          aria-label="Refresh CRM state"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
        </button>
      </div>

      <div className="p-4">
        {error ? (
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-sm py-4">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        ) : deals.length === 0 && !loading ? (
          <p className="text-sm text-neutral-500 dark:text-neutral-400 py-4">
            No deals. Start the Fake CRM to see live state.
          </p>
        ) : (
          <div className="space-y-3">
            {deals.map((deal) => (
              <div
                key={deal.id}
                className={cn(
                  "rounded-lg border p-3 transition-all duration-300",
                  "border-neutral-200 dark:border-neutral-700",
                  "bg-neutral-50/50 dark:bg-neutral-800/30",
                  highlightId === deal.id &&
                    "ring-2 ring-emerald-500/50 border-emerald-500/50 dark:ring-emerald-400/30 dark:border-emerald-400/30"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-neutral-900 dark:text-white truncate">
                      {deal.name}
                    </p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 truncate">
                      {deal.owner}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "text-xs font-medium px-2 py-0.5 rounded border flex-shrink-0",
                      stageBadgeClass(deal.stage)
                    )}
                  >
                    {deal.stage}
                  </span>
                </div>
                <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-300 mt-2">
                  {formatCurrency(deal.amount)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
