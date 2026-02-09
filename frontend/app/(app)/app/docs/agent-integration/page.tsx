"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import {
  ArrowLeft,
  BookOpen,
  Bot,
  Key,
  Terminal,
  Send,
  GitBranch,
  Receipt,
  ExternalLink,
} from "lucide-react";

function Step({
  number,
  title,
  icon: Icon,
  children,
}: {
  number: number;
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div
          className={cn(
            "flex items-center justify-center h-8 w-8 rounded-full shrink-0",
            "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900",
            "text-sm font-semibold"
          )}
        >
          {number}
        </div>
        <div className="flex-1 w-px bg-neutral-200 dark:bg-neutral-800 mt-2" />
      </div>
      <div className="pb-10 flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2">
          <Icon className="h-4 w-4 text-neutral-400" />
          <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
            {title}
          </h3>
        </div>
        <div className="text-sm text-neutral-600 dark:text-neutral-400 space-y-3">
          {children}
        </div>
      </div>
    </div>
  );
}

function InlineCode({ children }: { children: React.ReactNode }) {
  return (
    <code className="text-[13px] font-mono px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200">
      {children}
    </code>
  );
}

function QuickLink({
  href,
  label,
  description,
}: {
  href: string;
  label: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "block p-4 rounded-lg border",
        "border-neutral-200 dark:border-neutral-800",
        "hover:border-neutral-300 dark:hover:border-neutral-700",
        "transition-colors group"
      )}
    >
      <div className="flex items-center gap-2 mb-1">
        <span className="text-sm font-medium text-neutral-900 dark:text-white group-hover:underline">
          {label}
        </span>
        <ExternalLink className="h-3 w-3 text-neutral-400" />
      </div>
      <p className="text-xs text-neutral-500">{description}</p>
    </Link>
  );
}

