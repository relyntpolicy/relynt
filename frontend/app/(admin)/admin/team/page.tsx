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

import { API_URL } from "@/lib/api-url";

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
        <h1 className="text-xl font-semibold text-white">Team</h1>
        <p className="text-sm text-neutral-400 mt-1">
          Manage Relynt admin users
        </p>
      </div>

      {/* Invite form */}
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-5">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2 mb-4">
          <UserPlus className="h-4 w-4 text-neutral-400" />
          Invite Team Member
        </h2>
        <form onSubmit={handleInvite} className="flex items-end gap-3">
          <div className="flex-1 max-w-sm">
            <label className="block text-xs font-medium text-neutral-400 mb-1.5">
              Email address
            </label>
            <input
              type="email"
              placeholder="colleague@relyntpolicy.com"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              required
              className="w-full h-10 px-4 rounded-lg bg-white/[0.06] border border-white/[0.1] text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:ring-offset-2 focus:ring-offset-neutral-950"
            />
          </div>
          <button
            type="submit"
            disabled={inviting}
            className="h-10 px-4 rounded-lg text-sm font-medium bg-white text-neutral-950 hover:bg-neutral-200 disabled:opacity-50 transition-colors"
          >
            {inviting ? "Sending..." : "Send Invite"}
          </button>
        </form>
        {inviteMessage && (
          <div className="mt-3 flex items-center gap-2 text-sm text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            {inviteMessage}
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30">
          <AlertTriangle className="h-5 w-5 text-red-400 shrink-0" />
          <p className="text-sm text-red-300">{error}</p>
        </div>
      )}

      {loading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 text-neutral-500 animate-spin" />
        </div>
      )}

      {!loading && (
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] overflow-hidden">
          <div className="px-5 py-3 border-b border-white/[0.06]">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Users className="h-4 w-4 text-neutral-400" />
              Admin Users ({admins.length})
            </h2>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {admins.map((admin) => (
              <div
                key={admin.id}
                className="flex items-center justify-between px-5 py-4 hover:bg-white/[0.04] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-white/[0.08] flex items-center justify-center">
                    <span className="text-sm font-semibold text-neutral-300">
                      {(admin.display_name?.[0] || admin.email?.[0] || "?").toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">
                      {admin.display_name || admin.email?.split("@")[0]}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Mail className="h-3 w-3 text-neutral-500" />
                      <span className="text-xs text-neutral-400">
                        {admin.email}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-400 border border-amber-500/30">
                    <Shield className="h-3 w-3" />
                    Admin
                  </span>
                  {admin.id !== currentUserId && (
                    <button
                      type="button"
                      onClick={() => handleRemove(admin.id)}
                      className={cn(
                        "p-1.5 rounded-lg",
                        "text-neutral-500 hover:text-red-400 hover:bg-red-500/10",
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
