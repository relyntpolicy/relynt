import Link from "next/link";
import Image from "next/image";
import type { BlogPost } from "@/lib/blog-data";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}

export function PostBadge({ badge }: { badge: string }) {
  return (
    <span aria-hidden className="s-mono inline-flex items-center gap-2 bg-ink px-2 py-1.5 text-sheet">
      <span className="h-[5px] w-[5px] bg-signal" />
      {badge}
    </span>
  );
}

export function PostCard({ post }: { post: BlogPost }) {
  return (
    <article className="h-full">
      <Link href={`/blog/${post.slug}`} className="group flex h-full flex-col p-4 transition-colors hover:bg-sheet">
        <div className="relative aspect-[16/10] overflow-hidden border border-rule bg-sheet">
          <Image
            src={post.image ?? "/images/nature4.avif"}
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px"
          />
          {post.badge && (
            <span className="absolute left-3 top-3">
              <PostBadge badge={post.badge} />
            </span>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="s-chip">{post.category}</span>
          <span className="s-mono text-faint">{post.readTimeMinutes} min read</span>
        </div>
        <h3 className="mt-5 text-xl font-medium leading-[1.25] tracking-[-0.02em]">{post.title}</h3>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-mute">{post.excerpt}</p>
        <time dateTime={post.date} className="s-mono mt-auto pt-12 text-faint">
          {formatDate(post.date)}
        </time>
      </Link>
    </article>
  );
}
