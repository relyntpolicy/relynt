"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import {
  Bot,
  Shield,
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
  Zap,
  Receipt,
  ChevronDown,
  ChevronUp,
  MessageSquare,
} from "lucide-react";

interface FlowDiagramProps {
  className?: string;
  defaultExpanded?: boolean;
  approvalLabel?: string;
}

const flowNodes = {
  agent: {
    label: "Agent",
    description: "AI agent requests action",
    icon: Bot,
    color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
  },
  gateway: {
    label: "Gateway",
    description: "Relynt intercepts request",
    icon: Shield,
    color: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30",
  },
  policy: {
    label: "Policy",
    description: "Rules evaluated",
    icon: FileText,
    color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30",
  },
  allow: {
    label: "ALLOW",
    description: "Action permitted",
    icon: CheckCircle2,
    color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  },
  pending: {
    label: "PENDING",
    description: "Needs approval",
    icon: Clock,
    color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
  },
  deny: {
    label: "DENY",
    description: "Action blocked",
    icon: XCircle,
    color: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30",
  },
  connector: {
    label: "Connector",
    description: "Execute action",
    icon: Zap,
    color: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30",
  },
  slack: {
    label: "Slack",
    description: "Human decision",
    icon: MessageSquare,
    color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
  },
  receipt: {
    label: "Receipt",
    description: "Signed audit record",
    icon: Receipt,
    color: "bg-neutral-500/10 text-neutral-600 dark:text-neutral-400 border-neutral-500/30",
  },
} as const;

function FlowNode({
  type,
  size = "md",
  labelOverride,
}: {
  type: keyof typeof flowNodes;
  size?: "sm" | "md";
  labelOverride?: string;
}) {
  const node = flowNodes[type];
  const Icon = node.icon;
  const label = labelOverride ?? node.label;

  return (
    <div className={cn("flex flex-col items-center", size === "sm" ? "gap-1" : "gap-1.5")}>
      <div
        className={cn(
          "rounded-xl border-2 flex items-center justify-center",
          node.color,
          size === "sm" ? "p-2" : "p-3"
        )}
      >
        <Icon className={size === "sm" ? "h-4 w-4" : "h-5 w-5"} />
      </div>
      <div className="text-center">
        <p
          className={cn(
            "font-semibold text-neutral-900 dark:text-white",
            size === "sm" ? "text-[11px]" : "text-sm"
          )}
        >
          {label}
        </p>
        <p
          className={cn(
            "text-neutral-500 dark:text-neutral-400",
            size === "sm" ? "text-[10px]" : "text-xs"
          )}
        >
          {node.description}
        </p>
      </div>
    </div>
  );
}

function HArrow() {
  return (
    <div className="flex items-center px-1">
      <div className="w-6 h-px bg-neutral-300 dark:bg-neutral-600" />
      <div className="w-0 h-0 border-t-[4px] border-t-transparent border-b-[4px] border-b-transparent border-l-[6px] border-l-neutral-300 dark:border-l-neutral-600" />
    </div>
  );
}

function VArrow({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className="h-4 w-px bg-neutral-300 dark:bg-neutral-600" />
      <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px] border-t-neutral-300 dark:border-t-neutral-600" />
    </div>
  );
}

/** Vertical line only (no arrowhead) */
function VLine({ className }: { className?: string }) {
  return (
    <div className={cn("flex justify-center", className)}>
      <div className="h-4 w-px bg-neutral-300 dark:bg-neutral-600" />
    </div>
  );
}

export function FlowDiagram({ className, defaultExpanded = true, approvalLabel }: FlowDiagramProps) {
  const [isExpanded, setIsExpanded] = React.useState(defaultExpanded);

  return (
    <div
      className={cn(
        "rounded-xl overflow-hidden",
        "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
        className
      )}
    >
      {/* Header */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
      >
        <div>
          <h2 className="text-lg font-semibold text-neutral-900 dark:text-white text-left">
            How Relynt Works
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 text-left">
            Authorization flow for AI agent actions
          </p>
        </div>
        {isExpanded ? (
          <ChevronUp className="h-5 w-5 text-neutral-400" />
        ) : (
          <ChevronDown className="h-5 w-5 text-neutral-400" />
        )}
      </button>

      {/* Diagram */}
      {isExpanded && (
        <div className="px-6 pb-6 pt-2">
          <div className="bg-neutral-50 dark:bg-neutral-800/30 rounded-lg p-6 overflow-x-auto">
            {/* ── Top row: Agent → Gateway → Policy ── */}
            <div className="flex items-center justify-center gap-1">
              <FlowNode type="agent" />
              <HArrow />
              <FlowNode type="gateway" />
              <HArrow />
              <FlowNode type="policy" />
            </div>

            {/* ── Branch: vertical line from Policy, then horizontal spread ── */}
            <VLine className="my-0" />

            {/* Horizontal rail with three drops */}
            <div className="relative mx-auto" style={{ maxWidth: 480 }}>
              {/* Horizontal line across all three columns */}
              <div className="absolute top-0 left-[16.67%] right-[16.67%] h-px bg-neutral-300 dark:bg-neutral-600" />
              {/* Three vertical drops with arrowheads */}
              <div className="flex justify-between">
                <div className="flex-1 flex justify-center">
                  <VArrow />
                </div>
                <div className="flex-1 flex justify-center">
                  <VArrow />
                </div>
                <div className="flex-1 flex justify-center">
                  <VArrow />
                </div>
              </div>
            </div>

            {/* ── Three outcome columns ── */}
            <div className="flex justify-between mx-auto" style={{ maxWidth: 480 }}>
              {/* ALLOW path */}
              <div className="flex-1 flex flex-col items-center gap-0">
                <FlowNode type="allow" size="sm" />
                <VArrow />
                <FlowNode type="connector" size="sm" />
                <VArrow />
                <FlowNode type="receipt" size="sm" />
              </div>

              {/* PENDING → Approval path */}
              <div className="flex-1 flex flex-col items-center gap-0">
                <FlowNode type="pending" size="sm" />
                <VArrow />
                <FlowNode type="slack" size="sm" labelOverride={approvalLabel ?? "Slack"} />
                <VArrow />
                <FlowNode type="connector" size="sm" labelOverride="Execute" />
                <VArrow />
                <FlowNode type="receipt" size="sm" />
              </div>

              {/* DENY path */}
              <div className="flex-1 flex flex-col items-center gap-0">
                <FlowNode type="deny" size="sm" />
                <VArrow />
                <FlowNode type="receipt" size="sm" />
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-neutral-500 dark:text-neutral-400">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-emerald-500/20 border border-emerald-500/30" />
              <span>Allowed actions execute immediately</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-amber-500/20 border border-amber-500/30" />
              <span>Pending actions wait for human approval</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-red-500/20 border border-red-500/30" />
              <span>Denied actions are blocked by policy</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
