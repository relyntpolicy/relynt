"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

interface NewsletterCTAProps {
  title?: string;
  description?: string;
  placeholder?: string;
  buttonLabel?: string;
  className?: string;
}

export function NewsletterCTA({
  title = "Stay in the loop",
  description = "Get product updates, security notes, and policy patterns in your inbox.",
  placeholder = "you@company.com",
  buttonLabel = "Subscribe",
  className,
}: NewsletterCTAProps) {
  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "submitting" | "done">("idle");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setTimeout(() => setStatus("done"), 600);
  }

  return (
    <div
      className={cn(
        "rounded-2xl overflow-hidden",
        "bg-white/80 backdrop-blur-sm border border-neutral-200/80",
        "shadow-lg shadow-black/5 px-6 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12",
        className
      )}
    >
      <div className="max-w-xl mx-auto text-center">
        <h3 className="font-display font-bold text-neutral-900 text-xl sm:text-2xl">
          {title}
        </h3>
        <p className="mt-2 text-neutral-600 text-sm sm:text-base leading-relaxed">
          {description}
        </p>
        {status === "done" ? (
          <p className="mt-6 text-sm font-medium text-emerald-700">
            Thanks — you’re on the list.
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
                "flex-1 min-w-0 rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-900",
                "placeholder:text-neutral-400",
                "focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:border-transparent",
                "disabled:opacity-60"
              )}
            />
            <button
              type="submit"
              disabled={status === "submitting"}
              className={cn(
                "rounded-lg bg-neutral-900 px-5 py-3 text-sm font-medium text-white",
                "hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-500 focus:ring-offset-2",
                "transition-colors disabled:opacity-60"
              )}
            >
              {status === "submitting" ? "Subscribing…" : buttonLabel}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
