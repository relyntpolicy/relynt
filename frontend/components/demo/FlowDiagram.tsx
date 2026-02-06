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
} from "lucide-react";

interface FlowDiagramProps {
  className?: string;
  defaultExpanded?: boolean;
  /** When true, approval node shows "Slack Approval" instead of "Approval UI" */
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
  approval: {
    label: "Approval UI",
    description: "Human decision",
    icon: Clock,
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
    <div
      className={cn(
        "flex flex-col items-center",
        size === "sm" ? "gap-1" : "gap-2"
      )}
    >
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
            size === "sm" ? "text-xs" : "text-sm"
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

function Arrow({
  direction = "right",
  className,
}: {
  direction?: "right" | "down";
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-center", className)}>
      {direction === "right" ? (
        <svg
          className="w-8 h-4 text-neutral-300 dark:text-neutral-600"
          viewBox="0 0 32 16"
          fill="none"
        >
          <path
            d="M0 8h28M28 8l-6-6M28 8l-6 6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <svg
          className="w-4 h-8 text-neutral-300 dark:text-neutral-600"
          viewBox="0 0 16 32"
          fill="none"
        >
          <path
            d="M8 0v28M8 28l-6-6M8 28l6-6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
}

function BranchConnector() {
  return (
    <div className="flex items-center justify-center py-2">
      <svg
        className="w-full h-12 text-neutral-300 dark:text-neutral-600"
        viewBox="0 0 300 48"
        fill="none"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Center line down */}
        <path d="M150 0v12" stroke="currentColor" strokeWidth="2" />
        {/* Horizontal line */}
        <path d="M50 12h200" stroke="currentColor" strokeWidth="2" />
        {/* Three lines down to decisions */}
        <path d="M50 12v24M50 36l-4-4M50 36l4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M150 12v24M150 36l-4-4M150 36l4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M250 12v24M250 36l-4-4M250 36l4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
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
            {/* Top row: Agent -> Gateway -> Policy */}
            <div className="flex items-center justify-center gap-4 mb-4">
              <FlowNode type="agent" />
              <Arrow direction="right" />
              <FlowNode type="gateway" />
              <Arrow direction="right" />
              <FlowNode type="policy" />
            </div>

            {/* Branch connector */}
            <BranchConnector />

            {/* Decision row */}
            <div className="flex items-start justify-around gap-4 mb-4">
              <div className="flex-1 flex flex-col items-center">
                <FlowNode type="allow" size="sm" />
                <Arrow direction="down" className="my-2" />
                <FlowNode type="connector" size="sm" />
                <Arrow direction="down" className="my-2" />
                <FlowNode type="receipt" size="sm" />
              </div>

              <div className="flex-1 flex flex-col items-center">
                <FlowNode type="pending" size="sm" />
                <Arrow direction="down" className="my-2" />
                <FlowNode type="approval" size="sm" labelOverride={approvalLabel} />
                <Arrow direction="down" className="my-2" />
                <div className="text-xs text-neutral-500 dark:text-neutral-400 text-center">
                  Decision
                </div>
                <Arrow direction="down" className="my-1" />
                <div className="flex items-center gap-4">
                  <div className="flex flex-col items-center">
                    <FlowNode type="connector" size="sm" />
                    <Arrow direction="down" className="my-1" />
                    <FlowNode type="receipt" size="sm" />
                  </div>
                </div>
              </div>

              <div className="flex-1 flex flex-col items-center">
                <FlowNode type="deny" size="sm" />
                <Arrow direction="down" className="my-2" />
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
