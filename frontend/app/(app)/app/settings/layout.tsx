"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { ListChecks, MessageSquare } from "lucide-react";

const SETTINGS_TABS = [
  { label: "Onboarding", href: "/app/settings/onboarding", icon: ListChecks },
  { label: "Slack", href: "/app/settings/slack", icon: MessageSquare },
] as const;

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="space-y-6">
      {/* Settings tabs */}
      <div className="flex items-center gap-1 border-b border-neutral-200 dark:border-neutral-800">
        {SETTINGS_TABS.map(({ label, href, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium",
                "border-b-2 -mb-px transition-colors",
                isActive
                  ? "border-neutral-900 dark:border-white text-neutral-900 dark:text-white"
                  : "border-transparent text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </div>

      {/* Tab content */}
      {children}
    </div>
  );
}
