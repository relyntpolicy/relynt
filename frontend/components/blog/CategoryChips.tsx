import Link from "next/link";
import type { BlogCategory } from "@/lib/blog-data";

interface CategoryChipsProps {
  categories: readonly BlogCategory[];
  activeCategory: BlogCategory;
}

export function CategoryChips({ categories, activeCategory }: CategoryChipsProps) {
  return (
    <nav
      aria-label="Blog categories"
      className="s-mono s-noscroll -mx-4 flex overflow-x-auto px-4 lg:mx-0 lg:px-0"
    >
      <div data-reveal className="flex border border-rule">
        {categories.map((category, i) => {
          const isActive = activeCategory === category;
          const href =
            category === "All"
              ? "/blog"
              : `/blog?category=${encodeURIComponent(category.toLowerCase().replace(/\s+/g, "-"))}`;
          return (
            <Link
              key={category}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`flex h-10 items-center gap-2 whitespace-nowrap px-4 transition-colors ${
                i > 0 ? "border-l border-rule" : ""
              } ${isActive ? "bg-sheet text-ink" : "text-mute hover:text-ink"}`}
            >
              {isActive && <span aria-hidden className="h-[5px] w-[5px] bg-signal" />}
              {category}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
