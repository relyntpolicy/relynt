import { cn } from "@/lib/cn";
import {
  Bot,
  MoreHorizontal,
  Plus,
  Activity,
} from "lucide-react";

const AGENTS = [
  {
    id: "agent_sales_copilot",
    name: "Sales Copilot",
    description: "Assists sales team with CRM updates and deal management",
    status: "active",
    lastSeen: "2 min ago",
    requestsToday: 342,
    approvalRate: 97.2,
  },
  {
    id: "agent_marketing_bot",
    name: "Marketing Bot",
    description: "Manages email campaigns and content scheduling",
    status: "active",
    lastSeen: "5 min ago",
    requestsToday: 128,
    approvalRate: 94.5,
  },
  {
    id: "agent_support_agent",
    name: "Support Agent",
    description: "Handles ticket creation and customer inquiries",
    status: "active",
    lastSeen: "12 min ago",
    requestsToday: 567,
    approvalRate: 99.1,
  },
  {
    id: "agent_inventory_bot",
    name: "Inventory Bot",
    description: "Manages inventory levels and stock updates",
    status: "paused",
    lastSeen: "1 hour ago",
    requestsToday: 45,
    approvalRate: 88.9,
  },
  {
    id: "agent_finance_agent",
    name: "Finance Agent",
    description: "Processes refunds and financial transactions",
    status: "active",
    lastSeen: "25 min ago",
    requestsToday: 89,
    approvalRate: 95.3,
  },
  {
    id: "agent_analytics_bot",
    name: "Analytics Bot",
    description: "Generates reports and updates dashboards",
    status: "inactive",
    lastSeen: "3 days ago",
    requestsToday: 0,
    approvalRate: 100,
  },
] as const;

const statusConfig = {
  active: {
    label: "Active",
    dotColor: "bg-emerald-500",
    textColor: "text-emerald-600 dark:text-emerald-400",
  },
  paused: {
    label: "Paused",
    dotColor: "bg-amber-500",
    textColor: "text-amber-600 dark:text-amber-400",
  },
  inactive: {
    label: "Inactive",
    dotColor: "bg-neutral-400 dark:bg-neutral-600",
    textColor: "text-neutral-500",
  },
} as const;

export default function AgentsPage() {
  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight">
            Agents
          </h1>
          <p className="mt-1 text-neutral-500 dark:text-neutral-400">
            Manage and monitor your registered AI agents.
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
          Register Agent
        </button>
      </div>

      {/* Agents grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {AGENTS.map((agent) => {
          const status = statusConfig[agent.status];
          return (
            <div
              key={agent.id}
              className={cn(
                "group rounded-xl p-5",
                "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
                "hover:border-neutral-300 dark:hover:border-neutral-700",
                "transition-all duration-200 cursor-pointer"
              )}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-neutral-100 dark:bg-neutral-800">
                    <Bot className="h-5 w-5 text-neutral-700 dark:text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900 dark:text-white">
                      {agent.name}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className={cn("h-1.5 w-1.5 rounded-full", status.dotColor)} />
                      <span className={cn("text-xs font-medium", status.textColor)}>
                        {status.label}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className={cn(
                    "p-1.5 rounded-lg text-neutral-400 dark:text-neutral-600",
                    "hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-white/[0.06] transition-colors",
                    "opacity-0 group-hover:opacity-100"
                  )}
                >
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-3 text-sm text-neutral-500 dark:text-neutral-400 line-clamp-2">
                {agent.description}
              </p>

              <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-800 grid grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center gap-1.5">
                    <Activity className="h-3.5 w-3.5 text-neutral-400 dark:text-neutral-600" />
                    <p className="text-lg font-semibold text-neutral-900 dark:text-white">
                      {agent.requestsToday.toLocaleString()}
                    </p>
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">Requests today</p>
                </div>
                <div>
                  <p className="text-lg font-semibold text-neutral-900 dark:text-white">
                    {agent.approvalRate}%
                  </p>
                  <p className="text-xs text-neutral-500 mt-0.5">Approval rate</p>
                </div>
              </div>

              <p className="mt-3 text-xs text-neutral-400 dark:text-neutral-600">
                Last seen {agent.lastSeen}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
