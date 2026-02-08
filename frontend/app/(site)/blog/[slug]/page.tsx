import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { getPostBySlug } from "@/lib/blog-data";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "Post not found" };
  return {
    title: `${post.title} | Relynt Blog`,
    description: post.excerpt,
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const imageSrc = post.image ?? "/images/nature4.avif";
  const formattedDate = new Date(post.date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <main className="min-h-screen">
      <article
        className="relative overflow-hidden bg-neutral-950 pt-section-mobile lg:pt-section pb-section-mobile lg:pb-section border-t border-white/[0.04]"
        aria-labelledby="post-title"
      >
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute right-[-10%] top-[5%] h-[40%] w-[40%] rounded-full bg-amber-400/[0.02] blur-[80px]" />
        </div>
        <Container size="wide" className="relative z-10">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-400 hover:text-white transition-colors mb-8"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to blog
          </Link>

          <div className="relative w-full aspect-[21/9] rounded-2xl overflow-hidden border border-white/[0.06] bg-white/[0.03] mb-8 shadow-lg shadow-black/20">
            <Image
              src={imageSrc}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 1280px) 100vw, 1280px"
              priority
            />
            <div className="absolute inset-0 bg-neutral-950/20" aria-hidden />
            {post.badge && (
              <span className="absolute top-4 left-4 rounded-full border border-amber-500/20 bg-amber-500/20 px-3 py-1 text-xs font-medium text-amber-300">
                {post.badge}
              </span>
            )}
          </div>

          <header>
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-500">
              {post.category}
            </span>
            <h1
              id="post-title"
              className="mt-4 font-sans font-semibold leading-tight tracking-tight text-white text-2xl sm:text-3xl lg:text-4xl"
            >
              {post.title}
            </h1>
            <div className="mt-4 flex items-center gap-4 text-sm text-neutral-500">
              <time dateTime={post.date}>{formattedDate}</time>
              <span>{post.readTimeMinutes} min read</span>
            </div>
          </header>

          <p className="mt-6 text-lg text-neutral-400 leading-relaxed">
            {post.excerpt}
          </p>

          {post.body ? (
            <div
              className="mt-8 w-full !max-w-full max-w-none prose prose-invert prose-neutral prose-headings:font-semibold prose-headings:text-white prose-headings:tracking-tight prose-p:text-neutral-300 prose-p:leading-relaxed prose-a:text-amber-400 prose-a:no-underline hover:prose-a:underline prose-strong:text-neutral-200 prose-ul:my-4 prose-li:my-0.5 prose-li:text-neutral-300 prose-hr:border-white/[0.08] prose-blockquote:border-amber-400/40 prose-blockquote:bg-white/[0.03] prose-blockquote:text-neutral-300 prose-blockquote:py-1 prose-pre:bg-white/[0.04] prose-pre:border prose-pre:border-white/[0.06]"
              dangerouslySetInnerHTML={{ __html: post.body }}
            />
          ) : (
            <p className="mt-8 text-neutral-400 leading-relaxed">
              {post.excerpt}
            </p>
          )}

          <div className="mt-12 pt-8 border-t border-white/[0.06]">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-sm font-medium text-neutral-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              All posts
            </Link>
          </div>
        </Container>
      </article>
    </main>
  );
}
