import { cn } from "@/lib/cn";
import {
  Bot,
  FileText,
  Receipt,
  TrendingUp,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowUpRight,
} from "lucide-react";

const STATS = [
  {
    label: "Total Agents",
    value: "12",
    change: "+2 this week",
    icon: Bot,
  },
  {
    label: "Active Policies",
    value: "8",
    change: "3 pending review",
    icon: FileText,
  },
  {
    label: "Receipts (24h)",
    value: "1,247",
    change: "+18% from yesterday",
    icon: Receipt,
  },
  {
    label: "Approval Rate",
    value: "94.2%",
    change: "Above target",
    icon: TrendingUp,
  },
] as const;

const RECENT_ACTIVITY = [
  {
    id: "rcpt_8x2k4m",
    action: "update_deal",
    resource: "crm:deal:abc123",
    agent: "sales-copilot",
    status: "approved",
    time: "2 min ago",
  },
  {
    id: "rcpt_7y3l5n",
    action: "send_email",
    resource: "email:campaign:q4-outreach",
    agent: "marketing-bot",
    status: "pending",
    time: "5 min ago",
  },
  {
    id: "rcpt_6z4m6o",
    action: "create_ticket",
    resource: "support:ticket:new",
    agent: "support-agent",
    status: "approved",
    time: "12 min ago",
  },
  {
    id: "rcpt_5a5n7p",
    action: "update_inventory",
    resource: "inventory:sku:12345",
    agent: "inventory-bot",
    status: "denied",
    time: "18 min ago",
  },
] as const;

const statusConfig = {
  approved: {
    label: "Approved",
    icon: CheckCircle2,
    className: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
  },
  pending: {
    label: "Pending",
    icon: Clock,
    className: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
  },
  denied: {
    label: "Denied",
    icon: XCircle,
    className: "text-red-600 dark:text-red-400 bg-red-500/10",
  },
} as const;

export default function OverviewPage() {
  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight">
          Overview
        </h1>
        <p className="mt-1 text-neutral-500 dark:text-neutral-400">
          Monitor your AI agent activity and authorization metrics.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map(({ label, value, change, icon: Icon }) => (
          <div
            key={label}
            className={cn(
              "group rounded-xl p-5",
              "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
              "hover:border-neutral-300 dark:hover:border-neutral-700",
              "transition-all duration-200"
            )}
          >
            <div className="flex items-center justify-between">
              <div className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-800">
                <Icon className="h-4 w-4 text-neutral-700 dark:text-white" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-neutral-300 dark:text-neutral-600 group-hover:text-neutral-400 transition-colors" />
            </div>
            <div className="mt-4">
              <p className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight">
                {value}
              </p>
              <p className="text-sm text-neutral-500 mt-0.5">{label}</p>
            </div>
            <p className="mt-3 text-xs text-neutral-400 dark:text-neutral-500">{change}</p>
          </div>
        ))}
      </div>

      {/* Recent activity */}
      <div
        className={cn(
          "rounded-xl overflow-hidden",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
          <h2 className="text-base font-semibold text-neutral-900 dark:text-white">Recent Activity</h2>
          <p className="text-sm text-neutral-500 mt-0.5">
            Latest agent authorization requests and decisions.
          </p>
        </div>
        <div className="divide-y divide-neutral-100 dark:divide-white/[0.06]">
          {RECENT_ACTIVITY.map((activity) => {
            const status = statusConfig[activity.status];
            const StatusIcon = status.icon;
            return (
              <div
                key={activity.id}
                className="px-5 py-4 flex items-center gap-4 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
              >
                <div className={cn("p-2 rounded-lg", status.className)}>
                  <StatusIcon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <code className="text-sm font-medium text-neutral-900 dark:text-white">
                      {activity.action}
                    </code>
                    <span className="text-neutral-400 dark:text-neutral-600">on</span>
                    <code className="text-sm text-neutral-500 dark:text-neutral-400 truncate">
                      {activity.resource}
                    </code>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-neutral-400 dark:text-neutral-500">
                      by {activity.agent}
                    </span>
                    <span className="text-neutral-300 dark:text-neutral-700">&middot;</span>
                    <span className="text-xs text-neutral-400 dark:text-neutral-600">
                      {activity.time}
                    </span>
                  </div>
                </div>
                <span
                  className={cn(
                    "px-2.5 py-1 rounded-md text-xs font-medium",
                    status.className
                  )}
                >
                  {status.label}
                </span>
              </div>
            );
          })}
        </div>
        <div className="px-5 py-3 border-t border-neutral-200 dark:border-neutral-800">
          <button
            type="button"
            className="text-sm text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
          >
            View all activity
          </button>
        </div>
      </div>
    </div>
  );
}
