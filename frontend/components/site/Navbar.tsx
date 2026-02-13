"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/cn";

const NAV_LINKS = [
  { label: "Security", href: "/#security" },
  { label: "Docs", href: "https://docs.relyntpolicy.com", external: true },
  { label: "Blog", href: "/blog" },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <header className="sticky top-0 z-50 flex justify-center px-4 pt-4 sm:px-6 sm:pt-5">
        {/* Floating glass pill — relative so logo can be absolutely positioned; shrink-0 so all links stay visible */}
        <nav
          className={cn(
            "relative inline-flex items-center gap-0.5 rounded-full shrink-0",
            "md:min-w-[36rem]",
            "pl-36 sm:pl-40 pr-3 py-2.5 sm:pr-4 sm:py-3",
            "bg-white/[0.06] backdrop-blur-2xl",
            "border border-white/[0.10]",
            "shadow-lg shadow-black/20"
          )}
        >
          {/* Logo — absolutely positioned, vertically centered, doesn't affect pill width */}
          <Link
            href="/"
            className="absolute left-3 top-1/2 -translate-y-1/2 z-10 flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30 rounded-full"
          >
            <Image
              src="/images/logo-full-white.svg"
              alt="Relynt"
              width={1000}
              height={280}
              className="block h-32 sm:h-40 w-auto object-contain [filter:drop-shadow(0_2px_4px_rgba(0,0,0,0.9))]"
              priority
            />
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-0.5 shrink-0">
            {NAV_LINKS.map(({ label, href, ...rest }) => {
              const isExternal = "external" in rest && rest.external;
              const cls = "rounded-full px-2.5 py-2 text-sm font-medium text-white/70 hover:text-white hover:bg-white/[0.08] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30 whitespace-nowrap";
              return isExternal ? (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={cls}>
                  {label}
                </a>
              ) : (
                <Link key={label} href={href} className={cls}>
                  {label}
                </Link>
              );
            })}
          </div>

          {/* CTA button */}
          <Link
            href="/request-access"
            className={cn(
              "hidden md:inline-flex items-center gap-1.5 rounded-full shrink-0",
              "h-10 px-4 ml-2",
              "text-sm font-semibold",
              "transition-all duration-150",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            )}
            style={{
              backgroundColor: "var(--color-brand)",
              color: "var(--color-brand-foreground)",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor =
                "var(--color-brand-muted)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor =
                "var(--color-brand)")
            }
          >
            Request access
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full text-white/80 hover:bg-white/[0.08] md:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
          >
            <span className="h-0.5 w-5 rounded-full bg-current" />
            <span className="h-0.5 w-5 rounded-full bg-current" />
            <span className="h-0.5 w-5 rounded-full bg-current" />
          </button>
        </nav>
      </header>

      {/* Mobile sheet */}
      <div
        className={cn(
          "fixed inset-0 z-50 md:hidden",
          mobileOpen ? "pointer-events-auto" : "pointer-events-none"
        )}
        aria-hidden={!mobileOpen}
      >
        <div
          className={cn(
            "absolute inset-0 bg-neutral-950/70 backdrop-blur-sm transition-opacity duration-200",
            mobileOpen ? "opacity-100" : "opacity-0"
          )}
          onClick={() => setMobileOpen(false)}
          aria-hidden
        />
        <div
          className={cn(
            "absolute right-0 top-0 bottom-0 w-full max-w-sm",
            "rounded-l-3xl bg-neutral-900/95 backdrop-blur-xl shadow-2xl border-l border-white/[0.08]",
            "flex flex-col transition-transform duration-200 ease-out",
            mobileOpen ? "translate-x-0" : "translate-x-full"
          )}
        >
          <div className="flex h-14 items-center justify-between px-4">
            <span className="text-sm font-medium text-white/90">Menu</span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="flex h-10 w-10 items-center justify-center rounded-full text-white/90 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/30"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <nav className="flex flex-1 flex-col gap-1 p-4" aria-label="Main">
            {NAV_LINKS.map(({ label, href, ...rest }) => {
              const isExternal = "external" in rest && rest.external;
              const cls = "rounded-full px-3 py-3 text-base font-medium text-white/90 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/30 transition-colors";
              return isExternal ? (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" onClick={() => setMobileOpen(false)} className={cls}>
                  {label}
                </a>
              ) : (
                <Link key={label} href={href} onClick={() => setMobileOpen(false)} className={cls}>
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className="flex flex-col gap-2 p-4">
            <Link
              href="/request-access"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-base font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2"
              style={{
                backgroundColor: "var(--color-brand)",
                color: "var(--color-brand-foreground)",
              }}
            >
              Request access
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
