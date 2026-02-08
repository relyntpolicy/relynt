"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";
import { Footer } from "@/components/site/Footer";
import { API_URL } from "@/lib/api-url";
const transition = { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const };

export function RequestAccessSection() {
  const reduceMotion = useReducedMotion() ?? false;
  const [submitted, setSubmitted] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);

  const fadeIn = {
    initial: reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition,
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const company = formData.get("company") as string;
    const message = formData.get("message") as string;

    try {
      const res = await fetch(`${API_URL}/v1/access-requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          company_name: company || "Not specified",
          message: message || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        const msg = data.error?.message || data.error || "Failed to submit. Please try again.";
        setError(msg);
        setSubmitting(false);
        return;
      }

      setStatusMessage(data.message);
      setSubmitted(true);
    } catch {
      setError("Network error. Please check your connection and try again.");
      setSubmitting(false);
    }
  }

  return (
    <section
      className="relative overflow-hidden min-h-[80vh] py-section-mobile lg:py-section border-t border-white/[0.04]"
      aria-labelledby="request-access-heading"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute right-[-10%] top-[10%] h-[50%] w-[40%] rounded-full bg-amber-400/[0.03] blur-[100px]" />
      </div>
      <Container size="wide" className="relative z-10">
        <motion.div
          {...fadeIn}
          className="grid grid-cols-1 lg:grid-cols-2 gap-0 min-h-[70vh] lg:min-h-[75vh] rounded-2xl overflow-hidden border border-white/[0.06] bg-white/[0.03] backdrop-blur-sm shadow-xl shadow-black/20"
        >
          <div className="relative min-h-[40vh] lg:min-h-0 lg:min-w-0">
            <Image
              src="/images/nature1.jpeg"
              alt=""
              fill
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority={false}
            />
            <div className="absolute inset-0 bg-neutral-950/50" aria-hidden />
          </div>

          <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10 border-t lg:border-t-0 lg:border-l border-white/[0.06]">
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-amber-400/60" aria-hidden />
              <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-neutral-500">
                Request access
              </span>
            </div>
            <h1
              id="request-access-heading"
              className="font-sans font-semibold tracking-tight text-white text-2xl sm:text-3xl lg:text-4xl leading-tight"
            >
              Get early access to Relynt
            </h1>
            <p className="mt-3 text-neutral-400 text-sm sm:text-base leading-relaxed">
              Tell us a bit about your use case. We&apos;ll get back to you shortly.
            </p>

            {submitted ? (
              <div className="mt-8 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-4">
                <p className="text-emerald-300 text-sm font-medium">
                  {statusMessage || "Thanks — we've received your request and will email you when approved."}
                </p>
                <Link
                  href="/"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  Back to home
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            ) : (
              <>
                {error && (
                  <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-neutral-400 mb-1.5">
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      className={cn(
                        "w-full rounded-lg border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder:text-neutral-500",
                        "focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:ring-offset-2 focus:ring-offset-neutral-950 focus:border-white/[0.15]"
                      )}
                      placeholder="you@company.com"
                    />
                  </div>
                  <div>
                    <label htmlFor="company" className="block text-sm font-medium text-neutral-400 mb-1.5">
                      Company
                    </label>
                    <input
                      id="company"
                      name="company"
                      type="text"
                      required
                      autoComplete="organization"
                      className={cn(
                        "w-full rounded-lg border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder:text-neutral-500",
                        "focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:ring-offset-2 focus:ring-offset-neutral-950 focus:border-white/[0.15]"
                      )}
                      placeholder="Your company"
                    />
                  </div>
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-neutral-400 mb-1.5">
                      Message <span className="text-neutral-500 font-normal">(optional)</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={4}
                      className={cn(
                        "w-full rounded-lg border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder:text-neutral-500 resize-y",
                        "focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:ring-offset-2 focus:ring-offset-neutral-950 focus:border-white/[0.15]"
                      )}
                      placeholder="What are you hoping to use Relynt for?"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className={cn(
                        "inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-medium text-neutral-950",
                        "hover:bg-neutral-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950",
                        "transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      )}
                    >
                      {submitting ? "Submitting..." : "Submit request"}
                      {!submitting && (
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                      )}
                    </button>
                    <Link
                      href="/"
                      className="text-sm font-medium text-neutral-500 hover:text-white transition-colors"
                    >
                      Back to home
                    </Link>
                  </div>
                </form>
              </>
            )}
          </div>
        </motion.div>

        <div className="mt-16 lg:mt-20">
          <Footer />
        </div>
      </Container>
    </section>
  );
}
