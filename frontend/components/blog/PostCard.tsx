"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/cn";
import type { BlogPost } from "@/lib/blog-data";

interface PostCardProps {
  post: BlogPost;
  variant?: "light" | "dark";
  className?: string;
}

export function PostCard({ post, variant = "light", className }: PostCardProps) {
  const href = `/blog/${post.slug}`;
  const imageSrc = post.image ?? "/images/nature4.avif";
  const isDark = variant === "dark";

  return (
    <article
      className={cn(
        "group flex flex-col rounded-xl overflow-hidden",
        "transition-all duration-300",
        isDark
          ? "bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.05] hover:border-white/[0.1]"
          : "bg-white/80 backdrop-blur-sm border border-neutral-200/80 shadow-sm hover:shadow-md hover:border-neutral-300/80",
        className
      )}
    >
      <Link href={href} className="flex flex-col h-full">
        {/* Image */}
        <div className="relative w-full aspect-[16/10] flex-shrink-0">
          {imageSrc ? (
            <>
              <Image
                src={imageSrc}
                alt=""
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
              {isDark && (
                <div className="absolute inset-0 bg-neutral-950/30" aria-hidden />
              )}
            </>
          ) : (
            <div className={cn("absolute inset-0", isDark ? "bg-white/[0.04]" : "bg-neutral-200/80")} />
          )}
          {post.badge && (
            <span
              className={cn(
                "absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[10px] font-medium",
                isDark
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/20"
                  : "bg-accent/90 text-accent-foreground"
              )}
              aria-hidden
            >
              {post.badge}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col p-5">
          <span className={cn("text-xs font-medium uppercase tracking-wider", isDark ? "text-neutral-500" : "text-neutral-500")}>
            {post.category}
          </span>
          <h3 className={cn(
            "mt-2 font-semibold text-base leading-tight line-clamp-2 transition-colors",
            isDark ? "text-white group-hover:text-amber-300" : "text-neutral-900 group-hover:text-accent"
          )}>
            {post.title}
          </h3>
          <p className={cn("mt-2 text-sm leading-relaxed line-clamp-2", isDark ? "text-neutral-400" : "text-neutral-600")}>
            {post.excerpt}
          </p>
          <div className={cn("mt-4 flex items-center gap-3 text-xs", isDark ? "text-neutral-500" : "text-neutral-500")}>
            <time dateTime={post.date}>
              {formatDate(post.date)}
            </time>
            <span>{post.readTimeMinutes} min read</span>
          </div>
        </div>
      </Link>
    </article>
  );
}

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}
