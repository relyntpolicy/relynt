import { cn } from "@/lib/cn";
import {
  MoreHorizontal,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Shield,
  ChevronRight,
} from "lucide-react";

const POLICIES = [
  {
    id: "policy_crm_updates",
    name: "CRM Deal Updates",
    description: "Controls updates to CRM deals, requires approval for high-value changes",
    version: "v2.3",
    status: "active",
    rules: 5,
    lastModified: "2 days ago",
  },
  {
    id: "policy_email_send",
    name: "Email Sending",
    description: "Governs email sending permissions and recipient limits",
    version: "v1.8",
    status: "active",
    rules: 3,
    lastModified: "1 week ago",
  },
  {
    id: "policy_ticket_create",
    name: "Support Ticket Creation",
    description: "Allows ticket creation with priority escalation rules",
    version: "v3.1",
    status: "active",
    rules: 4,
    lastModified: "3 days ago",
  },
  {
    id: "policy_inventory",
    name: "Inventory Management",
    description: "Controls inventory updates with threshold-based approvals",
    version: "v1.2",
    status: "draft",
    rules: 6,
    lastModified: "1 day ago",
  },
  {
    id: "policy_refunds",
    name: "Refund Processing",
    description: "Requires approval for refunds above $500, auto-approve below",
    version: "v2.0",
    status: "active",
    rules: 4,
    lastModified: "5 days ago",
  },
  {
    id: "policy_analytics",
    name: "Analytics Access",
    description: "Read-only access to analytics data and report generation",
    version: "v1.0",
    status: "deprecated",
    rules: 2,
    lastModified: "2 weeks ago",
  },
] as const;

const statusConfig = {
  active: {
    label: "Active",
    icon: CheckCircle2,
    className: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
  },
  draft: {
    label: "Draft",
    icon: Clock,
    className: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
  },
  deprecated: {
    label: "Deprecated",
    icon: AlertTriangle,
    className: "text-neutral-500 bg-neutral-500/10",
  },
} as const;

export default function PoliciesPage() {
  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight">
            Policies
          </h1>
          <p className="mt-1 text-neutral-500 dark:text-neutral-400">
            Define and manage authorization rules for agent actions.
          </p>
        </div>
        <button
          type="button"
          className={cn(
            "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg",
            "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-medium text-sm",
            "hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/50 focus-visible:ring-offset-2"
          )}
        >
          <Plus className="h-4 w-4" />
          Create Policy
        </button>
      </div>

      {/* Policies list */}
      <div
        className={cn(
          "rounded-xl overflow-hidden",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <div className="divide-y divide-neutral-100 dark:divide-white/[0.06]">
          {POLICIES.map((policy) => {
            const status = statusConfig[policy.status];
            const StatusIcon = status.icon;
            return (
              <div
                key={policy.id}
                className="px-5 py-4 flex items-center gap-4 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors cursor-pointer group"
              >
                {/* Icon */}
                <div className="p-2.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 shrink-0">
                  <Shield className="h-5 w-5 text-neutral-700 dark:text-white" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-neutral-900 dark:text-white">
                      {policy.name}
                    </h3>
                    <code className="text-xs text-neutral-500 dark:text-neutral-600 bg-neutral-100 dark:bg-neutral-900 px-1.5 py-0.5 rounded font-mono">
                      {policy.version}
                    </code>
                  </div>
                  <p className="text-sm text-neutral-500 mt-0.5 truncate">
                    {policy.description}
                  </p>
                </div>

                {/* Meta */}
                <div className="hidden sm:flex items-center gap-6 shrink-0">
                  <div className="text-right">
                    <p className="text-sm font-medium text-neutral-900 dark:text-white">{policy.rules}</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-600">rules</p>
                  </div>
                  <div className="text-right min-w-[80px]">
                    <p className="text-xs text-neutral-500">{policy.lastModified}</p>
                  </div>
                </div>

                {/* Status */}
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium shrink-0",
                    status.className
                  )}
                >
                  <StatusIcon className="h-3.5 w-3.5" />
                  {status.label}
                </span>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    className={cn(
                      "p-1.5 rounded-lg text-neutral-400 dark:text-neutral-600",
                      "hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors",
                      "opacity-0 group-hover:opacity-100"
                    )}
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                  <ChevronRight className="h-4 w-4 text-neutral-300 dark:text-neutral-700 group-hover:text-neutral-500 transition-colors" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
