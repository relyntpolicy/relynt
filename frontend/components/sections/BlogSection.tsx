import Link from "next/link";
import Image from "next/image";
import { Row } from "@/components/landing/Frame";
import { getPostsByCategory, type BlogPost } from "@/lib/blog-data";

const HOMEPAGE_POST_LIMIT = 3;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}

export function BlogSection() {
  const posts = getPostsByCategory("All").slice(0, HOMEPAGE_POST_LIMIT);

  return (
    <Row n="09" labelledBy="blog-heading" className="s-pad py-20 lg:py-32">
      <p className="s-chip">Blog</p>
      <h2 id="blog-heading" className="s-h2 mt-6 max-w-4xl">
        Insights on policy, security, and building with agents.
      </h2>
      <p className="s-lede mt-6 max-w-2xl">
        Product updates, engineering notes, and policy patterns from the
        Relynt team.
      </p>

      <ul data-reveal="block" className="mt-10 grid gap-4 md:grid-cols-3 lg:mt-12">
        {posts.map((post: BlogPost) => (
          <li key={post.slug}>
            <article className="h-full">
              <Link
                href={`/blog/${post.slug}`}
                className="s-dots group flex h-full flex-col border border-rule bg-sheet transition-colors hover:border-ink"
              >
                <div className="relative aspect-[16/10] overflow-hidden border-b border-rule bg-paper">
                  <Image
                    src={post.image ?? "/images/nature4.avif"}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, 360px"
                    className="object-cover"
                  />
                  {post.badge && (
                    <span aria-hidden className="s-mono absolute left-3 top-3 bg-sheet px-2 py-1.5 text-ink">
                      {post.badge}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <span className="s-mono text-signal-deep">{post.category}</span>
                  <h3 className="mt-5 text-xl leading-[1.4] tracking-[-0.01em]">{post.title}</h3>
                  <p className="mt-3 line-clamp-2 text-[0.9375rem] leading-relaxed text-mute">{post.excerpt}</p>
                  <div className="mt-auto pt-8">
                    <div className="s-mono flex items-center justify-between border-t border-rule pt-5 text-faint">
                      <time dateTime={post.date}>{formatDate(post.date)}</time>
                      <span>{post.readTimeMinutes} min read</span>
                    </div>
                  </div>
                </div>
              </Link>
            </article>
          </li>
        ))}
      </ul>
    </Row>
  );
}
