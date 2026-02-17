"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { usePolicy } from "../policy-context";
import { Settings } from "lucide-react";

export default function PolicySettingsPage() {
  const { policy } = usePolicy();

  if (!policy) return null;

  return (
    <div className="space-y-4 pt-2 max-w-2xl">
      <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
        Settings
      </h2>

      <div
        className={cn(
          "rounded-xl p-6",
          "bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        )}
      >
        <div className="flex items-center gap-3 mb-4">
          <Settings className="h-5 w-5 text-neutral-400" />
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
            Policy Info
          </h3>
        </div>
        <div className="space-y-3 text-sm">
          <div>
            <span className="text-neutral-500">Name:</span>{" "}
            <span className="text-neutral-900 dark:text-white font-medium">{policy.name}</span>
          </div>
          <div>
            <span className="text-neutral-500">Description:</span>{" "}
            <span className="text-neutral-900 dark:text-white">{policy.description || "—"}</span>
          </div>
          <div>
            <span className="text-neutral-500">ID:</span>{" "}
            <code className="text-xs font-mono text-neutral-600 dark:text-neutral-400">{policy.id}</code>
          </div>
          <div>
            <span className="text-neutral-500">Versions:</span>{" "}
            <span className="text-neutral-900 dark:text-white">{policy.versions.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
