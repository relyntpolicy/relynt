import Link from "next/link";
import Image from "next/image";
import type { BlogPost } from "@/lib/blog-data";
import { PostBadge, formatDate } from "./PostCard";

export function FeaturedPostCard({ post }: { post: BlogPost }) {
  return (
    <article data-reveal="block">
      <Link
        href={`/blog/${post.slug}`}
        className="group grid transition-colors hover:bg-sheet lg:grid-cols-[minmax(0,0.47fr)_minmax(0,0.53fr)]"
      >
        <div className="relative aspect-[16/10] overflow-hidden border-b border-rule lg:aspect-auto lg:min-h-[23rem] lg:border-b-0 lg:border-r">
          <Image
            src={post.image ?? "/images/nature3.jpeg"}
            alt=""
            fill
            priority
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 530px"
          />
        </div>

        <div className="flex flex-col justify-center px-4 py-8 lg:px-8 lg:py-12">
          <div className="flex flex-wrap items-center gap-2">
            {post.badge && <PostBadge badge={post.badge} />}
            <span className="s-chip">{post.category}</span>
          </div>
          <h2 className="mt-6 text-[1.75rem] font-medium leading-[1.1] tracking-[-0.03em] lg:text-4xl">
            {post.title}
          </h2>
          <p className="mt-5 line-clamp-3 max-w-xl leading-relaxed text-mute">{post.excerpt}</p>
          <div className="s-mono mt-6 flex items-center gap-3 text-faint">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span aria-hidden className="h-px w-3 bg-faint" />
            <span>{post.readTimeMinutes} min read</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
