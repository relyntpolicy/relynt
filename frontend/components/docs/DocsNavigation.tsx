"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

interface NavItem {
  title: string;
  href: string;
}

const FLAT_NAV: NavItem[] = [
  { title: "Introduction", href: "/docs" },
  { title: "Quickstart", href: "/docs/quickstart" },
  { title: "Agents", href: "/docs/concepts/agents" },
  { title: "Policies", href: "/docs/concepts/policies" },
  { title: "Receipts", href: "/docs/concepts/receipts" },
  { title: "Approvals", href: "/docs/concepts/approvals" },
  { title: "Agent Tool Call", href: "/docs/api-reference/agent-tool-call" },
  { title: "Receipts API", href: "/docs/api-reference/receipts" },
];

export function DocsNavigation() {
  const pathname = usePathname();
  const idx = FLAT_NAV.findIndex((n) => n.href === pathname);

  const prev = idx > 0 ? FLAT_NAV[idx - 1] : null;
  const next = idx >= 0 && idx < FLAT_NAV.length - 1 ? FLAT_NAV[idx + 1] : null;

  if (!prev && !next) return null;

  return (
    <nav className="mt-12 pt-6 border-t border-white/[0.06] grid grid-cols-2 gap-4">
      {prev ? (
        <Link
          href={prev.href}
          className={cn(
            "group flex items-center gap-2 rounded-lg border border-white/[0.06] px-4 py-3",
            "hover:border-white/10 hover:bg-white/[0.02] transition-colors"
          )}
        >
          <ChevronLeft className="h-4 w-4 text-neutral-500 group-hover:text-neutral-300 transition-colors" />
          <div className="text-left">
            <div className="text-xs text-neutral-500">Previous</div>
            <div className="text-sm text-neutral-200 font-medium">
              {prev.title}
            </div>
          </div>
        </Link>
      ) : (
        <div />
      )}
      {next ? (
        <Link
          href={next.href}
          className={cn(
            "group flex items-center justify-end gap-2 rounded-lg border border-white/[0.06] px-4 py-3",
            "hover:border-white/10 hover:bg-white/[0.02] transition-colors col-start-2"
          )}
        >
          <div className="text-right">
            <div className="text-xs text-neutral-500">Next</div>
            <div className="text-sm text-neutral-200 font-medium">
              {next.title}
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-neutral-500 group-hover:text-neutral-300 transition-colors" />
        </Link>
      ) : (
        <div />
      )}
    </nav>
  );
}
