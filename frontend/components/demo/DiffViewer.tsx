"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { ArrowRight, Minus, Plus } from "lucide-react";

interface DiffViewerProps {
  payload: Record<string, unknown>;
  className?: string;
  showRaw?: boolean;
}

interface Change {
  field: string;
  type: "added" | "modified" | "unchanged";
  previous?: unknown;
  current: unknown;
  delta?: string;
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "—";
  }
  if (typeof value === "number") {
    // Format as currency if it looks like money
    if (value >= 100) {
      return `$${value.toLocaleString()}`;
    }
    return String(value);
  }
  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }
  if (typeof value === "object") {
    return JSON.stringify(value);
  }
  return String(value);
}

function formatFieldName(field: string): string {
  return field
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function calculateDelta(previous: unknown, current: unknown): string | undefined {
  if (typeof previous === "number" && typeof current === "number") {
    const diff = current - previous;
    const percentChange = previous !== 0 ? ((diff / previous) * 100).toFixed(1) : "∞";
    const sign = diff >= 0 ? "+" : "";
    return `${sign}$${diff.toLocaleString()} (${sign}${percentChange}%)`;
  }
  return undefined;
}

function extractChanges(payload: Record<string, unknown>): Change[] {
  const changes: Change[] = [];
  const processedFields = new Set<string>();

  // Sort fields to process previous_* fields alongside their counterparts
  const fields = Object.keys(payload).sort();

  for (const field of fields) {
    // Skip if already processed as part of a pair
    if (processedFields.has(field)) continue;

    // Skip previous_* fields - they'll be handled with the main field
    if (field.startsWith("previous_")) continue;

    const value = payload[field];
    const previousKey = `previous_${field}`;
    const previousValue = payload[previousKey];

    processedFields.add(field);
    if (previousKey in payload) {
      processedFields.add(previousKey);
    }

    if (previousValue !== undefined) {
      // This is a modified field
      changes.push({
        field,
        type: "modified",
        previous: previousValue,
        current: value,
        delta: calculateDelta(previousValue, value),
      });
    } else {
      // This is either an added or unchanged field
      // For demo purposes, treat non-previous fields as new changes being made
      changes.push({
        field,
        type: "added",
        current: value,
      });
    }
  }

  return changes;
}

export function DiffViewer({ payload, className, showRaw = false }: DiffViewerProps) {
  const changes = extractChanges(payload);
  const hasChanges = changes.length > 0;

  if (!hasChanges) {
    return (
      <div className={cn("text-sm text-neutral-500 dark:text-neutral-400", className)}>
        No changes in payload
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Structured diff table */}
      <div className="rounded-lg overflow-hidden border border-neutral-200 dark:border-neutral-700">
        <table className="w-full">
          <thead>
            <tr className="bg-neutral-50 dark:bg-neutral-800/50">
              <th className="px-4 py-2 text-left text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                Field
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                Before
              </th>
              <th className="px-4 py-2 text-center text-xs font-medium text-neutral-500 dark:text-neutral-400">

              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                After
              </th>
              <th className="px-4 py-2 text-right text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                Change
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {changes.map((change) => (
              <tr
                key={change.field}
                className="bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800/30 transition-colors"
              >
                <td className="px-4 py-3">
                  <span className="text-sm font-medium text-neutral-900 dark:text-white">
                    {formatFieldName(change.field)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {change.type === "modified" ? (
                    <span className="text-sm text-red-600 dark:text-red-400 line-through">
                      {formatValue(change.previous)}
                    </span>
                  ) : (
                    <span className="text-sm text-neutral-400 dark:text-neutral-500">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-center">
                  <ArrowRight className="h-4 w-4 text-neutral-300 dark:text-neutral-600 inline" />
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "text-sm font-medium",
                      change.type === "modified"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-neutral-900 dark:text-white"
                    )}
                  >
                    {formatValue(change.current)}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {change.type === "modified" && change.delta && (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium",
                        change.delta.startsWith("+")
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : "bg-red-500/10 text-red-600 dark:text-red-400"
                      )}
                    >
                      {change.delta.startsWith("+") ? (
                        <Plus className="h-3 w-3" />
                      ) : (
                        <Minus className="h-3 w-3" />
                      )}
                      {change.delta}
                    </span>
                  )}
                  {change.type === "added" && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400">
                      <Plus className="h-3 w-3" />
                      New
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Raw JSON toggle */}
      {showRaw && (
        <details className="text-sm">
          <summary className="text-neutral-500 dark:text-neutral-400 cursor-pointer hover:text-neutral-700 dark:hover:text-neutral-300">
            View raw payload
          </summary>
          <pre className="mt-2 p-4 rounded-lg bg-neutral-50 dark:bg-neutral-800 overflow-auto text-xs text-neutral-600 dark:text-neutral-400 font-mono">
            {JSON.stringify(payload, null, 2)}
          </pre>
        </details>
      )}
    </div>
  );
}

/**
 * Compact inline diff for use in lists or cards
 */
export function InlineDiff({ payload }: { payload: Record<string, unknown> }) {
  const changes = extractChanges(payload);

  if (changes.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {changes.map((change) => (
        <div
          key={change.field}
          className="inline-flex items-center gap-1.5 text-xs bg-neutral-100 dark:bg-neutral-800 rounded px-2 py-1"
        >
          <span className="text-neutral-500 dark:text-neutral-400 capitalize">
            {change.field.replace(/_/g, " ")}:
          </span>
          {change.type === "modified" ? (
            <>
              <span className="text-red-600 dark:text-red-400 line-through">
                {formatValue(change.previous)}
              </span>
              <ArrowRight className="h-3 w-3 text-neutral-400" />
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                {formatValue(change.current)}
              </span>
            </>
          ) : (
            <span className="text-neutral-900 dark:text-white font-medium">
              {formatValue(change.current)}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
