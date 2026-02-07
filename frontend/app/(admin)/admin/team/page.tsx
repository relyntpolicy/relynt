"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { createClient } from "@/lib/supabase/client";
import {
  Users,
  UserPlus,
  Trash2,
  Mail,
  Shield,
  Loader2,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

interface AdminUser {
  id: string;
  display_name: string | null;
  email: string | null;
  created_at: string;
}

export default function AdminTeamPage() {
  const [admins, setAdmins] = React.useState<AdminUser[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [inviteEmail, setInviteEmail] = React.useState("");
  const [inviting, setInviting] = React.useState(false);
  const [inviteMessage, setInviteMessage] = React.useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = React.useState<string | null>(null);

  const fetchTeam = React.useCallback(async () => {
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      setCurrentUserId(session.user.id);

      const res = await fetch(`${API_URL}/admin/team`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setAdmins(data.admins);
    } catch {
      setError("Failed to load team");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => { fetchTeam(); }, [fetchTeam]);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setInviting(true);
    setInviteMessage(null);
    setError(null);

    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const res = await fetch(`${API_URL}/admin/team/invite`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: inviteEmail }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || data.error || "Failed to invite");
      }

      setInviteMessage(data.message);
      setInviteEmail("");
      await fetchTeam();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to invite");
    } finally {
      setInviting(false);
    }
  }

  async function handleRemove(userId: string) {
    if (!confirm("Remove admin access for this user?")) return;
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const res = await fetch(`${API_URL}/admin/team/${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${session.access_token}` },
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error?.message || "Failed to remove");
      }

      await fetchTeam();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove admin");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-neutral-900">Team</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Manage Relynt admin users
        </p>
      </div>

      {/* Invite form */}
      <div className="bg-white rounded-xl border border-neutral-200 p-5">
        <h2 className="text-sm font-semibold text-neutral-900 flex items-center gap-2 mb-4">
          <UserPlus className="h-4 w-4 text-neutral-500" />
          Invite Team Member
        </h2>
        <form onSubmit={handleInvite} className="flex items-end gap-3">
          <div className="flex-1 max-w-sm">
            <label className="block text-xs font-medium text-neutral-600 mb-1.5">
              Email address
            </label>
            <input
              type="email"
              placeholder="colleague@relyntpolicy.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              required
              className="w-full h-10 px-4 rounded-lg bg-neutral-50 border border-neutral-200 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-300"
            />
          </div>
          <button
            type="submit"
            disabled={inviting}
            className="h-10 px-4 rounded-lg text-sm font-medium bg-neutral-900 text-white hover:bg-neutral-800 disabled:opacity-50 transition-colors"
          >
            {inviting ? "Sending..." : "Send Invite"}
          </button>
        </form>
        {inviteMessage && (
          <div className="mt-3 flex items-center gap-2 text-sm text-emerald-600">
            <CheckCircle2 className="h-4 w-4" />
            {inviteMessage}
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200">
          <AlertTriangle className="h-5 w-5 text-red-500 shrink-0" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {loading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 text-neutral-400 animate-spin" />
        </div>
      )}

      {!loading && (
        <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-neutral-100">
            <h2 className="text-sm font-semibold text-neutral-900 flex items-center gap-2">
              <Users className="h-4 w-4 text-neutral-500" />
              Admin Users ({admins.length})
            </h2>
          </div>
          <div className="divide-y divide-neutral-100">
            {admins.map((admin) => (
              <div
                key={admin.id}
                className="flex items-center justify-between px-5 py-4 hover:bg-neutral-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-neutral-100 flex items-center justify-center">
                    <span className="text-sm font-semibold text-neutral-600">
                      {(admin.display_name?.[0] || admin.email?.[0] || "?").toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-neutral-900">
                      {admin.display_name || admin.email?.split("@")[0]}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Mail className="h-3 w-3 text-neutral-400" />
                      <span className="text-xs text-neutral-500">
                        {admin.email}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 border border-amber-200">
                    <Shield className="h-3 w-3" />
                    Admin
                  </span>
                  {admin.id !== currentUserId && (
                    <button
                      type="button"
                      onClick={() => handleRemove(admin.id)}
                      className={cn(
                        "p-1.5 rounded-lg",
                        "text-neutral-400 hover:text-red-600 hover:bg-red-50",
                        "transition-colors"
                      )}
                      aria-label="Remove admin access"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
