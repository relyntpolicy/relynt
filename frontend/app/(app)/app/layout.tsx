"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { ThemeProvider, useTheme } from "@/components/theme/ThemeProvider";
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
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Overview", href: "/app", icon: LayoutDashboard },
  { label: "Agents", href: "/app/agents", icon: Bot },
  { label: "Policies", href: "/app/policies", icon: Shield },
  { label: "Receipts", href: "/app/receipts", icon: Receipt },
  { label: "Demo", href: "/app/demo", icon: Play },
  { label: "Settings", href: "/app/settings/onboarding", icon: Settings },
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

function DashboardContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  // Close sidebar on route change
  React.useEffect(() => {
    setSidebarOpen(false);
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

  return (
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
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col",
          "bg-white dark:bg-[#111111]",
          "border-r border-neutral-200 dark:border-neutral-800",
          "transform transition-transform duration-200 ease-out",
          "lg:translate-x-0 lg:static",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Sidebar header */}
        <div className="flex h-16 items-center justify-between px-5 border-b border-neutral-200 dark:border-neutral-800">
          <Link href="/app" className="flex items-center overflow-hidden h-[60px]">
            <Image
              src={theme === "dark" ? "/images/logo-full-white.svg" : "/images/logo-full-black.svg"}
              alt="Relynt"
              width={400}
              height={400}
              className="h-[180px] w-auto -my-[60px]"
              style={{ objectFit: 'contain', objectPosition: 'center 38%' }}
              priority
            />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className={cn(
              "lg:hidden p-1.5 -mr-1.5 rounded-lg",
              "text-neutral-500 dark:text-neutral-400",
              "hover:text-neutral-900 dark:hover:text-white",
              "hover:bg-neutral-100 dark:hover:bg-white/[0.06]",
              "transition-colors"
            )}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4">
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
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium",
                      "transition-all duration-150",
                      "focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400/50 focus-visible:ring-offset-2",
                      isActive
                        ? "bg-neutral-900 dark:bg-white text-white dark:text-neutral-900"
                        : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-white/[0.06]"
                    )}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Sidebar footer */}
        <div className="p-3 border-t border-neutral-200 dark:border-neutral-800">
          <div
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg",
              "bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
            )}
          >
            <div className="h-8 w-8 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center">
              <span className="text-sm font-semibold text-neutral-700 dark:text-white">R</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-neutral-900 dark:text-white truncate">
                Workspace
              </p>
              <p className="text-xs text-neutral-500 truncate">Free plan</p>
            </div>
          </div>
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

          {/* Environment pill */}
          <div
            className={cn(
              "hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full",
              "bg-neutral-100 dark:bg-white/[0.06] border border-neutral-200 dark:border-neutral-800",
              "text-xs font-medium text-neutral-600 dark:text-neutral-400"
            )}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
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

          {/* Theme toggle */}
          <ThemeToggle />

          {/* User menu */}
          <button
            type="button"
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
              <User className="h-4 w-4" />
            </div>
            <ChevronDown className="h-4 w-4 hidden sm:block" />
          </button>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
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
