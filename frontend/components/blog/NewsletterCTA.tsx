"use client";

import * as React from "react";
import { PixelMark } from "@/components/landing/Frame";

interface NewsletterCTAProps {
  title?: string;
  description?: string;
  placeholder?: string;
  buttonLabel?: string;
}

export function NewsletterCTA({
  title = "Stay in the loop",
  description = "Get product updates, security notes, and policy patterns in your inbox.",
  placeholder = "you@company.com",
  buttonLabel = "Subscribe",
}: NewsletterCTAProps) {
  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "submitting" | "done">("idle");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setTimeout(() => setStatus("done"), 600);
  }

  return (
    <div className="grid items-end gap-10 lg:grid-cols-2 lg:gap-16">
      <div>
        <h3 className="s-h2">{title}</h3>
        <p className="s-lede mt-6 max-w-md">{description}</p>
      </div>
      {status === "done" ? (
        <p className="font-medium text-signal">
          Thanks — you&apos;re on the list.
        </p>
      ) : (
        <form data-reveal onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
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
            className="h-14 min-w-0 shrink-0 border sm:flex-1 sm:shrink border-rule bg-coal px-4 text-sheet placeholder:text-faint focus:border-faint focus:outline-none disabled:opacity-60"
          />
          <button type="submit" disabled={status === "submitting"} className="s-btn s-btn-invert disabled:opacity-60">
            <PixelMark className="h-4 w-4 text-signal" />
            {status === "submitting" ? "Subscribing..." : buttonLabel}
          </button>
        </form>
      )}
    </div>
  );
}
