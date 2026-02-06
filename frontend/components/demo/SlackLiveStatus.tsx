"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import {
  MessageSquare,
  Loader2,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Clock,
} from "lucide-react";

export interface PendingApprovalForSlack {
  id: string;
  agent_id: string;
  agent_name: string;
  action: string;
  resource: string;
  payload: Record<string, unknown>;
  risk_level: "low" | "medium" | "high";
  request_summary: string | null;
  created_at: string;
  expires_at: string | null;
}

interface SlackLiveStatusProps {
  approval: PendingApprovalForSlack;
  channelId?: string;
  receiptsPath?: string;
  pollApprovalStatus: (approvalId: string) => Promise<{
    status: string;
    decided_by?: string | null;
    decided_at?: string | null;
  }>;
}

export function SlackLiveStatus({
  approval,
  channelId,
  receiptsPath = "/app/receipts",
  pollApprovalStatus,
}: SlackLiveStatusProps) {
  const [status, setStatus] = React.useState<"pending" | "approved" | "denied" | "expired">("pending");
  const [decidedBy, setDecidedBy] = React.useState<string | null>(null);
  const [decidedAt, setDecidedAt] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (status !== "pending") return;
    const t = setInterval(async () => {
      try {
        const data = await pollApprovalStatus(approval.id);
        if (data.status === "approved" || data.status === "denied" || data.status === "expired") {
          setStatus(data.status);
          setDecidedBy(data.decided_by ?? null);
          setDecidedAt(data.decided_at ?? null);
        }
      } catch {
        // ignore poll errors
      }
    }, 2000);
    return () => clearInterval(t);
  }, [approval.id, status, pollApprovalStatus]);

  const isResolved = status === "approved" || status === "denied" || status === "expired";

  return (
    <div
      className={cn(
        "rounded-xl overflow-hidden",
        "bg-white dark:bg-neutral-900",
        "border-2 border-[#4A154B]/30 dark:border-[#4A154B]/50",
        "shadow-lg"
      )}
    >
      <div className="px-5 py-3 bg-[#4A154B] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-white" />
          <span className="font-semibold text-white">Live Slack Approvals</span>
        </div>
        {channelId && (
          <span className="text-xs text-white/80">Channel ID: {channelId}</span>
        )}
      </div>

      <div className="p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-neutral-900 dark:text-white">
              Approval request sent to your Slack channel
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              {approval.action} on {approval.resource} · Check Slack to Approve or Deny
            </p>
          </div>
        </div>

        {!isResolved ? (
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500" />
            </span>
            <span className="text-sm font-medium">Waiting for decision in Slack…</span>
            <Loader2 className="h-4 w-4 animate-spin" />
          </div>
        ) : (
          <div
            className={cn(
              "rounded-lg p-4 flex items-center justify-between",
              status === "approved" && "bg-emerald-500/10 border border-emerald-500/30",
              status === "denied" && "bg-red-500/10 border border-red-500/30",
              status === "expired" && "bg-neutral-500/10 border border-neutral-500/30"
            )}
          >
            <div className="flex items-center gap-3">
              {status === "approved" && (
                <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              )}
              {status === "denied" && (
                <XCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
              )}
              {status === "expired" && (
                <Clock className="h-6 w-6 text-neutral-500" />
              )}
              <div>
                <p className="font-medium text-neutral-900 dark:text-white capitalize">
                  {status === "approved" && "Approved"}
                  {status === "denied" && "Denied"}
                  {status === "expired" && "Expired"}
                </p>
                {(decidedBy || decidedAt) && (
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                    {decidedBy && (
                      <span>
                        {decidedBy.startsWith("slack:") ? "Via Slack" : decidedBy}
                      </span>
                    )}
                    {decidedAt && (
                      <span>
                        {decidedBy ? " · " : ""}
                        {new Date(decidedAt).toLocaleString()}
                      </span>
                    )}
                  </p>
                )}
              </div>
            </div>
            <a
              href={receiptsPath}
              className="text-sm font-medium text-[#4A154B] dark:text-[#E01E5A] hover:underline flex items-center gap-1"
            >
              View receipts
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
