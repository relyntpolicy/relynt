"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

const NAV_LINKS = [
  { label: "Product", href: "/#product" },
  { label: "Security", href: "/#security" },
  { label: "Docs", href: "/docs" },
  { label: "Blog", href: "/blog" },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const shellClasses = cn(
    "rounded-full py-2.5 px-5 sm:px-6",
    "bg-neutral-900/80 backdrop-blur-xl shadow-lg shadow-black/30 border border-white/[0.06]"
  );
  const ringOffsetClass = "focus-visible:ring-offset-neutral-900";
  const textClass = "text-white/90";
  const hoverBgClass = "hover:bg-white/10";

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
            {/* Left: logo — blend so black bg disappears */}
            <Link
              href="/"
              className={cn(
                "flex items-center rounded-full py-2 pr-2 -ml-1",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:ring-offset-2",
                ringOffsetClass
              )}
            >
              <Image
                src="/images/logo-full-white.svg"
                alt="Relynt"
                width={1000}
                height={280}
                className="block h-48 sm:h-56 w-auto object-contain"
                priority
              />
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
                    "rounded-full px-3 py-2 text-sm font-medium",
                    textClass,
                    hoverBgClass,
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:ring-offset-2",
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
              <Button
                variant="ghost"
                size="md"
                className={cn(textClass, hoverBgClass, "hover:text-white")}
                asChild
              >
                <Link href="/#talk">Talk to us</Link>
              </Button>
              <Link
                href="/request-access"
                className={cn(
                  "inline-flex h-10 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium",
                  "bg-white text-neutral-950 hover:bg-neutral-200",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2",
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
                textClass,
                hoverBgClass,
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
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
            "rounded-l-3xl bg-neutral-900/95 backdrop-blur-xl shadow-2xl border-l border-white/[0.06]",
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
            {NAV_LINKS.map(({ label, href }) => (
              <Link
                key={label}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="rounded-full px-3 py-3 text-base font-medium text-white/90 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/30 transition-colors"
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="flex flex-col gap-2 p-4">
            <Button
              variant="ghost"
              size="lg"
              className="w-full text-white/90 hover:bg-white/10"
              asChild
            >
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
