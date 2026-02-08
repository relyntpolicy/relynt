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
      { label: "Docs", href: "/docs" },
      { label: "API Reference", href: "/docs/api" },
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
] as const;

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer aria-label="Footer">
      {/* Main footer content */}
      <div className="border-t border-white/[0.06] pt-12 pb-8 lg:pt-16 lg:pb-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_auto]">
          {/* Left: logo */}
          <div>
            <Link href="/" className="inline-block">
              <Image
                src="/images/logo-full-white.svg"
                alt="Relynt"
                width={800}
                height={224}
                className="block h-16 sm:h-20 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Right: link columns */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 lg:gap-16">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-neutral-500 mb-4">
                  {col.title}
                </p>
                <ul className="space-y-3">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-neutral-400 hover:text-white transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/[0.06] py-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-neutral-600">
          &copy; {year} Relynt
        </p>
      </div>
    </footer>
  );
}
