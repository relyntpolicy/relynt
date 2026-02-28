"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import { ThemeProvider, useTheme } from "@/components/theme/ThemeProvider";
import { createClient } from "@/lib/supabase/client";
import { AppAuthProvider } from "./auth-context";
import {
  LayoutDashboard,
  Bot,
  Shield,
  Receipt,
  Search,
  Menu,
  X,
  ChevronDown,
  User,
  Sun,
  Moon,
  Play,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import { API_URL } from "@/lib/api-url";

const NAV_ITEMS = [
  { label: "Overview", href: "/app", icon: LayoutDashboard },
  { label: "Agents", href: "/app/agents", icon: Bot },
  { label: "Policies", href: "/app/policies", icon: Shield },
  { label: "Receipts", href: "/app/receipts", icon: Receipt },
  { label: "Demo", href: "/app/demo", icon: Play },
  { label: "Settings", href: "/app/settings", icon: Settings },
] as const;

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn(
        "p-2 rounded-lg transition-colors",
        "text-neutral-500 dark:text-neutral-400",
        "hover:text-neutral-900 dark:hover:text-white",
        "hover:bg-neutral-100 dark:hover:bg-white/[0.06]",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/50"
      )}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
    >
      {theme === "dark" ? (
        <Sun className="h-[18px] w-[18px]" />
      ) : (
        <Moon className="h-[18px] w-[18px]" />
      )}
    </button>
  );
}

interface UserInfo {
  email: string | null;
  display_name: string | null;
  is_relynt_admin: boolean;
  organizations: Array<{ id: string; name: string; slug: string | null; role: string }>;
}

function DashboardContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [collapsed, setCollapsed] = React.useState(false);
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);
  const [userInfo, setUserInfo] = React.useState<UserInfo | null>(null);
  const [accessToken, setAccessToken] = React.useState<string | null>(null);

  // Persist collapsed state
  React.useEffect(() => {
    const stored = localStorage.getItem("relynt-sidebar-collapsed");
    if (stored === "true") setCollapsed(true);
  }, []);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("relynt-sidebar-collapsed", String(next));
      return next;
    });
  }

  // Close sidebar on route change
  React.useEffect(() => {
    setSidebarOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  // Prevent body scroll when mobile sidebar is open
  React.useEffect(() => {
    if (sidebarOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [sidebarOpen]);

  const hasCheckedFirstLogin = React.useRef(false);

  // Load user info and session
  React.useEffect(() => {
    async function loadUser() {
      try {
        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        const res = await fetch(`${API_URL}/v1/auth/me`, {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        if (res.status === 401) {
          await supabase.auth.signOut();
          router.replace("/login");
          return;
        }
        if (!res.ok) return;

        const data = await res.json();
        setAccessToken(session.access_token);
        setUserInfo({
          email: data.email,
          display_name: data.display_name,
          is_relynt_admin: data.is_relynt_admin,
          organizations: data.organizations,
        });
      } catch {
        // Silently fail - user info is for display only
      }
    }
    loadUser();
  }, [router]);

  // Redirect: no orgs → no-workspace
  React.useEffect(() => {
    if (userInfo === null) return;
    if (userInfo.organizations.length > 0) return;
    if (pathname === "/app/no-workspace") return;
    if (userInfo.is_relynt_admin) {
      router.replace("/admin");
      return;
    }
    router.replace("/app/no-workspace");
  }, [userInfo, pathname, router]);

  // Redirect: first login → onboarding
  React.useEffect(() => {
    if (!userInfo || userInfo.organizations.length === 0) return;
    if (!accessToken) return;
    const skipPaths = ["/app/no-workspace", "/app/settings/onboarding", "/app/demo"];
    if (skipPaths.some((p) => pathname === p || pathname.startsWith(p + "/"))) return;
    if (hasCheckedFirstLogin.current) return;

    let cancelled = false;
    const orgId = userInfo.organizations[0]?.id;
    if (!orgId) return;

    hasCheckedFirstLogin.current = true;
    const headers: Record<string, string> = {
      Authorization: `Bearer ${accessToken}`,
      "X-Organization-Id": orgId,
    };

    fetch(`${API_URL}/v1/dashboard`, { headers })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data?.summary) return;
        const { active_agents, total_receipts } = data.summary;
        if (active_agents === 0 && total_receipts === 0) {
          router.replace("/app/settings/onboarding");
        }
      })
      .catch(() => {
        hasCheckedFirstLogin.current = false;
      });

    return () => {
      cancelled = true;
    };
  }, [userInfo, accessToken, pathname, router]);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  const currentOrg = userInfo?.organizations?.[0];
  const organizationId = currentOrg?.id ?? null;

  const onUnauthorized = React.useCallback(async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
  }, [router]);

  return (
    <AppAuthProvider
      accessToken={accessToken}
      organizationId={organizationId}
      onUnauthorized={onUnauthorized}
    >
    <div className="flex min-h-screen bg-neutral-50 dark:bg-[#0a0a0a] transition-colors">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 dark:bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col",
          "bg-white dark:bg-[#111111]",
          "border-r border-neutral-200 dark:border-neutral-800",
          "transform transition-all duration-200 ease-out",
          "lg:translate-x-0 lg:static",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
          // Mobile always full width, desktop respects collapsed
          "w-64 lg:w-auto",
          collapsed ? "lg:w-[68px]" : "lg:w-64"
        )}
      >
        {/* Sidebar header */}
        <div className={cn(
          "flex h-16 items-center border-b border-neutral-200 dark:border-neutral-800",
          collapsed ? "justify-center px-2" : "justify-between px-5"
        )}>
          <Link href="/app" className={cn(
            "flex items-center overflow-hidden",
            collapsed ? "h-8 w-8" : "h-[60px]"
          )}>
            {collapsed ? (
              <Image
                src="/images/logo-favicon.svg"
                alt="Relynt"
                width={32}
                height={32}
                className="h-8 w-8"
                priority
              />
            ) : (
              <Image
                src={theme === "dark" ? "/images/logo-full-white.svg" : "/images/logo-full-black.svg"}
                alt="Relynt"
                width={400}
                height={400}
                className="h-[180px] w-auto -my-[60px]"
                style={{ objectFit: 'contain', objectPosition: 'center 38%' }}
                priority
              />
            )}
          </Link>
          {!collapsed && (
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "lg:hidden p-1.5 rounded-lg",
                "text-neutral-500 dark:text-neutral-400",
                "hover:text-neutral-900 dark:hover:text-white",
                "hover:bg-neutral-100 dark:hover:bg-white/[0.06]",
                "transition-colors"
              )}
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className={cn("flex-1 py-4", collapsed ? "px-2" : "px-3")}>
          <ul className="space-y-1">
            {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
              const isActive =
                href === "/app"
                  ? pathname === href
                  : pathname === href || pathname.startsWith(href + "/");
              return (
                <li key={label}>
                  <Link
                    href={href}
                    title={collapsed ? label : undefined}
                    className={cn(
                      "flex items-center rounded-lg text-sm font-medium",
                      "transition-all duration-150",
                      "focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/50 focus-visible:ring-offset-2",
                      collapsed
                        ? "justify-center h-10 w-10 mx-auto"
                        : "gap-3 px-3 py-2.5",
                      isActive
                        ? "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900"
                        : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-white/[0.06]"
                    )}
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                    {!collapsed && <span>{label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Sidebar footer */}
        <div className={cn(
          "border-t border-neutral-200 dark:border-neutral-800",
          collapsed ? "p-2" : "p-3"
        )}>
          {collapsed ? (
            <div
              className="flex items-center justify-center h-10 w-10 mx-auto rounded-lg bg-neutral-100 dark:bg-neutral-900"
              title={currentOrg?.name || "Workspace"}
            >
              <span className="text-sm font-semibold text-neutral-700 dark:text-white">
                {(currentOrg?.name?.[0] || "W").toUpperCase()}
              </span>
            </div>
          ) : (
            <div
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg",
                "bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
              )}
            >
              <div className="h-8 w-8 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center shrink-0">
                <span className="text-sm font-semibold text-neutral-700 dark:text-white">
                  {(currentOrg?.name?.[0] || "W").toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">
                  {currentOrg?.name || "Workspace"}
                </p>
                <p className="text-xs text-neutral-500 truncate">
                  {currentOrg?.role ? `${currentOrg.role} plan` : "Free plan"}
                </p>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header
          className={cn(
            "sticky top-0 z-30 h-16 flex items-center gap-4 px-4 sm:px-6",
            "bg-white/80 dark:bg-[#0a0a0a]/90 backdrop-blur-xl",
            "border-b border-neutral-200 dark:border-neutral-800"
          )}
        >
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className={cn(
              "lg:hidden p-2 -ml-2 rounded-lg",
              "text-neutral-500 dark:text-neutral-400",
              "hover:text-neutral-900 dark:hover:text-white",
              "hover:bg-neutral-100 dark:hover:bg-white/[0.06]",
              "transition-colors"
            )}
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Sidebar collapse/expand toggle — desktop only */}
          <button
            type="button"
            onClick={toggleCollapsed}
            className={cn(
              "hidden lg:flex p-2 -ml-2 rounded-lg",
              "text-neutral-500 dark:text-neutral-400",
              "hover:text-neutral-900 dark:hover:text-white",
              "hover:bg-neutral-100 dark:hover:bg-white/[0.06]",
              "transition-colors"
            )}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-[18px] w-[18px]" />
            ) : (
              <PanelLeftClose className="h-[18px] w-[18px]" />
            )}
          </button>

          {/* Environment pill */}
          <div
            className={cn(
              "hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full",
              "bg-neutral-100 dark:bg-white/[0.06] border border-neutral-200 dark:border-neutral-800",
              "text-xs font-medium text-neutral-600 dark:text-neutral-400"
            )}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
            v0
          </div>

          {/* Search */}
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 dark:text-neutral-500" />
              <input
                type="text"
                placeholder="Search..."
                className={cn(
                  "w-full h-9 pl-9 pr-4 rounded-lg",
                  "bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800",
                  "text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500",
                  "focus:outline-none focus:ring-2 focus:ring-neutral-300 dark:focus:ring-neutral-700 focus:border-neutral-300 dark:focus:border-neutral-700",
                  "transition-all"
                )}
              />
            </div>
          </div>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Admin link */}
          {userInfo?.is_relynt_admin && (
            <Link
              href="/admin"
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-medium text-amber-700 hover:bg-amber-100 transition-colors"
            >
              <Shield className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}

          {/* Theme toggle */}
          <ThemeToggle />

          {/* User menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className={cn(
                "flex items-center gap-2 px-2 py-1.5 -mr-2 rounded-lg",
                "text-neutral-500 dark:text-neutral-400",
                "hover:text-neutral-900 dark:hover:text-white",
                "hover:bg-neutral-100 dark:hover:bg-white/[0.06]",
                "transition-colors",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/50"
              )}
            >
              <div className="h-7 w-7 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center">
                {userInfo?.email ? (
                  <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
                    {userInfo.email[0].toUpperCase()}
                  </span>
                ) : (
                  <User className="h-4 w-4" />
                )}
              </div>
              <ChevronDown className="h-4 w-4 hidden sm:block" />
            </button>

            {userMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setUserMenuOpen(false)}
                />
                <div className="absolute right-0 top-full mt-1 w-56 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-lg z-50 py-1">
                  {userInfo?.email && (
                    <div className="px-4 py-2 border-b border-neutral-100 dark:border-neutral-800">
                      <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">
                        {userInfo.display_name || userInfo.email.split("@")[0]}
                      </p>
                      <p className="text-xs text-neutral-500 truncate">{userInfo.email}</p>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
    </AppAuthProvider>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider defaultTheme="light">
      <DashboardContent>{children}</DashboardContent>
    </ThemeProvider>
  );
}
