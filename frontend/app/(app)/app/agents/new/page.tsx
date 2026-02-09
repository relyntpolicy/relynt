"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { useAppAuth } from "../../auth-context";
import { ArrowLeft, Bot, Loader2, AlertCircle } from "lucide-react";

import { API_URL } from "@/lib/api-url";

export default function NewAgentPage() {
  const router = useRouter();
  const { getDashboardHeaders, onUnauthorized } = useAppAuth();

  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const canSubmit = name.trim().length > 0 && !submitting;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setSubmitting(true);
    setError(null);

    try {
      const headers = {
        ...getDashboardHeaders(),
        "Content-Type": "application/json",
      };

      const response = await fetch(`${API_URL}/v1/dashboard/agents`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || undefined,
        }),
      });

      if (response.status === 401) {
        onUnauthorized();
        return;
      }
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          data.error || `Failed to create agent: ${response.status}`
        );
      }

      const data = await response.json();
      router.push(`/app/agents/${data.agent.id}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create agent"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Back link */}
      <Link
        href="/app/agents"
        className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Agents
      </Link>

      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="p-3 rounded-xl bg-neutral-100 dark:bg-neutral-800">
          <Bot className="h-6 w-6 text-neutral-700 dark:text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight">
            Register Agent
          </h1>
          <p className="mt-1 text-neutral-500 dark:text-neutral-400">
            Register a new AI agent for your organization. You can generate
            credentials after creation.
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <div
          className={cn(
            "rounded-xl p-6 space-y-5",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}
        >
          {/* Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="agent-name"
              className="block text-sm font-medium text-neutral-900 dark:text-white"
            >
              Name <span className="text-red-500">*</span>
            </label>
            <input
              id="agent-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. CRM Sync Agent"
              maxLength={255}
              autoFocus
              className={cn(
                "w-full px-3.5 py-2.5 rounded-lg text-sm",
                "bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700",
                "text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500",
                "focus:outline-none focus:ring-2 focus:ring-neutral-900/20 dark:focus:ring-white/20 focus:border-neutral-400 dark:focus:border-neutral-600",
                "transition-colors"
              )}
            />
            <p className="text-xs text-neutral-400">
              A descriptive name for this agent (visible in receipts and
              approvals).
            </p>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label
              htmlFor="agent-description"
              className="block text-sm font-medium text-neutral-900 dark:text-white"
            >
              Description{" "}
              <span className="text-neutral-400 font-normal">optional</span>
            </label>
            <textarea
              id="agent-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Syncs deal updates from our internal CRM to the external system"
              maxLength={1000}
              rows={3}
              className={cn(
                "w-full px-3.5 py-2.5 rounded-lg text-sm resize-none",
                "bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700",
                "text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500",
                "focus:outline-none focus:ring-2 focus:ring-neutral-900/20 dark:focus:ring-white/20 focus:border-neutral-400 dark:focus:border-neutral-600",
                "transition-colors"
              )}
            />
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              href="/app/agents"
              className={cn(
                "px-4 py-2.5 rounded-lg text-sm font-medium",
                "text-neutral-600 dark:text-neutral-400",
                "hover:bg-neutral-100 dark:hover:bg-neutral-800",
                "transition-colors"
              )}
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={!canSubmit}
              className={cn(
                "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg",
                "text-sm font-medium",
                "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900",
                "hover:bg-neutral-800 dark:hover:bg-neutral-100",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "transition-colors",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/50 focus-visible:ring-offset-2"
              )}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Register Agent"
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
