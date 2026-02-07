"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { createClient } from "@/lib/supabase/client";
import {
  Building2,
  Bot,
  Receipt,
  Mail,
  Calendar,
  Loader2,
  AlertTriangle,
  Search,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

interface Tenant {
  id: string;
  name: string;
  slug: string;
  created_at: string;
  agent_count: number;
  receipt_count: number;
  owner_email: string | null;
}

export default function AdminTenantsPage() {
  const [tenants, setTenants] = React.useState<Tenant[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState("");

  React.useEffect(() => {
    async function fetch_() {
      try {
        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        const res = await fetch(`${API_URL}/admin/tenants`, {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setTenants(data.tenants);
      } catch {
        setError("Failed to load tenants");
      } finally {
        setLoading(false);
      }
    }
    fetch_();
  }, []);

  const filtered = tenants.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.slug.toLowerCase().includes(search.toLowerCase()) ||
      (t.owner_email?.toLowerCase().includes(search.toLowerCase()) ?? false)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-neutral-900">Tenants</h1>
        <p className="text-sm text-neutral-500 mt-1">
          All organizations registered on Relynt
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
        <input
          type="text"
          placeholder="Search tenants..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full h-10 pl-10 pr-4 rounded-lg bg-white border border-neutral-200 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-300"
        />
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

      {!loading && filtered.length === 0 && (
        <div className="text-center py-16 bg-white rounded-xl border border-neutral-200">
          <Building2 className="h-10 w-10 text-neutral-300 mx-auto mb-3" />
          <p className="text-sm text-neutral-500">No tenants found</p>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div className="grid gap-4">
          {filtered.map((tenant) => (
            <div
              key={tenant.id}
              className={cn(
                "bg-white rounded-xl border border-neutral-200 p-5",
                "hover:border-neutral-300 transition-colors"
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-neutral-100 flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-neutral-500" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-900">
                      {tenant.name}
                    </h3>
                    <p className="text-xs text-neutral-400 mt-0.5 font-mono">
                      {tenant.slug}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs text-neutral-500">
                  <div className="flex items-center gap-1.5">
                    <Bot className="h-3.5 w-3.5" />
                    {tenant.agent_count} agents
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Receipt className="h-3.5 w-3.5" />
                    {tenant.receipt_count} receipts
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-4 text-xs text-neutral-500">
                {tenant.owner_email && (
                  <div className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5" />
                    {tenant.owner_email}
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  Created {new Date(tenant.created_at).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
