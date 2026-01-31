"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";

const NAV_LINKS = [
  { label: "Product", href: "/#product" },
  { label: "Security", href: "/#security" },
  { label: "Docs", href: "/docs" },
  { label: "Blog", href: "/blog" },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const pathname = usePathname();
  const isBlog = pathname?.startsWith("/blog");
  const shellClasses = cn(
    "rounded-full py-2.5 px-5 sm:px-6",
    isBlog
      ? "bg-[#F8F6F1]/95 backdrop-blur-xl shadow-lg shadow-black/5 border border-neutral-200/80"
      : "bg-neutral-700/85 backdrop-blur-xl shadow-lg shadow-black/20 border border-neutral-600/60"
  );
  const ringOffsetClass = isBlog
    ? "focus-visible:ring-offset-[#F8F6F1]"
    : "focus-visible:ring-offset-neutral-700";
  const badgeClass = isBlog
    ? "text-neutral-700 border-neutral-300 bg-neutral-200/80"
    : "text-neutral-900 border-neutral-500/60 bg-neutral-400/50";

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
      <header className="sticky top-0 z-50 px-4 pt-4 sm:px-6 sm:pt-5">
        {/* Pill-shaped bar — grayish frosted background, visible but not too dark */}
        <Container
          size="wide"
          as="div"
          className={shellClasses}
        >
          <div className="flex h-12 sm:h-14 items-center justify-between gap-6">
            {/* Left: icon + wordmark + badge */}
            <Link
              href="/"
              className={cn(
                "flex items-center gap-2 rounded-full py-2 pr-2 -ml-1",
                "text-lg font-semibold lowercase tracking-tight text-black",
                "hover:bg-black/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-black/30 focus-visible:ring-offset-2",
                ringOffsetClass
              )}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/15 text-black">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </span>
              Relynt
              <Badge variant="muted" className={cn("text-[10px] uppercase tracking-wider", badgeClass)}>
                Policy
              </Badge>
            </Link>

            {/* Center: desktop nav — black text */}
            <nav
              aria-label="Main"
              className="hidden md:flex md:items-center md:gap-0.5"
            >
              {NAV_LINKS.map(({ label, href }) => (
                <Link
                  key={label}
                  href={href}
                  className={cn(
                    "rounded-full px-3 py-2 text-sm font-medium text-black",
                    "hover:bg-black/10 hover:text-black",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-black/30 focus-visible:ring-offset-2",
                    ringOffsetClass,
                    "transition-colors"
                  )}
                >
                  {label}
                </Link>
              ))}
            </nav>

            {/* Right: secondary CTA + primary */}
            <div className="hidden md:flex md:items-center md:gap-2">
              <Button variant="ghost" size="md" className="text-black hover:text-black hover:bg-black/10" asChild>
                <Link href="/#talk">Talk to us</Link>
              </Button>
              <Link
                href="/request-access"
                className={cn(
                  "inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-neutral-950",
                  "hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2",
                  ringOffsetClass,
                  "transition-colors"
                )}
              >
                Request access
                <svg className="h-4 w-4 text-neutral-950" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
            </div>

            {/* Mobile: hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className={cn(
                "flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full md:hidden",
                "text-black hover:bg-black/10",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-black/30 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
              )}
            >
              <span className="h-0.5 w-5 rounded-full bg-current" />
              <span className="h-0.5 w-5 rounded-full bg-current" />
              <span className="h-0.5 w-5 rounded-full bg-current" />
            </button>
          </div>
        </Container>
      </header>

      {/* Mobile sheet — frosted glass */}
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
            isBlog
              ? "rounded-l-3xl bg-[#F8F6F1]/95 backdrop-blur-xl shadow-2xl"
              : "rounded-l-3xl bg-neutral-700/90 backdrop-blur-xl shadow-2xl",
            "flex flex-col transition-transform duration-200 ease-out",
            mobileOpen ? "translate-x-0" : "translate-x-full"
          )}
        >
          <div className="flex h-14 items-center justify-between px-4">
            <span className="text-sm font-medium text-black">Menu</span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full",
                "text-black hover:bg-black/10",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-black/30 focus-visible:ring-inset"
              )}
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <nav className="flex flex-1 flex-col gap-1 p-4" aria-label="Main">
            {NAV_LINKS.map(({ label, href }) => (
              <Link
                key={label}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-full px-3 py-3 text-base font-medium text-black",
                  "hover:bg-black/10",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-black/30 focus-visible:ring-inset",
                  "transition-colors"
                )}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="flex flex-col gap-2 p-4">
            <Button variant="ghost" size="lg" className="w-full text-black hover:bg-black/10" asChild>
              <Link href="/#talk" onClick={() => setMobileOpen(false)}>
                Talk to us
              </Link>
            </Button>
            <Link
              href="/request-access"
              onClick={() => setMobileOpen(false)}
              className={cn(
                "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white text-base font-medium text-neutral-950",
                "hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2"
              )}
            >
              Request access
              <svg className="h-4 w-4 text-neutral-950" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
