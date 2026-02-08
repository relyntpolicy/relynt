"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

interface NewsletterCTAProps {
  title?: string;
  description?: string;
  placeholder?: string;
  buttonLabel?: string;
  variant?: "light" | "dark";
  className?: string;
}

export function NewsletterCTA({
  title = "Stay in the loop",
  description = "Get product updates, security notes, and policy patterns in your inbox.",
  placeholder = "you@company.com",
  buttonLabel = "Subscribe",
  variant = "light",
  className,
}: NewsletterCTAProps) {
  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "submitting" | "done">("idle");
  const isDark = variant === "dark";

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setTimeout(() => setStatus("done"), 600);
  }

  return (
    <div
      className={cn(
        "rounded-2xl overflow-hidden px-6 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12",
        isDark
          ? "bg-white/[0.03] border border-white/[0.06]"
          : "bg-white/80 backdrop-blur-sm border border-neutral-200/80 shadow-lg shadow-black/5",
        className
      )}
    >
      <div className="max-w-xl mx-auto text-center">
        <h3 className={cn(
          "font-display font-bold text-xl sm:text-2xl",
          isDark ? "text-white" : "text-neutral-900"
        )}>
          {title}
        </h3>
        <p className={cn(
          "mt-2 text-sm sm:text-base leading-relaxed",
          isDark ? "text-neutral-400" : "text-neutral-600"
        )}>
          {description}
        </p>
        {status === "done" ? (
          <p className={cn(
            "mt-6 text-sm font-medium",
            isDark ? "text-amber-400" : "text-emerald-700"
          )}>
            Thanks — you&apos;re on the list.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 flex flex-col sm:flex-row gap-3">
            <label htmlFor="newsletter-email" className="sr-only">
              Email
            </label>
            <input
              id="newsletter-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={placeholder}
              required
              disabled={status === "submitting"}
              className={cn(
                "flex-1 min-w-0 rounded-lg px-4 py-3 text-sm",
                "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:border-transparent",
                "disabled:opacity-60",
                isDark
                  ? "border border-white/[0.1] bg-white/[0.04] text-white placeholder:text-neutral-500 focus:ring-amber-500/40 focus:ring-offset-neutral-950"
                  : "border border-neutral-300 bg-white text-neutral-900 placeholder:text-neutral-400 focus:ring-accent"
              )}
            />
            <button
              type="submit"
              disabled={status === "submitting"}
              className={cn(
                "rounded-lg px-5 py-3 text-sm font-medium transition-colors disabled:opacity-60",
                isDark
                  ? "bg-white text-neutral-950 hover:bg-neutral-200 focus:outline-none focus:ring-2 focus:ring-white/40 focus:ring-offset-2 focus:ring-offset-neutral-950"
                  : "bg-neutral-900 text-white hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:ring-offset-2"
              )}
            >
              {status === "submitting" ? "Subscribing..." : buttonLabel}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
