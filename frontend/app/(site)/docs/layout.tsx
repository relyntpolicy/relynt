"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { DocsNavigation } from "@/components/docs/DocsNavigation";
import { Menu, X, ChevronDown } from "lucide-react";

/* ─── Navigation data ─── */

interface NavLink {
  title: string;
  href: string;
}

interface NavGroup {
  title: string;
  children: NavLink[];
}

type NavEntry = NavLink | NavGroup;

function isGroup(entry: NavEntry): entry is NavGroup {
  return "children" in entry;
}

const DOCS_NAV: NavEntry[] = [
  { title: "Introduction", href: "/docs" },
  { title: "Quickstart", href: "/docs/quickstart" },
  {
    title: "Concepts",
    children: [
      { title: "Agents", href: "/docs/concepts/agents" },
      { title: "Policies", href: "/docs/concepts/policies" },
      { title: "Receipts", href: "/docs/concepts/receipts" },
      { title: "Approvals", href: "/docs/concepts/approvals" },
    ],
  },
  {
    title: "API Reference",
    children: [
      { title: "Agent Tool Call", href: "/docs/api-reference/agent-tool-call" },
      { title: "Receipts", href: "/docs/api-reference/receipts" },
    ],
  },
];

/* ─── Sidebar link ─── */

function SidebarLink({
  href,
  title,
  active,
  onClick,
}: NavLink & { active: boolean; onClick?: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "block rounded-md px-3 py-1.5 text-sm transition-colors",
        active
          ? "bg-white/10 text-white font-medium"
          : "text-neutral-400 hover:text-neutral-200 hover:bg-white/[0.04]"
      )}
    >
      {title}
    </Link>
  );
}

/* ─── Collapsible section ─── */

function SidebarGroup({
  group,
  pathname,
  onNavigate,
}: {
  group: NavGroup;
  pathname: string;
  onNavigate?: () => void;
}) {
  const hasActive = group.children.some((c) => c.href === pathname);
  const [open, setOpen] = React.useState(hasActive);

  // Auto-open when navigating into this group
  React.useEffect(() => {
    if (hasActive && !open) setOpen(true);
  }, [hasActive]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between rounded-md px-3 py-1.5 text-sm font-medium text-neutral-300 hover:text-white hover:bg-white/[0.04] transition-colors"
      >
        {group.title}
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 text-neutral-500 transition-transform",
            open && "rotate-180"
          )}
        />
      </button>
      {open && (
        <div className="ml-3 mt-1 space-y-0.5 border-l border-white/[0.06] pl-3">
          {group.children.map((child) => (
            <SidebarLink
              key={child.href}
              {...child}
              active={child.href === pathname}
              onClick={onNavigate}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Sidebar content ─── */

function SidebarContent({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="space-y-1 py-6 px-4">
      <div className="px-3 mb-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Documentation
        </span>
      </div>
      {DOCS_NAV.map((entry) =>
        isGroup(entry) ? (
          <SidebarGroup
            key={entry.title}
            group={entry}
            pathname={pathname}
            onNavigate={onNavigate}
          />
        ) : (
          <SidebarLink
            key={entry.href}
            {...entry}
            active={entry.href === pathname}
            onClick={onNavigate}
          />
        )
      )}
    </nav>
  );
}

/* ─── Layout ─── */

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  // Close mobile sidebar on route change
  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="pt-20 min-h-screen">
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-20 left-0 z-40 p-2">
        <button
          onClick={() => setMobileOpen(true)}
          className="flex items-center gap-1.5 rounded-md border border-white/10 bg-neutral-900/90 backdrop-blur-sm px-3 py-1.5 text-sm text-neutral-300 hover:text-white transition-colors"
        >
          <Menu className="h-4 w-4" />
          Menu
        </button>
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-72 bg-neutral-950 border-r border-white/[0.06] overflow-y-auto">
            <div className="flex items-center justify-between px-4 pt-4">
              <span className="text-sm font-semibold text-white">Docs</span>
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-md p-1 text-neutral-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarContent
              pathname={pathname}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl flex">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-20 h-[calc(100vh-5rem)] overflow-y-auto border-r border-white/[0.06] bg-neutral-900/30">
            <SidebarContent pathname={pathname} />
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0 px-6 py-10 lg:px-12 lg:py-12 max-w-3xl">
          {children}
          <DocsNavigation />
        </main>
      </div>
    </div>
  );
}
