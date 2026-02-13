"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";

const FOOTER_COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: "/#product" },
      { label: "Security", href: "/#security" },
      { label: "Pricing", href: "/#pricing" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Docs", href: "https://docs.relyntpolicy.com", external: true },
      { label: "API Reference", href: "https://docs.relyntpolicy.com/docs/api-reference/agent-tool-call", external: true },
      { label: "Blog", href: "/blog" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/#about" },
      { label: "Contact", href: "/#talk" },
      { label: "Request access", href: "/request-access" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms of Service", href: "#" },
      { label: "Privacy Policy", href: "#" },
    ],
  },
] as const;

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer aria-label="Footer">
      {/* Main footer content */}
      <div className="border-t border-white/[0.06] pt-12 pb-8 lg:pt-16 lg:pb-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_auto]">
          {/* Left: logo + tagline + social */}
          <div>
            <Link href="/" className="inline-block">
              <Image
                src="/images/logo-full-white.svg"
                alt="Relynt"
                width={800}
                height={224}
                className="block h-32 sm:h-40 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 max-w-sm text-sm text-neutral-500 leading-relaxed">
              Governing AI agent write actions with policy, approvals, and signed receipts.
            </p>

            {/* Social icons */}
            <div className="mt-6 flex items-center gap-4">
              {/* X (Twitter) */}
              <a
                href="#"
                aria-label="Follow us on X"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-neutral-500 hover:text-white hover:border-white/[0.15] transition-colors"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              {/* LinkedIn */}
              <a
                href="#"
                aria-label="Follow us on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-neutral-500 hover:text-white hover:border-white/[0.15] transition-colors"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Right: link columns */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 lg:gap-14">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-neutral-500 mb-4">
                  {col.title}
                </p>
                <ul className="space-y-3">
                  {col.links.map((link) => {
                    const isExternal = "external" in link && link.external;
                    return (
                      <li key={link.label}>
                        {isExternal ? (
                          <a
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-neutral-400 hover:text-white transition-colors"
                          >
                            {link.label}
                          </a>
                        ) : (
                          <Link
                            href={link.href}
                            className="text-sm text-neutral-400 hover:text-white transition-colors"
                          >
                            {link.label}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/[0.06] py-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm font-semibold text-neutral-400">
          &copy; {year} Relynt
        </p>
      </div>

      {/* Giant brand watermark — subtle, matches site theme (no background) */}
      <div
        className="relative overflow-hidden select-none pointer-events-none -mx-1"
        aria-hidden
        style={{ height: "clamp(120px, 18vw, 260px)" }}
      >
        <span
          className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-[38%] whitespace-nowrap font-black leading-none tracking-tight text-white/[0.06]"
          style={{
            fontSize: "clamp(160px, 22vw, 360px)",
            WebkitTextStroke: "2px rgba(255,255,255,0.12)",
          }}
        >
          Relynt
        </span>
      </div>
    </footer>
  );
}
