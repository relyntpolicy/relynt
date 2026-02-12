"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import { useAppAuth } from "../../auth-context";
import { ArrowLeft, Loader2, AlertCircle, Shield, Zap } from "lucide-react";
import { API_URL } from "@/lib/api-url";

interface Template {
  id: string;
  name: string;
  description: string;
  content: Record<string, unknown>;
}

export default function CreatePolicyPage() {
  const router = useRouter();
  const { getDashboardHeaders, onUnauthorized } = useAppAuth();
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [templates, setTemplates] = React.useState<Template[]>([]);
  const [loadingTemplates, setLoadingTemplates] = React.useState(true);

  // Load templates
  React.useEffect(() => {
    const headers = getDashboardHeaders();
    if (!headers.Authorization) {
      setLoadingTemplates(false);
      return;
    }
    fetch(`${API_URL}/v1/dashboard/policies/templates`, { headers })
      .then((res) => {
        if (!res.ok) return null;
        return res.json();
      })
      .then((data) => {
        if (data?.templates) setTemplates(data.templates);
      })
      .catch(() => {})
      .finally(() => setLoadingTemplates(false));
  }, [getDashboardHeaders]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await createPolicy(name.trim(), description.trim() || undefined);
  }

  async function createPolicy(policyName: string, policyDescription?: string, templateContent?: Record<string, unknown>) {
    setSaving(true);
    setError(null);

    try {
      const headers = getDashboardHeaders();

      // 1. Create the policy
      const res = await fetch(`${API_URL}/v1/dashboard/policies`, {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ name: policyName, description: policyDescription }),
      });

      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message ?? `Failed to create policy: ${res.status}`);
      }

      const data = await res.json();
      const policyId = data.policy.id;

      // 2. If template content, create version and activate
      if (templateContent) {
        const versionRes = await fetch(
          `${API_URL}/v1/dashboard/policies/${policyId}/versions`,
          {
            method: "POST",
            headers: { ...headers, "Content-Type": "application/json" },
            body: JSON.stringify({ content: templateContent }),
          }
        );

        if (versionRes.ok) {
          const versionData = await versionRes.json();
          // Activate the version
          await fetch(`${API_URL}/v1/dashboard/policies/${policyId}/activate`, {
            method: "POST",
            headers: { ...headers, "Content-Type": "application/json" },
            body: JSON.stringify({ policy_version_id: versionData.version.id }),
          });
        }
      }

      router.push(`/app/policies/${policyId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create policy");
    } finally {
      setSaving(false);
    }
  }

  async function handleTemplateClick(template: Template) {
    await createPolicy(template.name, template.description, template.content);
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <Link
        href="/app/policies"
        className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Policies
      </Link>

      <div>
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-white tracking-tight">
          Create Policy
        </h1>
        <p className="mt-1 text-neutral-500 dark:text-neutral-400">
          Start from a template or create a blank policy.
        </p>
      </div>

      {error && (
        <div
          className={cn(
            "flex items-center gap-2 px-4 py-3 rounded-lg",
            "bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20"
          )}
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Templates section */}
      {!loadingTemplates && templates.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-medium text-neutral-900 dark:text-white flex items-center gap-2">
            <Zap className="h-4 w-4 text-amber-500" />
            Start from a template
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {templates.map((template) => (
              <button
                key={template.id}
                type="button"
                disabled={saving}
                onClick={() => handleTemplateClick(template)}
                className={cn(
                  "text-left p-4 rounded-xl transition-colors",
                  "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
                  "hover:border-neutral-400 dark:hover:border-neutral-600",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="h-4 w-4 text-neutral-500" />
                  <span className="text-sm font-semibold text-neutral-900 dark:text-white">
                    {template.name}
                  </span>
                </div>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  {template.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-neutral-200 dark:border-neutral-800" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-3 bg-neutral-50 dark:bg-neutral-950 text-neutral-400 text-xs">
            Or create blank
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div
          className={cn(
            "rounded-xl p-6 space-y-5",
            "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          )}
        >
          <div>
            <label
              htmlFor="policy-name"
              className="block text-sm font-medium text-neutral-900 dark:text-white mb-1.5"
            >
              Name
            </label>
            <input
              id="policy-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. CRM Deal Updates"
              required
              className={cn(
                "w-full px-3.5 py-2.5 rounded-lg text-sm",
                "bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700",
                "text-neutral-900 dark:text-white placeholder:text-neutral-400",
                "focus:outline-none focus:ring-2 focus:ring-neutral-400/50 focus:border-transparent"
              )}
            />
          </div>

          <div>
            <label
              htmlFor="policy-description"
              className="block text-sm font-medium text-neutral-900 dark:text-white mb-1.5"
            >
              Description
              <span className="text-neutral-400 font-normal ml-1">(optional)</span>
            </label>
            <textarea
              id="policy-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what this policy controls..."
              rows={3}
              className={cn(
                "w-full px-3.5 py-2.5 rounded-lg text-sm resize-none",
                "bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700",
                "text-neutral-900 dark:text-white placeholder:text-neutral-400",
                "focus:outline-none focus:ring-2 focus:ring-neutral-400/50 focus:border-transparent"
              )}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving || !name.trim()}
            className={cn(
              "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium",
              "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900",
              "hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Create Blank Policy
          </button>
          <Link
            href="/app/policies"
            className="px-4 py-2.5 rounded-lg text-sm font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
