"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/cn";
import type { BlogPost } from "@/lib/blog-data";

interface FeaturedPostCardProps {
  post: BlogPost;
  className?: string;
}

export function FeaturedPostCard({ post, className }: FeaturedPostCardProps) {
  const href = `/blog/${post.slug}`;
  const imageSrc = post.image ?? "/images/nature3.jpeg";

  return (
    <article
      className={cn(
        "group rounded-2xl overflow-hidden",
        "bg-white/80 backdrop-blur-sm border border-neutral-200/80",
        "shadow-lg shadow-black/5 hover:shadow-xl hover:border-neutral-300/80",
        "transition-all duration-300",
        className
      )}
    >
      <Link href={href} className="flex flex-col sm:flex-row">
        {/* Image panel */}
        <div className="relative w-full sm:w-2/5 lg:w-2/5 aspect-[16/10] sm:aspect-auto sm:min-h-[280px] flex-shrink-0">
          {imageSrc ? (
            <Image
              src={imageSrc}
              alt=""
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              sizes="(max-width: 640px) 100vw, 40vw"
            />
          ) : (
            <div className="absolute inset-0 bg-neutral-200/80" />
          )}
          {post.badge && (
            <span
              className="absolute top-4 left-4 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground"
              aria-hidden
            >
              {post.badge}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col justify-center p-6 sm:p-8 lg:p-10">
          {post.badge && (
            <span className="mb-2 text-xs font-medium uppercase tracking-wider text-accent sm:hidden">
              {post.badge}
            </span>
          )}
          <h2 className="font-display font-bold text-neutral-900 text-xl sm:text-2xl lg:text-3xl leading-tight group-hover:text-accent transition-colors">
            {post.title}
          </h2>
          <p className="mt-3 text-neutral-600 text-sm sm:text-base leading-relaxed line-clamp-2">
            {post.excerpt}
          </p>
          <div className="mt-4 flex items-center gap-4 text-xs text-neutral-500">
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
