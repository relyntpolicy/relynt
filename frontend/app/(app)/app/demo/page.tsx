"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import {
  Play,
  CheckCircle2,
  Clock,
  XCircle,
  Loader2,
  RefreshCw,
  Zap,
  AlertTriangle,
  ShieldX,
  ExternalLink,
  MessageSquare,
} from "lucide-react";
import { FlowDiagram } from "@/components/demo/FlowDiagram";
import { SlackSimulator, type PendingApproval } from "@/components/demo/SlackSimulator";
import { SlackLiveStatus } from "@/components/demo/SlackLiveStatus";
import { DiffViewer, InlineDiff } from "@/components/demo/DiffViewer";
import { useAppAuth } from "../auth-context";

import { API_URL } from "@/lib/api-url";

const DEMO_CREDENTIAL_STORAGE_KEY = "relynt_demo_credential";
const DEMO_AGENT_ID_STORAGE_KEY = "relynt_demo_agent_id";

type DemoStatus = "idle" | "loading" | "success" | "error";
type Decision = "allow" | "deny" | "pending_approval";

interface ActionResult {
  decision?: Decision;
  receipt_id?: string;
  approval_id?: string;
  reason?: string;
  tool_response?: Record<string, unknown>;
  error?: string;
}

interface ApprovalResult {
  success: boolean;
  decision: "approved" | "denied";
  receipt_id?: string;
  message?: string;
  error?: string;
}

interface DemoAction {
  id: string;
  title: string;
  description: string;
  expectedDecision: Decision;
  icon: typeof Zap;
  iconColor: string;
  payload: {
    instance_id: string;
    action: string;
    resource: string;
    payload: Record<string, unknown>;
  };
}

const DEMO_ACTIONS: DemoAction[] = [
  {
    id: "allow",
    title: "Small Amount Change",
    description: "Update deal amount by $2,000 (under $5,000 threshold)",
    expectedDecision: "allow",
    icon: Zap,
    iconColor: "text-emerald-500",
    payload: {
      instance_id: "demo-allow-test",
      action: "update_deal",
      resource: "crm:deal:1",
      payload: {
        amount: 52000,
        previous_amount: 50000,
      },
    },
  },
  {
    id: "pending",
    title: "Stage to Closed-Won",
    description: "Change deal stage to 'closed-won' (requires approval)",
    expectedDecision: "pending_approval",
    icon: AlertTriangle,
    iconColor: "text-amber-500",
    payload: {
      instance_id: "demo-pending-test",
      action: "update_deal",
      resource: "crm:deal:2",
      payload: {
        stage: "closed-won",
      },
    },
  },
  {
    id: "deny",
    title: "Change Deal Owner",
    description: "Attempt to change deal owner (always denied)",
    expectedDecision: "deny",
    icon: ShieldX,
    iconColor: "text-red-500",
    payload: {
      instance_id: "demo-deny-test",
      action: "update_deal",
      resource: "crm:deal:3",
      payload: {
        owner: "new-owner@company.com",
      },
    },
  },
];

const decisionConfig = {
  allow: {
    label: "Allowed",
    icon: CheckCircle2,
    className: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
  },
  pending_approval: {
    label: "Pending Approval",
    icon: Clock,
    className: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
  },
  deny: {
    label: "Denied",
    icon: XCircle,
    className: "text-red-600 dark:text-red-400 bg-red-500/10",
  },
} as const;