export default function AgentIntegrationDocsPage() {
  return (
    <div className="max-w-3xl space-y-8">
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
          <BookOpen className="h-6 w-6 text-neutral-700 dark:text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight">
            Agent Integration Guide
          </h1>
          <p className="mt-1 text-neutral-500 dark:text-neutral-400">
            Connect your enterprise agent to Relynt in under 30 minutes. No SDK
            required.
          </p>
        </div>
      </div>

      {/* Overview card */}
      <div
        className={cn(
          "rounded-xl p-6",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <h2 className="text-sm font-semibold text-neutral-900 dark:text-white uppercase tracking-wider mb-3">
          How it works
        </h2>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
          Your agent calls Relynt&apos;s gateway before performing any write
          action. Relynt evaluates your policy, optionally routes to Slack for
          human approval, executes the connector, and records a signed receipt.
          Your agent gets back a decision:{" "}
          <InlineCode>allow</InlineCode>,{" "}
          <InlineCode>deny</InlineCode>, or{" "}
          <InlineCode>pending_approval</InlineCode>.
        </p>
        <div className="mt-4 flex items-center gap-2 flex-wrap text-xs font-mono text-neutral-500">
          <span className="px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800">
            Agent
          </span>
          <span>&rarr;</span>
          <span className="px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800">
            Relynt Gateway
          </span>
          <span>&rarr;</span>
          <span className="px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800">
            Policy
          </span>
          <span>&rarr;</span>
          <span className="px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800">
            Approval?
          </span>
          <span>&rarr;</span>
          <span className="px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800">
            Connector
          </span>
          <span>&rarr;</span>
          <span className="px-2 py-1 rounded bg-neutral-100 dark:bg-neutral-800">
            Receipt
          </span>
        </div>
      </div>

      {/* Steps */}
      <div
        className={cn(
          "rounded-xl p-6",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <Step number={1} title="Register an agent" icon={Bot}>
          <p>
            Go to{" "}
            <Link
              href="/app/agents/new"
              className="font-medium text-neutral-900 dark:text-white underline underline-offset-2"
            >
              Agents &rarr; Register Agent
            </Link>{" "}
            and give your agent a name and optional description. This creates an{" "}
            <InlineCode>agent_id</InlineCode> that identifies your agent in
            receipts, policies, and approvals.
          </p>
        </Step>

        <Step number={2} title="Rotate a credential" icon={Key}>
          <p>
            On the agent&apos;s{" "}
            <strong className="text-neutral-900 dark:text-white">
              Integration
            </strong>{" "}
            tab, click <strong>Rotate Credential</strong>. The plaintext secret
            is shown exactly once. Copy it and store it in your secrets manager.
          </p>
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <p className="text-xs text-amber-700 dark:text-amber-300">
              The secret cannot be retrieved after you close the modal. If you
              lose it, rotate again &mdash; the previous credential is
              automatically revoked.
            </p>
          </div>
        </Step>

        <Step number={3} title="Set environment variables" icon={Terminal}>
          <p>
            Add these to your agent&apos;s runtime (k8s secret, Lambda env,
            .env, etc.). Never commit secrets to version control.
          </p>
          <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/60 dark:border-neutral-700/60 font-mono text-[13px] space-y-1">
            <div>
              <span className="text-neutral-500">RELYNT_API_BASE_URL</span>=
              <span className="text-neutral-900 dark:text-white">
                https://your-relynt-instance
              </span>
            </div>
            <div>
              <span className="text-neutral-500">RELYNT_AGENT_ID</span>=
              <span className="text-neutral-900 dark:text-white">
                &lt;from agent detail page&gt;
              </span>
            </div>
            <div>
              <span className="text-neutral-500">RELYNT_AGENT_SECRET</span>=
              <span className="text-neutral-900 dark:text-white">
                &lt;from rotation modal&gt;
              </span>
            </div>
          </div>
        </Step>

        <Step number={4} title="Call the gateway" icon={Send}>
          <p>
            Before your agent performs a write, send a{" "}
            <InlineCode>POST /v1/agent-tool-call</InlineCode> request.
          </p>

          <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/60 dark:border-neutral-700/60 font-mono text-[13px] space-y-2">
            <p className="text-neutral-500 font-sans text-xs mb-2">
              Headers:
            </p>
            <div>
              Authorization: Bearer{" "}
              <span className="text-neutral-900 dark:text-white">
                &lt;agent_id&gt;:&lt;secret&gt;
              </span>
            </div>
            <div>
              Idempotency-Key:{" "}
              <span className="text-neutral-900 dark:text-white">
                &lt;uuid&gt;
              </span>{" "}
              <span className="text-neutral-400 font-sans text-[11px]">
                (recommended)
              </span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/60 dark:border-neutral-700/60 font-mono text-[13px] space-y-1 mt-2">
            <p className="text-neutral-500 font-sans text-xs mb-2">Body:</p>
            <div>
              {"{"}
              <br />
              {"  "}&quot;instance_id&quot;:{" "}
              <span className="text-neutral-900 dark:text-white">
                &quot;run-123&quot;
              </span>
              ,<br />
              {"  "}&quot;action&quot;:{" "}
              <span className="text-neutral-900 dark:text-white">
                &quot;update_deal&quot;
              </span>
              ,<br />
              {"  "}&quot;resource&quot;:{" "}
              <span className="text-neutral-900 dark:text-white">
                &quot;crm:deal:123&quot;
              </span>
              ,<br />
              {"  "}&quot;payload&quot;:{" "}
              <span className="text-neutral-900 dark:text-white">
                {"{ ... }"}
              </span>
              <br />
              {"}"}
            </div>
          </div>

          <p className="mt-2">
            Use a unique <InlineCode>instance_id</InlineCode> per agent run and
            a unique <InlineCode>Idempotency-Key</InlineCode> per request for
            safe retries.
          </p>
        </Step>

        <Step number={5} title="Handle the decision" icon={GitBranch}>
          <p>The response includes a <InlineCode>decision</InlineCode> field:</p>
          <ul className="space-y-2 mt-2">
            <li className="flex items-start gap-2">
              <span className="inline-block mt-0.5 h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
              <span>
                <InlineCode>allow</InlineCode> &mdash; Proceed with the action.
                The connector may have already executed it.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="inline-block mt-0.5 h-2 w-2 rounded-full bg-red-500 shrink-0" />
              <span>
                <InlineCode>deny</InlineCode> &mdash; Do not proceed. The{" "}
                <InlineCode>reason</InlineCode> field explains why.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="inline-block mt-0.5 h-2 w-2 rounded-full bg-amber-500 shrink-0" />
              <span>
                <InlineCode>pending_approval</InlineCode> &mdash; A human
                approval has been requested via Slack. The response includes an{" "}
                <InlineCode>approval_id</InlineCode>. Your agent can wait, poll,
                or proceed with a fallback.
              </span>
            </li>
          </ul>
          <p className="mt-2">
            Every response includes a <InlineCode>receipt_id</InlineCode> you
            can use for auditing.
          </p>
        </Step>

        <Step number={6} title="View receipts" icon={Receipt}>
          <p>
            Every gateway call &mdash; allowed, denied, or pending &mdash;
            produces a signed, append-only receipt. View them at{" "}
            <Link
              href="/app/receipts"
              className="font-medium text-neutral-900 dark:text-white underline underline-offset-2"
            >
              Receipts
            </Link>
            . You can filter by agent, decision, risk level, and time range.
            Each receipt includes the request hash, policy version, and HMAC
            signature for tamper detection.
          </p>
        </Step>
      </div>

      {/* Quick links */}
      <div>
        <h2 className="text-sm font-semibold text-neutral-900 dark:text-white uppercase tracking-wider mb-3">
          Quick links
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <QuickLink
            href="/app/agents/new"
            label="Register Agent"
            description="Create a new agent for your organization"
          />
          <QuickLink
            href="/app/agents"
            label="Agent List"
            description="View and manage your registered agents"
          />
          <QuickLink
            href="/app/policies"
            label="Policies"
            description="Configure rules for allow, deny, and approval"
          />
          <QuickLink
            href="/app/receipts"
            label="Receipts"
            description="Browse signed audit logs for all gateway calls"
          />
        </div>
      </div>
    </div>
  );
}
