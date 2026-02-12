"use client";

import Image from "next/image";

/**
 * Full-viewport hero background (starry forest image + overlays).
 * Used in site layout on homepage so the image extends behind the navbar.
 */
export function HeroBackground() {
  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden"
      aria-hidden
    >
      <Image
        src="/images/hero-image.png"
        alt=""
        fill
        priority
        className="object-cover object-center"
        sizes="100vw"
        quality={90}
      />
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-black/15" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/40 to-transparent" />
      </div>
    </div>
  );
}
