import { cn } from "@/lib/cn";
import {
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
  Download,
  ChevronRight,
  Hash,
} from "lucide-react";

const RECEIPTS = [
  {
    id: "rcpt_8x2k4m9n1p",
    action: "update_deal",
    resource: "crm:deal:abc123",
    agent: "sales-copilot",
    decision: "allow",
    riskLevel: "medium",
    policyVersion: "v2.3",
    timestamp: "2024-01-15T14:32:18Z",
    approver: "john@company.com",
  },
  {
    id: "rcpt_7y3l5n8o2q",
    action: "send_email",
    resource: "email:campaign:q4-outreach",
    agent: "marketing-bot",
    decision: "pending_approval",
    riskLevel: "high",
    policyVersion: "v1.8",
    timestamp: "2024-01-15T14:28:45Z",
    approver: null,
  },
  {
    id: "rcpt_6z4m6o7p3r",
    action: "create_ticket",
    resource: "support:ticket:new",
    agent: "support-agent",
    decision: "allow",
    riskLevel: "low",
    policyVersion: "v3.1",
    timestamp: "2024-01-15T14:15:22Z",
    approver: null,
  },
  {
    id: "rcpt_5a5n7p6q4s",
    action: "update_inventory",
    resource: "inventory:sku:12345",
    agent: "inventory-bot",
    decision: "deny",
    riskLevel: "high",
    policyVersion: "v1.2",
    timestamp: "2024-01-15T14:08:33Z",
    approver: null,
  },
  {
    id: "rcpt_4b6o8q5r5t",
    action: "process_refund",
    resource: "payments:refund:rf_123",
    agent: "finance-agent",
    decision: "allow",
    riskLevel: "medium",
    policyVersion: "v2.0",
    timestamp: "2024-01-15T13:55:11Z",
    approver: "sarah@company.com",
  },
  {
    id: "rcpt_3c7p9r4s6u",
    action: "update_deal",
    resource: "crm:deal:xyz789",
    agent: "sales-copilot",
    decision: "allow",
    riskLevel: "low",
    policyVersion: "v2.3",
    timestamp: "2024-01-15T13:42:55Z",
    approver: null,
  },
] as const;

const decisionConfig = {
  allow: {
    label: "Allowed",
    icon: CheckCircle2,
    className: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
  },
  deny: {
    label: "Denied",
    icon: XCircle,
    className: "text-red-600 dark:text-red-400 bg-red-500/10",
  },
  pending_approval: {
    label: "Pending",
    icon: Clock,
    className: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
  },
} as const;

const riskConfig = {
  low: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
  medium: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
  high: "text-red-600 dark:text-red-400 bg-red-500/10",
} as const;

function formatTime(timestamp: string) {
  const date = new Date(timestamp);
  return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

function formatDate(timestamp: string) {
  const date = new Date(timestamp);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function ReceiptsPage() {
  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight">
            Receipts
          </h1>
          <p className="mt-1 text-neutral-500 dark:text-neutral-400">
            Audit trail of all agent authorization requests and decisions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg",
              "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
              "text-neutral-600 dark:text-neutral-300 text-sm font-medium",
              "hover:bg-neutral-50 dark:hover:bg-white/[0.06] hover:text-neutral-900 dark:hover:text-white transition-colors",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/50"
            )}
          >
            <Filter className="h-4 w-4" />
            Filter
          </button>
          <button
            type="button"
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg",
              "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
              "text-neutral-600 dark:text-neutral-300 text-sm font-medium",
              "hover:bg-neutral-50 dark:hover:bg-white/[0.06] hover:text-neutral-900 dark:hover:text-white transition-colors",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/50"
            )}
          >
            <Download className="h-4 w-4" />
            Export
          </button>
        </div>
      </div>

      {/* Receipts list */}
      <div
        className={cn(
          "rounded-xl overflow-hidden",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <div className="divide-y divide-neutral-100 dark:divide-white/[0.06]">
          {RECEIPTS.map((receipt) => {
            const decision = decisionConfig[receipt.decision];
            const DecisionIcon = decision.icon;
            return (
              <div
                key={receipt.id}
                className="px-5 py-4 hover:bg-neutral-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer group"
              >
                <div className="flex items-start gap-4">
                  {/* Status icon */}
                  <div className={cn("p-2 rounded-lg shrink-0", decision.className)}>
                    <DecisionIcon className="h-4 w-4" />
                  </div>

                  {/* Main content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <code className="text-sm font-medium text-neutral-900 dark:text-white bg-neutral-100 dark:bg-neutral-900 px-1.5 py-0.5 rounded">
                        {receipt.action}
                      </code>
                      <span className="text-neutral-400 dark:text-neutral-600 text-sm">on</span>
                      <span className="text-sm text-neutral-500 dark:text-neutral-400 font-mono truncate">
                        {receipt.resource}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 mt-2">
                      <div className="flex items-center gap-1.5 text-xs text-neutral-400 dark:text-neutral-600">
                        <Hash className="h-3 w-3" />
                        <span className="font-mono">{receipt.id}</span>
                      </div>
                      <span className="text-neutral-300 dark:text-neutral-700">&middot;</span>
                      <span className="text-xs text-neutral-500">{receipt.agent}</span>
                      <span className="text-neutral-300 dark:text-neutral-700">&middot;</span>
                      <span className="text-xs text-neutral-400 dark:text-neutral-600 font-mono">
                        {receipt.policyVersion}
                      </span>
                      {receipt.approver && (
                        <>
                          <span className="text-neutral-300 dark:text-neutral-700">&middot;</span>
                          <span className="text-xs text-neutral-500 dark:text-neutral-400">{receipt.approver}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Right side */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex flex-col items-end gap-1.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded text-xs font-medium capitalize",
                            riskConfig[receipt.riskLevel]
                          )}
                        >
                          {receipt.riskLevel}
                        </span>
                        <span
                          className={cn(
                            "px-2.5 py-1 rounded-md text-xs font-medium",
                            decision.className
                          )}
                        >
                          {decision.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-neutral-400 dark:text-neutral-600">
                        <span>{formatDate(receipt.timestamp)}</span>
                        <span>{formatTime(receipt.timestamp)}</span>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-neutral-300 dark:text-neutral-700 group-hover:text-neutral-500 transition-colors" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pagination */}
        <div className="px-5 py-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <span className="text-sm text-neutral-500">Showing 6 of 1,247 receipts</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              className={cn(
                "px-3 py-1.5 rounded-lg text-sm text-neutral-500 dark:text-neutral-400 font-medium",
                "hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-white/[0.06] transition-colors"
              )}
            >
              Previous
            </button>
            <button
              type="button"
              className={cn(
                "px-3 py-1.5 rounded-lg text-sm text-neutral-500 dark:text-neutral-400 font-medium",
                "hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-white/[0.06] transition-colors"
              )}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
