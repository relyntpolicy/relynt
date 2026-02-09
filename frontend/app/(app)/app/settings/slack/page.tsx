"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/cn";
import { useAppAuth } from "../../auth-context";
import { API_URL } from "@/lib/api-url";
import {
  MessageSquare,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertTriangle,
  Send,
  Hash,
  ToggleLeft,
  ToggleRight,
  RefreshCw,
  Unplug,
} from "lucide-react";

// Wrapper to satisfy Next.js Suspense requirement for useSearchParams
export default function SlackSettingsPageWrapper() {
  return (
    <React.Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-7 w-48 bg-neutral-200 dark:bg-neutral-800 rounded-lg animate-pulse" />
          <div className="h-48 rounded-xl bg-neutral-100 dark:bg-neutral-800/40 animate-pulse" />
        </div>
      }
    >
      <SlackSettingsPage />
    </React.Suspense>
  );
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface SlackStatus {
  slack_available: boolean;
  connected: boolean;
  oauth_enabled: boolean;
  team: {
    id: string;
    name: string;
    bot_user_id: string | null;
  } | null;
  installed_at: string | null;
  approvals_enabled: boolean;
  channel_id: string | null;
  channel_name: string | null;
  last_tested_at: string | null;
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
function SlackSettingsPage() {
  const { getDashboardHeaders, onUnauthorized } = useAppAuth();
  const searchParams = useSearchParams();
  const [status, setStatus] = React.useState<SlackStatus | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Editing state
  const [channelId, setChannelId] = React.useState("");
  const [channelName, setChannelName] = React.useState("");
  const [approvalsEnabled, setApprovalsEnabled] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [saveSuccess, setSaveSuccess] = React.useState(false);
  const [testing, setTesting] = React.useState(false);
  const [testResult, setTestResult] = React.useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [resetting, setResetting] = React.useState(false);

  // Flash message from OAuth redirect
  const connected = searchParams.get("connected");
  const oauthError = searchParams.get("error");

  // Fetch Slack status
  const fetchStatus = React.useCallback(async () => {
    const headers = getDashboardHeaders();
    if (!headers.Authorization) {
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/v1/dashboard/slack`, { headers });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) throw new Error(`Failed to load Slack settings`);
      const data = (await res.json()) as SlackStatus;
      setStatus(data);
      setChannelId(data.channel_id ?? "");
      setChannelName(data.channel_name ?? "");
      setApprovalsEnabled(data.approvals_enabled);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [getDashboardHeaders, onUnauthorized]);

  React.useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  // Clear flash messages after 5s
  React.useEffect(() => {
    if (saveSuccess) {
      const t = setTimeout(() => setSaveSuccess(false), 4000);
      return () => clearTimeout(t);
    }
  }, [saveSuccess]);

  React.useEffect(() => {
    if (testResult) {
      const t = setTimeout(() => setTestResult(null), 6000);
      return () => clearTimeout(t);
    }
  }, [testResult]);

  // Save settings
  async function handleSave() {
    const headers = getDashboardHeaders();
    setSaving(true);
    setSaveSuccess(false);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/v1/dashboard/slack`, {
        method: "PUT",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({
          approvals_enabled: approvalsEnabled,
          channel_id: channelId.trim() || null,
          channel_name: channelName.trim() || null,
        }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(
          body?.error?.message ?? `Failed to save (${res.status})`
        );
      }
      setSaveSuccess(true);
      await fetchStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  // Send test message
  async function handleTest() {
    const headers = getDashboardHeaders();
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch(`${API_URL}/v1/dashboard/slack/test`, {
        method: "POST",
        headers,
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setTestResult({
          ok: false,
          message: body?.error?.message ?? `Failed (${res.status})`,
        });
        return;
      }
      setTestResult({ ok: true, message: body.message ?? "Sent!" });
      await fetchStatus();
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : "Test failed",
      });
    } finally {
      setTesting(false);
    }
  }

  // Reset Slack settings
  async function handleReset() {
    if (
      !confirm(
        "Reset Slack settings? Your channel configuration will be cleared."
      )
    )
      return;
    const headers = getDashboardHeaders();
    setResetting(true);
    try {
      const res = await fetch(`${API_URL}/v1/dashboard/slack`, {
        method: "DELETE",
        headers,
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      await fetchStatus();
    } catch {
      setError("Failed to reset Slack settings");
    } finally {
      setResetting(false);
    }
  }

  // ---------------------------------------------------------------------------
  // Loading
  // ---------------------------------------------------------------------------
  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-7 w-48 bg-neutral-200 dark:bg-neutral-800 rounded-lg animate-pulse" />
          <div className="h-4 w-72 bg-neutral-100 dark:bg-neutral-800/60 rounded mt-2 animate-pulse" />
        </div>
        <div className="h-48 rounded-xl bg-neutral-100 dark:bg-neutral-800/40 animate-pulse" />
        <div className="h-64 rounded-xl bg-neutral-100 dark:bg-neutral-800/40 animate-pulse" />
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Error (full page)
  // ---------------------------------------------------------------------------
  if (!status && error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold text-neutral-900 dark:text-white">
            Slack Integration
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
              Failed to load Slack settings
            </p>
            <p className="text-sm text-red-500/80 mt-1">{error}</p>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setLoading(true);
                fetchStatus();
              }}
              className="mt-3 text-sm font-medium text-red-600 dark:text-red-400 hover:underline"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!status) return null;

  // Whether the tenant can configure Slack (global app or per-tenant install)
  const slackReady = status.slack_available;
  const hasChannel = !!(status.channel_id && status.channel_id.trim());

  const hasChanges =
    channelId !== (status.channel_id ?? "") ||
    channelName !== (status.channel_name ?? "") ||
    approvalsEnabled !== status.approvals_enabled;

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <p className="text-[11px] uppercase tracking-widest font-semibold text-neutral-400 mb-1">
          Settings
        </p>
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-white">
          Slack Integration
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
          Configure your Slack channel to receive approval notifications from the
          Relynt App.
        </p>
      </div>

      {/* OAuth flash messages */}
      {connected === "1" && (
        <div
          className={cn(
            "flex items-center gap-3 p-4 rounded-xl",
            "bg-emerald-500/10 border border-emerald-500/20"
          )}
        >
          <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
            Slack workspace connected successfully. Now configure a channel
            below.
          </p>
        </div>
      )}
      {oauthError && (
        <div
          className={cn(
            "flex items-center gap-3 p-4 rounded-xl",
            "bg-red-500/10 border border-red-500/20"
          )}
        >
          <XCircle className="h-5 w-5 text-red-500 shrink-0" />
          <p className="text-sm font-medium text-red-600 dark:text-red-400">
            Slack connection failed: {oauthError.replace(/_/g, " ")}
          </p>
        </div>
      )}

      {/* Inline error */}
      {error && (
        <div
          className={cn(
            "flex items-center gap-3 p-4 rounded-xl",
            "bg-red-500/10 border border-red-500/20"
          )}
        >
          <AlertTriangle className="h-5 w-5 text-red-500 shrink-0" />
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {/* Status card */}
      <div
        className={cn(
          "rounded-xl p-6",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={cn(
                "h-10 w-10 rounded-lg flex items-center justify-center shrink-0",
                slackReady
                  ? "bg-emerald-500/15"
                  : "bg-neutral-100 dark:bg-neutral-800"
              )}
            >
              <MessageSquare
                className={cn(
                  "h-5 w-5",
                  slackReady
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-neutral-400"
                )}
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
                  Relynt Slack App
                </h2>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
                    slackReady
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                      : "bg-neutral-100 dark:bg-neutral-800 text-neutral-500"
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      slackReady ? "bg-emerald-500" : "bg-neutral-400"
                    )}
                  />
                  {slackReady ? "Available" : "Not configured"}
                </span>
              </div>

              <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                {slackReady
                  ? hasChannel
                    ? `Notifications will be sent to ${status.channel_name ? `#${status.channel_name}` : `channel ${status.channel_id}`}.`
                    : "Set a channel below to start receiving approval notifications."
                  : "Slack is not configured on this Relynt instance. Contact your administrator."}
              </p>

              {status.connected && status.team && (
                <p className="text-xs text-neutral-400 mt-1">
                  Custom workspace:{" "}
                  <span className="font-medium text-neutral-500 dark:text-neutral-400">
                    {status.team.name}
                  </span>
                </p>
              )}
            </div>
          </div>

          {/* Reset button (only if tenant has settings configured) */}
          {hasChannel && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                disabled={resetting}
                className={cn(
                  "inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium",
                  "text-red-600 dark:text-red-400",
                  "hover:bg-red-500/10 transition-colors",
                  "disabled:opacity-50"
                )}
              >
                {resetting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Unplug className="h-4 w-4" />
                )}
                Reset
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Channel & settings card (show when Slack is available on the server) */}
      {slackReady && (
        <div
          className={cn(
            "rounded-xl p-6 space-y-6",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}
        >
          <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
            Channel Configuration
          </h3>

          {/* Approvals toggle */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-900 dark:text-white">
                Approval notifications
              </p>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
                Send approval requests to Slack when policies require human
                review.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setApprovalsEnabled(!approvalsEnabled)}
              className="shrink-0"
            >
              {approvalsEnabled ? (
                <ToggleRight className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <ToggleLeft className="h-8 w-8 text-neutral-400" />
              )}
            </button>
          </div>

          {/* Channel ID */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-neutral-900 dark:text-white">
              Channel ID
            </label>
            <div className="relative">
              <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <input
                type="text"
                value={channelId}
                onChange={(e) => setChannelId(e.target.value)}
                placeholder="C0123456789"
                className={cn(
                  "w-full h-10 pl-9 pr-4 rounded-lg font-mono text-sm",
                  "bg-neutral-100 dark:bg-neutral-800/60",
                  "border border-neutral-200 dark:border-neutral-700",
                  "text-neutral-900 dark:text-white",
                  "placeholder:text-neutral-400 dark:placeholder:text-neutral-500",
                  "focus:outline-none focus:ring-2 focus:ring-neutral-300 dark:focus:ring-neutral-600",
                  "transition-all"
                )}
              />
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Find it in Slack: right-click channel &rarr; View channel details
              &rarr; copy the Channel ID at the bottom. Make sure the Relynt bot
              is invited to this channel.
            </p>
          </div>

          {/* Channel name (optional) */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-neutral-900 dark:text-white">
              Channel name{" "}
              <span className="text-neutral-400 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              placeholder="#approvals"
              className={cn(
                "w-full h-10 px-4 rounded-lg text-sm",
                "bg-neutral-100 dark:bg-neutral-800/60",
                "border border-neutral-200 dark:border-neutral-700",
                "text-neutral-900 dark:text-white",
                "placeholder:text-neutral-400 dark:placeholder:text-neutral-500",
                "focus:outline-none focus:ring-2 focus:ring-neutral-300 dark:focus:ring-neutral-600",
                "transition-all"
              )}
            />
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-neutral-100 dark:border-neutral-800">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !hasChanges}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium",
                "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900",
                "hover:bg-neutral-800 dark:hover:bg-neutral-100",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "transition-colors"
              )}
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Save Settings
            </button>

            <button
              type="button"
              onClick={handleTest}
              disabled={testing || !channelId.trim()}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium",
                "bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300",
                "hover:bg-neutral-200 dark:hover:bg-neutral-700",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "transition-colors"
              )}
            >
              {testing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Send Test Message
            </button>

            {/* Save success */}
            {saveSuccess && (
              <span className="inline-flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Saved
              </span>
            )}
          </div>

          {/* Test result */}
          {testResult && (
            <div
              className={cn(
                "flex items-center gap-3 p-3 rounded-lg text-sm",
                testResult.ok
                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  : "bg-red-500/10 text-red-600 dark:text-red-400"
              )}
            >
              {testResult.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0" />
              )}
              {testResult.message}
            </div>
          )}

          {/* Last tested */}
          {status.last_tested_at && (
            <p className="text-xs text-neutral-400">
              Last tested:{" "}
              {new Date(status.last_tested_at).toLocaleString()}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
