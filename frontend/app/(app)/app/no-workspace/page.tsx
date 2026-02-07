"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";
import { Building2, ArrowRight } from "lucide-react";

export default function NoWorkspacePage() {
  return (
    <div className="max-w-md mx-auto py-12 text-center">
      <div className="rounded-full bg-neutral-100 dark:bg-neutral-800 w-16 h-16 flex items-center justify-center mx-auto mb-6">
        <Building2 className="h-8 w-8 text-neutral-500 dark:text-neutral-400" />
      </div>
      <h1 className="text-xl font-semibold text-neutral-900 dark:text-white mb-2">
        No workspace
      </h1>
      <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6">
        Your account is not part of any organization yet. Contact your admin or
        support to get access to a workspace.
      </p>
      <Link
        href="/app"
        className={cn(
          "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg",
          "text-sm font-medium bg-neutral-900 dark:bg-white text-white dark:text-neutral-900",
          "hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-colors"
        )}
      >
        <ArrowRight className="h-4 w-4" />
        Back to app
      </Link>
    </div>
  );
}
