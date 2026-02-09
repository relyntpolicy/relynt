import { cn } from "@/lib/cn";
import { Info, AlertTriangle, Lightbulb, ShieldAlert } from "lucide-react";

const variants = {
  info: {
    border: "border-blue-500/30",
    bg: "bg-blue-500/5",
    icon: Info,
    iconColor: "text-blue-400",
  },
  warning: {
    border: "border-amber-500/30",
    bg: "bg-amber-500/5",
    icon: AlertTriangle,
    iconColor: "text-amber-400",
  },
  tip: {
    border: "border-emerald-500/30",
    bg: "bg-emerald-500/5",
    icon: Lightbulb,
    iconColor: "text-emerald-400",
  },
  danger: {
    border: "border-red-500/30",
    bg: "bg-red-500/5",
    icon: ShieldAlert,
    iconColor: "text-red-400",
  },
} as const;

export function Callout({
  variant = "info",
  children,
}: {
  variant?: keyof typeof variants;
  children: React.ReactNode;
}) {
  const v = variants[variant];
  const Icon = v.icon;

  return (
    <div
      className={cn(
        "flex gap-3 rounded-lg border-l-2 px-4 py-3 mb-4",
        v.border,
        v.bg
      )}
    >
      <Icon className={cn("h-5 w-5 shrink-0 mt-0.5", v.iconColor)} />
      <div className="text-sm text-neutral-300 [&>p]:mb-0">{children}</div>
    </div>
  );
}
