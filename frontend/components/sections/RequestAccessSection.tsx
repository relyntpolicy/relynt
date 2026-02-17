"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { Footer } from "@/components/site/Footer";
import { API_URL } from "@/lib/api-url";
import { ArrowRight } from "lucide-react";

export function RequestAccessSection() {
  const [submitted, setSubmitted] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [statusMessage, setStatusMessage] = React.useState<string | null>(null);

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
    <section className="relative overflow-hidden min-h-[80vh] py-32">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 min-h-[70vh] lg:min-h-[75vh] rounded-2xl overflow-hidden border border-border bg-card card-shadow">
          <div className="relative min-h-[40vh] lg:min-h-0 lg:min-w-0">
            <Image
              src="/images/nature1.jpeg"
              alt=""
              fill
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-background/50" aria-hidden />
          </div>

          <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10 border-t lg:border-t-0 lg:border-l border-border">
            <p className="text-sm font-mono text-primary mb-4">{"// REQUEST ACCESS"}</p>
            <h1 className="font-heading font-semibold tracking-tight text-foreground text-2xl sm:text-3xl lg:text-4xl leading-tight">
              Get early access to Relynt
            </h1>
            <p className="mt-3 text-muted-foreground text-sm sm:text-base leading-relaxed">
              Tell us a bit about your use case. We&apos;ll get back to you shortly.
            </p>

            {submitted ? (
              <div className="mt-8 rounded-xl border border-primary/30 bg-primary/10 px-5 py-4">
                <p className="text-primary text-sm font-medium">
                  {statusMessage || "Thanks — we've received your request and will email you when approved."}
                </p>
                <Link
                  href="/"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                >
                  Back to home
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <>
                {error && (
                  <div className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-muted-foreground mb-1.5">
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50"
                      placeholder="you@company.com"
                    />
                  </div>
                  <div>
                    <label htmlFor="company" className="block text-sm font-medium text-muted-foreground mb-1.5">
                      Company
                    </label>
                    <input
                      id="company"
                      name="company"
                      type="text"
                      required
                      autoComplete="organization"
                      className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50"
                      placeholder="Your company"
                    />
                  </div>
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-muted-foreground mb-1.5">
                      Message <span className="text-muted-foreground font-normal">(optional)</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={4}
                      className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground resize-y focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50"
                      placeholder="What are you hoping to use Relynt for?"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className={cn(
                        "inline-flex h-11 items-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background",
                        "hover:bg-foreground/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        "transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      )}
                    >
                      {submitting ? "Submitting..." : "Submit request"}
                      {!submitting && <ArrowRight className="h-4 w-4" />}
                    </button>
                    <Link
                      href="/"
                      className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Back to home
                    </Link>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>

        <div className="mt-16 lg:mt-20">
          <Footer />
        </div>
      </div>
    </section>
  );
}
