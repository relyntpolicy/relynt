"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/Container";

const FOOTER_LINKS = [
  { label: "Docs", href: "/docs" },
  { label: "API", href: "/docs/api" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/#talk" },
] as const;

const linkClass =
  "text-sm text-neutral-700 hover:text-neutral-900 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-700 rounded";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      className={cn(
        "rounded-2xl mx-4 sm:mx-6 lg:mx-8 mb-4 sm:mb-6 lg:mb-8",
        "py-6 px-6 sm:py-6 sm:px-8",
        "bg-neutral-700/85 backdrop-blur-xl shadow-lg shadow-black/20",
        "border border-neutral-600/60"
      )}
      aria-label="Footer"
    >
      <Container size="wide" className="!max-w-none !px-0">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6 sm:gap-8">
            <Link href="/" className="shrink-0 overflow-hidden">
              <Image
                src="/images/logo-full.png"
                alt="Relynt"
                width={800}
                height={224}
                className="block h-32 sm:h-40 w-auto object-contain -my-8 sm:-my-10"
                style={{ mixBlendMode: "lighten" }}
              />
            </Link>
            <nav aria-label="Footer links" className="flex flex-wrap items-center gap-6 sm:gap-8">
              {FOOTER_LINKS.map(({ label, href }) => (
                <Link key={label} href={href} className={linkClass}>
                  {label}
                </Link>
              ))}
            </nav>
          </div>
          <p className="text-xs text-neutral-600 shrink-0">
            © {year} Relynt
          </p>
        </div>
      </Container>
    </footer>
  );
}
