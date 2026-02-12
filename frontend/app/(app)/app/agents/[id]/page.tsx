"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { cn } from "@/lib/cn";
import {
  Key,
  Clock,
  Hash,
  Calendar,
  ShieldCheck,
  ShieldOff,
  RotateCcw,
  Activity,
  Shield,
  Loader2,
} from "lucide-react";
import { useAgent } from "./agent-context";
import { useAppAuth } from "../../auth-context";
import { API_URL } from "@/lib/api-url";

function formatDate(timestamp: string) {
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function RelativeTime({ timestamp }: { timestamp: string }) {
  const diff = Date.now() - new Date(timestamp).getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  let text: string;
  if (minutes < 1) text = "just now";
  else if (minutes < 60) text = `${minutes}m ago`;
  else if (hours < 24) text = `${hours}h ago`;
  else text = `${days}d ago`;

  return (
    <span title={formatDate(timestamp)} className="text-xs text-neutral-500">
      {text}
    </span>
  );
}

function CopyInline({ text }: { text: string }) {
  const [copied, setCopied] = React.useState(false);

  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors"
      title="Copy to clipboard"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

interface OrgPolicy {
  id: string;
  name: string;
}

export default function AgentOverviewPage() {
  const { agent, refetch } = useAgent();
  const params = useParams();
  const agentId = params.id as string;
  const { getDashboardHeaders, onUnauthorized } = useAppAuth();
  const [orgPolicies, setOrgPolicies] = React.useState<OrgPolicy[]>([]);
  const [selectedPolicyId, setSelectedPolicyId] = React.useState<string | null>(null);
  const [policySaving, setPolicySaving] = React.useState(false);
  const [policyError, setPolicyError] = React.useState<string | null>(null);
  const [policyDirty, setPolicyDirty] = React.useState(false);

  // Load org policies for dropdown
  React.useEffect(() => {
    const headers = getDashboardHeaders();
    if (!headers.Authorization) return;
    fetch(`${API_URL}/v1/dashboard/policies?limit=100&offset=0`, { headers })
      .then((res) => {
        if (res.status === 401) { onUnauthorized(); return null; }
        if (!res.ok) return null;
        return res.json();
      })
      .then((data) => {
        if (data?.policies) {
          setOrgPolicies(data.policies.map((p: { id: string; name: string }) => ({ id: p.id, name: p.name })));
        }
      })
      .catch(() => {});
  }, [getDashboardHeaders, onUnauthorized]);

  // Sync selected policy with agent data
  React.useEffect(() => {
    if (agent) {
      setSelectedPolicyId(agent.policy_id ?? null);
      setPolicyDirty(false);
    }
  }, [agent]);

  async function handleSavePolicy() {
    setPolicySaving(true);
    setPolicyError(null);
    try {
      const headers = getDashboardHeaders();
      const res = await fetch(`${API_URL}/v1/dashboard/agents/${agentId}`, {
        method: "PATCH",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ policy_id: selectedPolicyId }),
      });
      if (res.status === 401) { onUnauthorized(); return; }
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message ?? `Failed: ${res.status}`);
      }
      refetch();
      setPolicyDirty(false);
    } catch (err) {
      setPolicyError(err instanceof Error ? err.message : "Failed to update policy");
    } finally {
      setPolicySaving(false);
    }
  }

  if (!agent) return null;

  const activeCredentials = agent.agent_credentials.filter(
    (c) => c.is_active && !c.revoked_at
  );
  const revokedCredentials = agent.agent_credentials.filter(
    (c) => !c.is_active || c.revoked_at
  );

  return (
    <div className="space-y-6 pt-2">
      {/* Agent details */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Info card */}
        <div
          className={cn(
            "rounded-xl p-6",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}
        >
          <h2 className="text-base font-semibold text-neutral-900 dark:text-white mb-4">
            Agent Details
          </h2>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Hash className="h-4 w-4 text-neutral-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-neutral-500">Agent ID</p>
                <div className="flex items-center gap-2">
                  <code className="text-sm font-mono text-neutral-900 dark:text-white truncate">
                    {agent.id}
                  </code>
                  <CopyInline text={agent.id} />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-neutral-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-neutral-500">Created</p>
                <p className="text-sm text-neutral-900 dark:text-white">
                  {formatDate(agent.created_at)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="h-4 w-4 text-neutral-400 flex-shrink-0" />
              <div>
                <p className="text-xs text-neutral-500">Last Updated</p>
                <p className="text-sm text-neutral-900 dark:text-white">
                  {formatDate(agent.updated_at)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Credentials card */}
        <div
          className={cn(
            "rounded-xl p-6",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
              Credentials
            </h2>
            <Link
              href={`/app/agents/${agentId}/integration`}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg",
                "text-xs font-medium",
                "bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300",
                "hover:bg-neutral-200 dark:hover:bg-neutral-700",
                "transition-colors"
              )}
            >
              <RotateCcw className="h-3 w-3" />
              Rotate
            </Link>
          </div>

          {activeCredentials.length === 0 ? (
            <div className="text-center py-6">
              <Key className="h-8 w-8 text-neutral-300 dark:text-neutral-700 mx-auto" />
              <p className="mt-2 text-sm text-neutral-500">
                No active credentials
              </p>
              <Link
                href={`/app/agents/${agentId}/integration`}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
              >
                <RotateCcw className="h-3 w-3" />
                Generate a credential on the Integration tab
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {activeCredentials.map((cred) => (
                <div
                  key={cred.id}
                  className={cn(
                    "p-3 rounded-lg",
                    "bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-900 dark:text-white">
                        {cred.name}
                      </p>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Created {formatDate(cred.created_at)}
                        {cred.expires_at && (
                          <> &middot; Expires {formatDate(cred.expires_at)}</>
                        )}
                      </p>
                    </div>
                  </div>
                  {/* Credential metadata */}
                  <div className="mt-2 pt-2 border-t border-neutral-100 dark:border-neutral-700/50 flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      <Activity className="h-3 w-3 text-neutral-400" />
                      <span className="text-xs text-neutral-400">Last used:</span>
                      {cred.last_used_at ? (
                        <RelativeTime timestamp={cred.last_used_at} />
                      ) : (
                        <span className="text-xs text-neutral-400 italic">
                          never
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {revokedCredentials.length > 0 && (
            <div className="mt-4 pt-4 border-t border-neutral-100 dark:border-neutral-800">
              <p className="text-xs text-neutral-400 mb-2">
                Revoked ({revokedCredentials.length})
              </p>
              {revokedCredentials.slice(0, 3).map((cred) => (
                <div
                  key={cred.id}
                  className="flex items-center gap-2 py-1.5 text-xs text-neutral-400"
                >
                  <ShieldOff className="h-3.5 w-3.5" />
                  <span>{cred.name}</span>
                  {cred.revoked_at && (
                    <span className="text-neutral-300 dark:text-neutral-600">
                      revoked {formatDate(cred.revoked_at)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Assigned Policy card */}
      <div
        className={cn(
          "rounded-xl p-6",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <div className="flex items-center gap-3 mb-4">
          <Shield className="h-5 w-5 text-neutral-400" />
          <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
            Assigned Policy
          </h2>
        </div>
        <p className="text-sm text-neutral-500 mb-4">
          Select a policy to evaluate requests from this agent. When no policy is assigned, the organization default is used.
        </p>

        {policyError && (
          <p className="text-sm text-red-500 mb-3">{policyError}</p>
        )}

        <div className="flex items-center gap-3">
          <select
            value={selectedPolicyId ?? ""}
            onChange={(e) => {
              setSelectedPolicyId(e.target.value || null);
              setPolicyDirty(true);
            }}
            className={cn(
              "flex-1 px-3.5 py-2.5 rounded-lg text-sm",
              "bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700",
              "text-neutral-900 dark:text-white",
              "focus:outline-none focus:ring-2 focus:ring-neutral-400/50 focus:border-transparent"
            )}
          >
            <option value="">No policy (org default)</option>
            {orgPolicies.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleSavePolicy}
            disabled={policySaving || !policyDirty}
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium",
              "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900",
              "hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            {policySaving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save
          </button>
        </div>

        {agent.policies && (
          <p className="mt-3 text-xs text-neutral-500">
            Currently assigned:{" "}
            <Link
              href={`/app/policies/${agent.policy_id}`}
              className="text-neutral-700 dark:text-neutral-300 hover:underline"
            >
              {agent.policies.name}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
