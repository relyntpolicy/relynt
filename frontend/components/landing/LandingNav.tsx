"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { navLinks } from "@/components/site/nav-links";

export function LandingNav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="s-nav fixed inset-x-0 top-0 z-50 border-b border-rule">
      <nav data-reveal="block" className="mx-auto flex h-[4.5rem] w-[min(1120px,calc(100%-2*var(--gut)))] items-center justify-between gap-4 px-1 lg:px-4">
        <Link href="/" className="flex shrink-0 items-center">
          <Image
            src="/images/logo-full-black.svg"
            alt="Relynt"
            width={400}
            height={112}
            className="block h-10 w-auto object-contain"
            priority
          />
        </Link>

        <div className="s-mono hidden h-10 items-center border border-rule px-1 text-mute lg:flex">
          {navLinks.map((link) =>
            link.external ? (
              <a
                key={link.name}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 transition-colors hover:text-ink"
              >
                {link.name}
              </a>
            ) : (
              <Link key={link.name} href={link.href} className="px-3 py-2 transition-colors hover:text-ink">
                {link.name}
              </Link>
            ),
          )}
        </div>

        <div className="s-mono flex items-center gap-2">
          <Link href="/login" className="hidden px-3 py-2 text-mute transition-colors hover:text-ink lg:block">
            Sign in
          </Link>
          <Link href="/request-access" className="s-box hidden min-[380px]:inline-flex">
            Request access
          </Link>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            aria-expanded={open}
            className="flex h-10 w-10 flex-col items-center justify-center gap-[5px] border border-ink lg:hidden"
          >
            <span className={`h-px w-4 bg-ink transition-transform ${open ? "translate-y-[3px] rotate-45" : ""}`} />
            <span className={`h-px w-4 bg-ink transition-transform ${open ? "-translate-y-[3px] -rotate-45" : ""}`} />
          </button>
        </div>
      </nav>

      <div className={`border-t border-rule lg:hidden ${open ? "" : "hidden"}`}>
          <div className="mx-auto w-[min(1120px,calc(100%-2*var(--gut)))] border-x border-rule">
            {navLinks.map((link, i) => {
              const cls = "flex items-center gap-5 border-b border-rule px-4 py-4 text-lg font-medium";
              const num = <span aria-hidden className="s-mono text-faint">{String(i + 1).padStart(2, "0")}</span>;
              return link.external ? (
                <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer" onClick={close} className={cls}>
                  {num}
                  {link.name}
                </a>
              ) : (
                <Link key={link.name} href={link.href} onClick={close} className={cls}>
                  {num}
                  {link.name}
                </Link>
              );
            })}
            <div className="s-mono flex items-center gap-2 p-4">
              <Link href="/login" onClick={close} className="s-box flex-1 justify-center !border-rule">
                Sign in
              </Link>
              <Link href="/request-access" onClick={close} className="s-box flex-1 justify-center">
                Request access
              </Link>
            </div>
          </div>
      </div>
    </header>
  );
}
