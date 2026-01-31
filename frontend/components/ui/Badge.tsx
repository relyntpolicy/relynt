import * as React from "react";
import { cn } from "@/lib/cn";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "muted" | "accent";
}

const variantStyles = {
  default:
    "border border-white/10 bg-white/5 text-neutral-200",
  muted:
    "border border-white/5 bg-white/[0.02] text-neutral-400",
  accent:
    "border border-accent/30 bg-accent/10 text-accent-foreground",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-medium",
        variantStyles[variant],
        className
      )}
      {...props}
    />
  );
}
