"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";
import { Footer } from "@/components/site/Footer";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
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
      className="relative overflow-hidden bg-white min-h-[80vh] py-section-mobile lg:py-section"
      aria-labelledby="request-access-heading"
    >
      <Container size="wide" className="relative z-10">
        <motion.div
          {...fadeIn}
          className="grid grid-cols-1 lg:grid-cols-2 gap-0 lg:gap-0 min-h-[70vh] lg:min-h-[75vh] rounded-2xl overflow-hidden border border-neutral-200/80 shadow-xl"
        >
          {/* Left: image background */}
          <div className="relative min-h-[40vh] lg:min-h-0 lg:min-w-0">
            <Image
              src="/images/nature1.jpeg"
              alt=""
              fill
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority={false}
            />
          </div>

          {/* Right: form */}
          <div
            className={cn(
              "flex flex-col justify-center p-6 sm:p-8 lg:p-10",
              "bg-white border-t lg:border-t-0 lg:border-l border-neutral-200/80"
            )}
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-accent/60" aria-hidden />
              <span className="text-xs font-medium uppercase tracking-[0.15em] text-neutral-600">
                Request access
              </span>
            </div>
            <h1
              id="request-access-heading"
              className="font-display font-bold text-neutral-900 text-2xl sm:text-3xl lg:text-4xl leading-tight"
            >
              Get early access to Relynt
            </h1>
            <p className="mt-3 text-neutral-600 text-sm sm:text-base leading-relaxed">
              Tell us a bit about your use case. We&apos;ll get back to you shortly.
            </p>

            {submitted ? (
              <div className="mt-8 rounded-xl bg-emerald-50 border border-emerald-200/80 px-5 py-4">
                <p className="text-emerald-800 text-sm font-medium">
                  {statusMessage || "Thanks — we've received your request and will email you when approved."}
                </p>
                <Link
                  href="/"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800"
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
                  <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-1.5">
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      className={cn(
                        "w-full rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm text-neutral-900",
                        "placeholder:text-neutral-400",
                        "focus:outline-none focus:ring-2 focus:ring-accent/50 focus:ring-offset-2 focus:border-transparent"
                      )}
                      placeholder="you@company.com"
                    />
                  </div>
                  <div>
                    <label htmlFor="company" className="block text-sm font-medium text-neutral-700 mb-1.5">
                      Company
                    </label>
                    <input
                      id="company"
                      name="company"
                      type="text"
                      required
                      autoComplete="organization"
                      className={cn(
                        "w-full rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm text-neutral-900",
                        "placeholder:text-neutral-400",
                        "focus:outline-none focus:ring-2 focus:ring-accent/50 focus:ring-offset-2 focus:border-transparent"
                      )}
                      placeholder="Your company"
                    />
                  </div>
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-neutral-700 mb-1.5">
                      Message <span className="text-neutral-400 font-normal">(optional)</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={4}
                      className={cn(
                        "w-full rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm text-neutral-900 resize-y",
                        "placeholder:text-neutral-400",
                        "focus:outline-none focus:ring-2 focus:ring-accent/50 focus:ring-offset-2 focus:border-transparent"
                      )}
                      placeholder="What are you hoping to use Relynt for?"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className={cn(
                        "inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-medium text-neutral-900 border border-neutral-200",
                        "hover:bg-neutral-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-offset-2",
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
                      className="text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors"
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
