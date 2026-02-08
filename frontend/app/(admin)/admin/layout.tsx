"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import { createClient } from "@/lib/supabase/client";
import {
  UserCheck,
  Building2,
  Users,
  Menu,
  X,
  LogOut,
  Shield,
} from "lucide-react";

import { API_URL } from "@/lib/api-url";

const ADMIN_NAV = [
  { label: "Access Requests", href: "/admin", icon: UserCheck },
  { label: "Tenants", href: "/admin/tenants", icon: Building2 },
  { label: "Team", href: "/admin/team", icon: Users },
] as const;

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [userEmail, setUserEmail] = React.useState<string | null>(null);

  React.useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
    });
  }, []);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <div className="flex min-h-screen bg-neutral-950">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col",
          "bg-neutral-900 border-r border-white/[0.06] text-white",
          "transform transition-transform duration-200 ease-out",
          "lg:translate-x-0 lg:static",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between px-5 border-b border-neutral-800">
          <Link href="/admin" className="flex items-center gap-2">
            <Image
              src="/images/logo-full-white.svg"
              alt="Relynt"
              width={300}
              height={300}
              className="h-[140px] w-auto -my-[50px]"
              style={{ objectFit: 'contain', objectPosition: 'center 38%' }}
              priority
            />
          </Link>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-400 border border-amber-500/30">
              <Shield className="h-3 w-3" />
              Admin
            </span>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 -mr-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4">
          <ul className="space-y-1">
            {ADMIN_NAV.map(({ label, href, icon: Icon }) => {
              const isActive =
                href === "/admin"
                  ? pathname === href
                  : pathname.startsWith(href);
              return (
                <li key={label}>
                  <Link
                    href={href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium",
                      "transition-all duration-150",
                      isActive
                        ? "bg-white/[0.12] text-white"
                        : "text-neutral-400 hover:text-white hover:bg-white/[0.06]"
                    )}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-8 px-3">
            <div className="h-px bg-neutral-800" />
          </div>

          <div className="mt-4">
            <Link
              href="/app"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-500 hover:text-white hover:bg-neutral-800 transition-all"
            >
              <Building2 className="h-[18px] w-[18px]" />
              Client Dashboard
            </Link>
          </div>
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-neutral-800">
          <div className="flex items-center gap-3 px-3 py-2.5">
            <div className="h-8 w-8 rounded-full bg-neutral-800 flex items-center justify-center">
              <span className="text-sm font-semibold text-white">
                {userEmail?.[0]?.toUpperCase() ?? "A"}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {userEmail ?? "Admin"}
              </p>
              <p className="text-xs text-neutral-500 truncate">Relynt Admin</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-neutral-500 hover:text-white hover:bg-neutral-800 transition-colors"
              aria-label="Log out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-16 flex items-center gap-4 px-4 sm:px-6 bg-neutral-950/90 backdrop-blur-xl border-b border-white/[0.06]">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 -ml-2 rounded-lg text-neutral-400 hover:text-white hover:bg-white/[0.06] transition-colors"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-xs font-medium text-amber-400">
            <Shield className="h-3.5 w-3.5" />
            Admin Panel
          </div>

          <div className="flex-1" />
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
