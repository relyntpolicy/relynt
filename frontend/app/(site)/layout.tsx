"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "@/components/site/Navbar";
import { HeroBackground } from "@/components/sections/HeroBackground";

/**
 * Site layout: marketing pages with global background.
 * On homepage, hero image extends behind navbar; otherwise subtle gradient.
 */
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <div className="relative min-h-screen">
      {isHome ? (
        <HeroBackground />
      ) : (
        <>
          <div
            className="fixed inset-0 -z-10 bg-neutral-950"
            aria-hidden
          />
          <div
            className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,oklch(0.70_0.11_55_/_0.06),transparent)]"
            aria-hidden
          />
        </>
      )}
      <Navbar />
      {children}
    </div>
  );
}
