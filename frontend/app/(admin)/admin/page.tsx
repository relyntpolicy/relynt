"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { createClient } from "@/lib/supabase/client";
import {
  CheckCircle2,
  XCircle,
  Clock,
  Mail,
  Building2,
  MessageSquare,
  Loader2,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

import { API_URL } from "@/lib/api-url";

interface AccessRequest {
  id: string;
  email: string;
  company_name: string;
  message: string | null;
  status: string;
  reviewed_at: string | null;
  review_notes: string | null;
  created_at: string;
}

type FilterTab = "all" | "pending" | "approved" | "denied";

export default function AdminAccessRequestsPage() {
  const [requests, setRequests] = React.useState<AccessRequest[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [filter, setFilter] = React.useState<FilterTab>("all");
  const [pendingCount, setPendingCount] = React.useState(0);
  const [actionLoading, setActionLoading] = React.useState<string | null>(null);

  const fetchRequests = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const res = await fetch(
        `${API_URL}/admin/access-requests?status=${filter}`,
        { headers: { Authorization: `Bearer ${session.access_token}` } }
      );
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setRequests(data.access_requests);
      setPendingCount(data.pending_count);
    } catch {
      setError("Failed to load access requests");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  React.useEffect(() => { fetchRequests(); }, [fetchRequests]);

  async function handleAction(id: string, action: "approve" | "deny") {
    setActionLoading(id);
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const res = await fetch(
        `${API_URL}/admin/access-requests/${id}/${action}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(action === "deny" ? { send_email: false } : {}),
        }
      );

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error?.message || `Failed to ${action}`);
      }

      await fetchRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to ${action}`);
    } finally {
      setActionLoading(null);
    }
  }

  const TABS: { key: FilterTab; label: string }[] = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "approved", label: "Approved" },
    { key: "denied", label: "Denied" },
  ];

  const statusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-400 border border-amber-500/30">
            <Clock className="h-3 w-3" /> Pending
          </span>
        );
      case "approved":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="h-3 w-3" /> Approved
          </span>
        );
      case "denied":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2.5 py-0.5 text-xs font-medium text-red-400 border border-red-500/30">
            <XCircle className="h-3 w-3" /> Denied
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-white">Access Requests</h1>
          <p className="text-sm text-neutral-400 mt-1">
            Review and manage incoming access requests
          </p>
        </div>
        <button
          type="button"
          onClick={fetchRequests}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-white/[0.06] text-neutral-300 hover:bg-white/[0.1] border border-white/[0.08] transition-colors"
        >
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          Refresh
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 bg-white/[0.04] rounded-lg p-1 border border-white/[0.06]">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={cn(
              "relative px-4 py-2 rounded-md text-sm font-medium transition-all",
              filter === key
                ? "bg-white/[0.12] text-white shadow-sm"
                : "text-neutral-400 hover:text-neutral-200"
            )}
          >
            {label}
            {key === "pending" && pendingCount > 0 && (
              <span className="ml-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-500 px-1.5 text-[10px] font-bold text-white">
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30">
          <AlertTriangle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
          <p className="text-sm text-red-300">{error}</p>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 text-neutral-500 animate-spin" />
        </div>
      )}

      {/* Empty state */}
      {!loading && requests.length === 0 && (
        <div className="text-center py-16 rounded-xl border border-white/[0.06] bg-white/[0.03]">
          <Mail className="h-10 w-10 text-neutral-500 mx-auto mb-3" />
          <p className="text-sm text-neutral-400">No {filter === "all" ? "" : filter} access requests yet</p>
        </div>
      )}

      {/* Table */}
      {!loading && requests.length > 0 && (
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  <th className="text-left text-xs font-medium text-neutral-400 uppercase tracking-wider px-6 py-3">
                    Email
                  </th>
                  <th className="text-left text-xs font-medium text-neutral-400 uppercase tracking-wider px-6 py-3">
                    Company
                  </th>
                  <th className="text-left text-xs font-medium text-neutral-400 uppercase tracking-wider px-6 py-3">
                    Status
                  </th>
                  <th className="text-left text-xs font-medium text-neutral-400 uppercase tracking-wider px-6 py-3">
                    Submitted
                  </th>
                  <th className="text-right text-xs font-medium text-neutral-400 uppercase tracking-wider px-6 py-3">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {requests.map((req) => (
                  <tr key={req.id} className="hover:bg-white/[0.04] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-neutral-500 shrink-0" />
                        <span className="text-sm font-medium text-white">{req.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-neutral-500 shrink-0" />
                        <span className="text-sm text-neutral-300">{req.company_name}</span>
                      </div>
                      {req.message && (
                        <div className="flex items-start gap-2 mt-1 ml-6">
                          <MessageSquare className="h-3 w-3 text-neutral-500 mt-0.5 shrink-0" />
                          <span className="text-xs text-neutral-500 line-clamp-1">{req.message}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">{statusBadge(req.status)}</td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-neutral-400">
                        {new Date(req.created_at).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {req.status === "pending" && (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleAction(req.id, "approve")}
                            disabled={actionLoading === req.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-50 transition-colors"
                          >
                            {actionLoading === req.id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <CheckCircle2 className="h-3 w-3" />
                            )}
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAction(req.id, "deny")}
                            disabled={actionLoading === req.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.08] text-neutral-300 hover:bg-white/[0.12] border border-white/[0.1] disabled:opacity-50 transition-colors"
                          >
                            <XCircle className="h-3 w-3" />
                            Deny
                          </button>
                        </div>
                      )}
                      {req.status !== "pending" && req.reviewed_at && (
                        <span className="text-xs text-neutral-500">
                          {new Date(req.reviewed_at).toLocaleDateString()}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
