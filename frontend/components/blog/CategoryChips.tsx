"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import type { BlogCategory } from "@/lib/blog-data";

interface CategoryChipsProps {
  categories: readonly BlogCategory[];
  activeCategory: BlogCategory;
  onCategoryChange?: (category: BlogCategory) => void;
  /** If true, chips are links to /blog?category=... */
  useLinks?: boolean;
  /** Dark theme (for use on neutral-950 background) */
  variant?: "light" | "dark";
  className?: string;
}

export function CategoryChips({
  categories,
  activeCategory,
  onCategoryChange,
  useLinks = false,
  variant = "light",
  className,
}: CategoryChipsProps) {
  const isDark = variant === "dark";

  return (
    <nav
      aria-label="Blog categories"
      className={cn("flex flex-wrap items-center justify-center gap-2", className)}
    >
      {categories.map((category) => {
        const isActive = activeCategory === category;
        const chipClass = cn(
          "inline-flex items-center rounded-full px-4 py-2 text-sm font-medium transition-colors",
          "border focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
          isDark
            ? "border-white/[0.12] focus-visible:ring-white/40 focus-visible:ring-offset-neutral-950"
            : "focus-visible:ring-accent focus-visible:ring-offset-white",
          isDark
            ? isActive
              ? "bg-white text-neutral-950 border-white hover:bg-neutral-200 hover:border-neutral-200"
              : "bg-white/[0.06] backdrop-blur-sm text-neutral-400 border-white/[0.12] hover:bg-white/[0.1] hover:text-neutral-300"
            : isActive
              ? "bg-neutral-900 text-white border-neutral-900 hover:bg-neutral-800 hover:border-neutral-800"
              : "bg-white/80 backdrop-blur-sm text-neutral-700 border-neutral-200/80 hover:bg-white hover:border-neutral-300 hover:text-neutral-900"
        );

        if (useLinks && category !== "All") {
          return (
            <Link
              key={category}
              href={`/blog?category=${encodeURIComponent(category.toLowerCase().replace(/\s+/g, "-"))}`}
              className={chipClass}
            >
              {category}
            </Link>
          );
        }

        if (useLinks && category === "All") {
          return (
            <Link key={category} href="/blog" className={chipClass}>
              {category}
            </Link>
          );
        }

        return (
          <button
            key={category}
            type="button"
            onClick={() => onCategoryChange?.(category)}
            className={chipClass}
            aria-pressed={isActive}
          >
            {category}
          </button>
        );
      })}
    </nav>
  );
}