export default function DemoPage() {
  const { getDashboardHeaders, onUnauthorized } = useAppAuth();

  const [setupStatus, setSetupStatus] = React.useState<DemoStatus>("idle");
  const [setupMessage, setSetupMessage] = React.useState<string>("");

  // Demo agent ID and credential from bootstrap (per-tenant)
  const [demoAgentId, setDemoAgentId] = React.useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    try { return sessionStorage.getItem(DEMO_AGENT_ID_STORAGE_KEY); } catch { return null; }
  });
  const [demoCredential, setDemoCredential] = React.useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    try { return sessionStorage.getItem(DEMO_CREDENTIAL_STORAGE_KEY); } catch { return null; }
  });

  const [actionResults, setActionResults] = React.useState<Record<string, ActionResult>>({});
  const [actionLoading, setActionLoading] = React.useState<Record<string, boolean>>({});

  const persistDemo = React.useCallback((agentId: string, cred: string) => {
    setDemoAgentId(agentId);
    setDemoCredential(cred);
    try {
      sessionStorage.setItem(DEMO_AGENT_ID_STORAGE_KEY, agentId);
      sessionStorage.setItem(DEMO_CREDENTIAL_STORAGE_KEY, cred);
    } catch { /* ignore */ }
  }, []);

  // Pending approvals state
  const [pendingApprovals, setPendingApprovals] = React.useState<PendingApproval[]>([]);
  const [approvalLoading, setApprovalLoading] = React.useState<Record<string, boolean>>({});
  const [approvalResults, setApprovalResults] = React.useState<Record<string, ApprovalResult>>({});
  const [isPolling, setIsPolling] = React.useState(false);
  const [slackStatus, setSlackStatus] = React.useState<{ enabled: boolean; channel_id?: string }>({ enabled: false });
  const [crmRefreshTrigger, setCrmRefreshTrigger] = React.useState(0);

  // Fetch pending approvals (dashboard auth)
  const fetchPendingApprovals = React.useCallback(async () => {
    try {
      const headers = getDashboardHeaders();
      const response = await fetch(`${API_URL}/v1/dashboard/demo/approvals/pending`, { headers });
      if (response.status === 401) { onUnauthorized(); return; }
      if (response.ok) {
        const data = await response.json();
        setPendingApprovals(data.approvals || []);
      }
    } catch { /* silently fail for polling */ }
  }, [getDashboardHeaders, onUnauthorized]);

  // Poll for pending approvals when setup is complete
  React.useEffect(() => {
    if (setupStatus !== "success") return;
    fetchPendingApprovals();
    setIsPolling(true);
    const interval = setInterval(fetchPendingApprovals, 5000);
    return () => { setIsPolling(false); clearInterval(interval); };
  }, [setupStatus, fetchPendingApprovals]);

  // Fetch Slack status when setup succeeds
  React.useEffect(() => {
    if (setupStatus !== "success") return;
    let cancelled = false;
    const headers = getDashboardHeaders();
    fetch(`${API_URL}/v1/dashboard/demo/slack-status`, { headers })
      .then((r) => r.ok ? r.json() : { enabled: false })
      .then((data) => { if (!cancelled) setSlackStatus({ enabled: !!data.enabled, channel_id: data.channel_id }); })
      .catch(() => { if (!cancelled) setSlackStatus({ enabled: false }); });
    return () => { cancelled = true; };
  }, [setupStatus, getDashboardHeaders]);

  const pollApprovalStatus = React.useCallback(async (approvalId: string) => {
    const headers = getDashboardHeaders();
    const res = await fetch(`${API_URL}/v1/dashboard/demo/approvals/${approvalId}`, { headers });
    if (!res.ok) throw new Error("Failed to fetch");
    const data = await res.json();
    return { status: data.status, decided_by: data.decided_by, decided_at: data.decided_at };
  }, [getDashboardHeaders]);

  const handleSetup = async () => {
    setSetupStatus("loading");
    setSetupMessage("");
    setDemoAgentId(null);
    setDemoCredential(null);
    try {
      sessionStorage.removeItem(DEMO_CREDENTIAL_STORAGE_KEY);
      sessionStorage.removeItem(DEMO_AGENT_ID_STORAGE_KEY);
    } catch { /* ignore */ }

    try {
      const headers = getDashboardHeaders();
      const response = await fetch(`${API_URL}/v1/dashboard/demo/bootstrap`, {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({
          fake_crm_url: process.env.NEXT_PUBLIC_FAKE_CRM_URL || "http://localhost:4000",
        }),
      });

      if (response.status === 401) { onUnauthorized(); return; }
      const data = await response.json();

      if (data.success) {
        setSetupStatus("success");
        setSetupMessage("Demo environment ready");
        if (data.agent_id && data.agent_credential) {
          persistDemo(data.agent_id, data.agent_credential);
        }
        setActionResults({});
        setApprovalResults({});
        fetchPendingApprovals();
      } else {
        setSetupStatus("error");
        setSetupMessage(data.errors?.join(", ") || "Setup failed");
      }
    } catch (err) {
      setSetupStatus("error");
      setSetupMessage(err instanceof Error ? err.message : "Network error");
    }
  };

  const handleAction = async (action: DemoAction) => {
    if (!demoAgentId || !demoCredential) return;
    setActionLoading((prev) => ({ ...prev, [action.id]: true }));

    try {
      const response = await fetch(`${API_URL}/v1/agent-tool-call`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${demoAgentId}:${demoCredential}`,
        },
        body: JSON.stringify(action.payload),
      });

      const data = await response.json();

      setActionResults((prev) => ({
        ...prev,
        [action.id]: {
          decision: data.decision,
          receipt_id: data.receipt_id,
          approval_id: data.approval_id,
          reason: data.reason,
          tool_response: data.tool_response,
        },
      }));

      if (data.decision === "allow" || data.decision === "pending_approval") {
        setCrmRefreshTrigger((t) => t + 1);
      }
      if (data.decision === "pending_approval") {
        setTimeout(fetchPendingApprovals, 500);
      }
    } catch (err) {
      setActionResults((prev) => ({
        ...prev,
        [action.id]: {
          error: err instanceof Error ? err.message : "Request failed",
        },
      }));
    } finally {
      setActionLoading((prev) => ({ ...prev, [action.id]: false }));
    }
  };

  const handleApprovalDecision = async (approvalId: string, decision: "approved" | "denied") => {
    setApprovalLoading((prev) => ({ ...prev, [approvalId]: true }));

    try {
      const headers = getDashboardHeaders();
      const response = await fetch(`${API_URL}/v1/dashboard/demo/approvals/${approvalId}/decide`, {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ decision, decided_by: "Demo User" }),
      });

      if (response.status === 401) { onUnauthorized(); return; }
      const data = await response.json();

      setApprovalResults((prev) => ({
        ...prev,
        [approvalId]: {
          success: data.success !== false,
          decision,
          receipt_id: data.receipt_id,
          message: data.message,
          error: data.error,
        },
      }));

      if (data.success !== false) {
        setCrmRefreshTrigger((t) => t + 1);
        setTimeout(() => {
          setPendingApprovals((prev) => prev.filter((a) => a.id !== approvalId));
        }, 2000);
      }
    } catch (err) {
      setApprovalResults((prev) => ({
        ...prev,
        [approvalId]: {
          success: false,
          decision,
          error: err instanceof Error ? err.message : "Request failed",
        },
      }));
    } finally {
      setApprovalLoading((prev) => ({ ...prev, [approvalId]: false }));
    }
  };

  const handleResetFakeCrm = async () => {
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_FAKE_CRM_URL || "http://localhost:4000"}/reset`,
        {
          method: "POST",
          headers: { "X-API-Key": "demo-api-key-12345" },
        }
      );
      setActionResults({});
      setApprovalResults({});
    } catch { /* Ignore errors */ }
  };

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          Interactive Demo
        </p>
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight mt-1">
          Demo Mode
        </h1>
        <p className="mt-1 text-neutral-500 dark:text-neutral-400">
          Experience Relynt&apos;s authorization flow with your Slack channel and live CRM state.
        </p>
      </div>

      {/* Status bar: Backend / Slack */}
      {setupStatus === "success" && (
        <div className="flex flex-wrap items-center gap-4 px-4 py-2 rounded-lg bg-neutral-100 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700">
          <span className="flex items-center gap-1.5 text-sm text-neutral-600 dark:text-neutral-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Backend
          </span>
          <span className="flex items-center gap-1.5 text-sm text-neutral-600 dark:text-neutral-300">
            <span className="w-2 h-2 rounded-full bg-[#4A154B]" />
            {slackStatus.enabled ? "Slack connected" : "Slack simulator"}
          </span>
        </div>
      )}

      {/* Flow Diagram */}
      <FlowDiagram
        defaultExpanded={setupStatus !== "success"}
        approvalLabel={slackStatus.enabled ? "Slack Approval" : undefined}
      />

      {/* Setup Section */}
      <div
        className={cn(
          "rounded-xl p-6",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">
              1. Setup Demo Environment
            </h2>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
              Creates a demo agent, policy, and connector within your organization.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {setupStatus === "success" && (
              <button
                type="button"
                onClick={handleResetFakeCrm}
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg",
                  "text-sm font-medium",
                  "text-neutral-600 dark:text-neutral-400",
                  "bg-neutral-100 dark:bg-neutral-800",
                  "hover:bg-neutral-200 dark:hover:bg-neutral-700",
                  "transition-colors"
                )}
              >
                <RefreshCw className="h-4 w-4" />
                Reset CRM Data
              </button>
            )}
            <button
              type="button"
              onClick={handleSetup}
              disabled={setupStatus === "loading"}
              className={cn(
                "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg",
                "text-sm font-medium",
                "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900",
                "hover:bg-neutral-800 dark:hover:bg-neutral-100",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "transition-colors"
              )}
            >
              {setupStatus === "loading" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Setting up...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  {setupStatus === "success" ? "Re-run Setup" : "Setup Demo"}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Setup Status */}
        {setupMessage && (
          <div
            className={cn(
              "mt-4 px-4 py-3 rounded-lg text-sm",
              setupStatus === "success"
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "bg-red-500/10 text-red-600 dark:text-red-400"
            )}
          >
            {setupMessage}
          </div>
        )}
      </div>

      {/* Main + CRM sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
      {/* Demo Actions */}
      <div
        className={cn(
          "rounded-xl overflow-hidden",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800">
          <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">
            2. Test Authorization Scenarios
          </h2>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            Each action demonstrates a different policy decision outcome.
          </p>
        </div>

        <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
          {DEMO_ACTIONS.map((action) => {
            const result = actionResults[action.id];
            const isLoading = actionLoading[action.id];
            const ActionIcon = action.icon;

            return (
              <div key={action.id} className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-start gap-6">
                  {/* Action Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "p-2.5 rounded-lg",
                          "bg-neutral-100 dark:bg-neutral-800"
                        )}
                      >
                        <ActionIcon className={cn("h-5 w-5", action.iconColor)} />
                      </div>
                      <div>
                        <h3 className="font-medium text-neutral-900 dark:text-white">
                          {action.title}
                        </h3>
                        <p className="text-sm text-neutral-500 dark:text-neutral-400">
                          {action.description}
                        </p>
                      </div>
                    </div>

                    {/* Expected outcome */}
                    <div className="mt-4 flex items-center gap-2">
                      <span className="text-xs text-neutral-400 dark:text-neutral-500">
                        Expected:
                      </span>
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded text-xs font-medium",
                          decisionConfig[action.expectedDecision].className
                        )}
                      >
                        {decisionConfig[action.expectedDecision].label}
                      </span>
                    </div>

                    {/* Payload preview with diff */}
                    <div className="mt-3 space-y-2">
                      <code className="text-xs text-neutral-400 dark:text-neutral-500 bg-neutral-100 dark:bg-neutral-800 px-2 py-1 rounded">
                        {action.payload.action} → {action.payload.resource}
                      </code>
                      <InlineDiff payload={action.payload.payload} />
                    </div>
                  </div>

                  {/* Action Button & Result */}
                  <div className="flex flex-col items-stretch lg:items-end gap-4 lg:min-w-[280px]">
                    <button
                      type="button"
                      onClick={() => handleAction(action)}
                      disabled={isLoading || setupStatus !== "success"}
                      className={cn(
                        "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg",
                        "text-sm font-medium",
                        "bg-neutral-100 dark:bg-neutral-800",
                        "text-neutral-900 dark:text-white",
                        "hover:bg-neutral-200 dark:hover:bg-neutral-700",
                        "disabled:opacity-50 disabled:cursor-not-allowed",
                        "transition-colors"
                      )}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Executing...
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4" />
                          Run Action
                        </>
                      )}
                    </button>

                    {/* Result */}
                    {result && (
                      <div
                        className={cn(
                          "w-full p-4 rounded-lg",
                          "bg-neutral-50 dark:bg-neutral-800/50",
                          "border border-neutral-200 dark:border-neutral-700"
                        )}
                      >
                        {result.error ? (
                          <div className="text-sm text-red-600 dark:text-red-400">
                            Error: {result.error}
                          </div>
                        ) : (
                          <div className="space-y-2">
                            {/* Decision badge */}
                            {result.decision && (
                              <div className="flex items-center gap-2">
                                {(() => {
                                  const config = decisionConfig[result.decision];
                                  const Icon = config.icon;
                                  return (
                                    <>
                                      <Icon className={cn("h-4 w-4", config.className.split(" ")[0])} />
                                      <span
                                        className={cn(
                                          "px-2 py-0.5 rounded text-xs font-medium",
                                          config.className
                                        )}
                                      >
                                        {config.label}
                                      </span>
                                    </>
                                  );
                                })()}
                              </div>
                            )}

                            {/* Receipt ID */}
                            {result.receipt_id && (
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-neutral-400">Receipt:</span>
                                <a
                                  href={`/app/receipts/${result.receipt_id}`}
                                  className="text-xs font-mono text-neutral-600 dark:text-neutral-300 hover:underline inline-flex items-center gap-1"
                                >
                                  {result.receipt_id.slice(0, 8)}...
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              </div>
                            )}

                            {/* Reason */}
                            {result.reason && (
                              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                {result.reason}
                              </p>
                            )}

                            {/* CRM / tool response */}
                            {result.tool_response && (
                              <div className="mt-2">
                                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1.5">
                                  CRM response
                                </p>
                                {typeof result.tool_response === "object" &&
                                result.tool_response !== null &&
                                !Array.isArray(result.tool_response) ? (
                                  <DiffViewer
                                    payload={result.tool_response as Record<string, unknown>}
                                    className="text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 overflow-hidden"
                                  />
                                ) : (
                                  <pre className="p-2 rounded bg-neutral-100 dark:bg-neutral-900 overflow-auto max-h-32 text-neutral-600 dark:text-neutral-400 text-xs">
                                    {JSON.stringify(result.tool_response, null, 2)}
                                  </pre>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pending Approvals - Live Slack or Simulator */}
      {setupStatus === "success" && (
        <div
          className={cn(
            "rounded-xl overflow-hidden",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}
        >
          <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-[#4A154B]" />
                  3. {slackStatus.enabled ? "Live Slack Approvals" : "Approval Simulator"}
                </h2>
                <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                  {slackStatus.enabled
                    ? "Approval requests are sent to your Slack channel. Approve or deny there, or below as fallback."
                    : "Simulate Slack approval workflow without a real Slack connection."}
                </p>
              </div>
              {isPolling && !slackStatus.enabled && (
                <span className="text-xs text-neutral-400 dark:text-neutral-500 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Polling for approvals
                </span>
              )}
            </div>
          </div>

          <div className="p-6">
            {pendingApprovals.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="h-12 w-12 text-neutral-300 dark:text-neutral-700 mx-auto" />
                <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400">
                  No pending approvals
                </p>
                <p className="mt-1 text-xs text-neutral-400 dark:text-neutral-500">
                  Run the &quot;Stage to Closed-Won&quot; action above to create one
                </p>
              </div>
            ) : slackStatus.enabled ? (
              <div className="space-y-4">
                {pendingApprovals.map((approval) => (
                  <SlackLiveStatus
                    key={approval.id}
                    approval={approval}
                    channelId={slackStatus.channel_id}
                    receiptsPath="/app/receipts"
                    pollApprovalStatus={pollApprovalStatus}
                  />
                ))}
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-2">
                  You can also approve or deny below if Slack is not reachable.
                </p>
                <div className="space-y-4 mt-4">
                  {pendingApprovals.map((approval) => (
                    <SlackSimulator
                      key={approval.id}
                      approval={approval}
                      onDecide={handleApprovalDecision}
                      isLoading={approvalLoading[approval.id]}
                      result={approvalResults[approval.id]}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingApprovals.map((approval) => (
                  <SlackSimulator
                    key={approval.id}
                    approval={approval}
                    onDecide={handleApprovalDecision}
                    isLoading={approvalLoading[approval.id]}
                    result={approvalResults[approval.id]}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Info Section */}
      <div
        className={cn(
          "rounded-xl p-6",
          "bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <h3 className="font-medium text-neutral-900 dark:text-white">
          How the Demo Works
        </h3>
        <ul className="mt-3 space-y-2 text-sm text-neutral-500 dark:text-neutral-400">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 mt-0.5 text-emerald-500 flex-shrink-0" />
            <span>
              <strong className="text-neutral-700 dark:text-neutral-300">Allow:</strong>{" "}
              Small amount changes (&le;$5,000) are automatically approved.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Clock className="h-4 w-4 mt-0.5 text-amber-500 flex-shrink-0" />
            <span>
              <strong className="text-neutral-700 dark:text-neutral-300">Pending:</strong>{" "}
              Stage changes to &quot;closed-won&quot; or &quot;closed-lost&quot; require approval. Use the simulator above!
            </span>
          </li>
          <li className="flex items-start gap-2">
            <XCircle className="h-4 w-4 mt-0.5 text-red-500 flex-shrink-0" />
            <span>
              <strong className="text-neutral-700 dark:text-neutral-300">Deny:</strong>{" "}
              Changing the deal owner field is always blocked by policy.
            </span>
          </li>
        </ul>
      </div>
        </div>

        {/* CRM sidebar - sticky on desktop */}
        {setupStatus === "success" && (
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-4">
              <CrmStatePanelDashboard
                apiUrl={API_URL}
                getDashboardHeaders={getDashboardHeaders}
                refreshTrigger={crmRefreshTrigger}
                className="rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden bg-white dark:bg-neutral-900"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Wrapper for CrmStatePanel that uses dashboard auth instead of admin key
function CrmStatePanelDashboard({
  apiUrl,
  getDashboardHeaders,
  refreshTrigger,
  className,
}: {
  apiUrl: string;
  getDashboardHeaders: () => Record<string, string>;
  refreshTrigger: number;
  className?: string;
}) {
  const [deals, setDeals] = React.useState<unknown[] | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const headers = getDashboardHeaders();
    fetch(`${apiUrl}/v1/dashboard/demo/crm-state`, { headers })
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (!cancelled) {
          setDeals(Array.isArray(data) ? data : data?.deals ?? null);
          setLoading(false);
        }
      })
      .catch(() => { if (!cancelled) { setDeals(null); setLoading(false); } });
    return () => { cancelled = true; };
  }, [apiUrl, getDashboardHeaders, refreshTrigger]);

  return (
    <div className={className}>
      <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
        <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
          Live CRM State
        </h3>
      </div>
      <div className="p-4">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-neutral-400" />
          </div>
        ) : !deals ? (
          <p className="text-xs text-neutral-400 text-center py-4">CRM unavailable</p>
        ) : deals.length === 0 ? (
          <p className="text-xs text-neutral-400 text-center py-4">No deals</p>
        ) : (
          <div className="space-y-3">
            {deals.map((deal: unknown, i: number) => {
              const d = deal as Record<string, unknown>;
              return (
                <div key={String(d.id ?? i)} className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700">
                  <p className="text-sm font-medium text-neutral-900 dark:text-white">{String(d.name ?? d.id ?? `Deal ${i + 1}`)}</p>
                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-neutral-500 dark:text-neutral-400">
                    {d.amount !== undefined && <span>Amount: ${String(d.amount)}</span>}
                    {d.stage !== undefined && <span>Stage: {String(d.stage)}</span>}
                    {d.owner !== undefined && <span>Owner: {String(d.owner)}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
