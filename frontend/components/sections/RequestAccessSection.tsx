"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Row, PixelMark } from "@/components/landing/Frame";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { API_URL } from "@/lib/api-url";
import { ArrowRight } from "lucide-react";

const labelCls = "s-mono mb-2 block text-mute";
const fieldCls =
  "w-full border border-rule bg-paper px-3.5 py-3 text-[0.9375rem] placeholder:text-faint focus:border-ink focus:outline-none";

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
    <div className="s-page min-h-screen pt-[4.5rem]">
      <Row n="01" labelledBy="request-access-heading" className="s-pad pb-12 pt-16 lg:pb-16 lg:pt-28">
        <p className="s-chip">{"// REQUEST ACCESS"}</p>
        <h1 id="request-access-heading" className="s-h2 mt-6">
          Get early access to Relynt
        </h1>
        <p className="s-lede mt-6 max-w-xl">
          Tell us a bit about your use case. We&apos;ll get back to you shortly.
        </p>
      </Row>

      <Row n="02" className="grid lg:grid-cols-[minmax(0,0.6fr)_minmax(0,0.4fr)]">
        <div className="p-3 sm:p-6 lg:p-8">
          <div data-reveal="block" className="border border-rule bg-sheet p-5 sm:p-8">
            {submitted ? (
              <div>
                <p className="flex items-start gap-3 font-medium">
                  <span aria-hidden className="mt-2 block h-1.5 w-1.5 shrink-0 bg-signal" />
                  {statusMessage || "Thanks — we've received your request and will email you when approved."}
                </p>
                <Link href="/" className="s-link mt-6">
                  Back to home
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <>
                {error && (
                  <div role="alert" className="mb-6 border border-red-600/40 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="email" className={labelCls}>
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      className={fieldCls}
                      placeholder="you@company.com"
                    />
                  </div>
                  <div>
                    <label htmlFor="company" className={labelCls}>
                      Company
                    </label>
                    <input
                      id="company"
                      name="company"
                      type="text"
                      required
                      autoComplete="organization"
                      className={fieldCls}
                      placeholder="Your company"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="message" className={labelCls}>
                      Message <span className="text-faint">(optional)</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={6}
                      className={`${fieldCls} resize-y`}
                      placeholder="What are you hoping to use Relynt for?"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-4 pt-1 sm:col-span-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="s-btn disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <PixelMark className="h-4 w-4 text-signal" />
                      {submitting ? "Submitting..." : "Submit request"}
                      {!submitting && <ArrowRight className="h-4 w-4" />}
                    </button>
                    <Link href="/" className="s-link">
                      Back to home
                    </Link>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>

        <div className="s-hatch border-t border-rule p-3 sm:p-6 lg:border-l lg:border-t-0 lg:p-8">
          <div data-reveal="block" className="s-dots relative h-full min-h-[16rem] border border-rule bg-sheet">
            <Image
              src="/images/nature1.jpeg"
              alt=""
              fill
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 450px"
            />
          </div>
        </div>
      </Row>

      <LandingFooter n="03" />
    </div>
  );
}
