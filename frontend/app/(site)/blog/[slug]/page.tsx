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
        className="relative overflow-hidden bg-[#F8F6F1] pt-section-mobile lg:pt-section pb-section-mobile lg:pb-section"
        aria-labelledby="post-title"
      >
        <Container size="wide" className="relative z-10">
          {/* Back link */}
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors mb-8"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to blog
          </Link>

          {/* Hero image */}
          <div className="relative w-full aspect-[21/9] rounded-2xl overflow-hidden border border-neutral-200/80 bg-neutral-200/80 mb-8">
            <Image
              src={imageSrc}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 1280px) 100vw, 1280px"
              priority
            />
            {post.badge && (
              <span className="absolute top-4 left-4 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
                {post.badge}
              </span>
            )}
          </div>

          {/* Meta */}
          <header>
            <span className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
              {post.category}
            </span>
            <h1
              id="post-title"
              className="mt-3 font-display font-bold text-neutral-900 text-2xl sm:text-3xl lg:text-4xl leading-tight"
            >
              {post.title}
            </h1>
            <div className="mt-4 flex items-center gap-4 text-sm text-neutral-500">
              <time dateTime={post.date}>{formattedDate}</time>
              <span>{post.readTimeMinutes} min read</span>
            </div>
          </header>

          {/* Excerpt */}
          <p className="mt-6 text-lg text-neutral-600 leading-relaxed">
            {post.excerpt}
          </p>

          {/* Body — full width: override prose default max-width */}
          {post.body ? (
            <div
              className="mt-8 w-full !max-w-full max-w-none prose prose-neutral prose-headings:font-semibold prose-headings:text-neutral-900 prose-p:text-neutral-700 prose-p:leading-relaxed prose-ul:my-4 prose-li:my-0.5 prose-hr:border-neutral-200"
              dangerouslySetInnerHTML={{ __html: post.body }}
            />
          ) : (
            <p className="mt-8 text-neutral-600 leading-relaxed">
              {post.excerpt}
            </p>
          )}

          {/* Footer CTA */}
          <div className="mt-12 pt-8 border-t border-neutral-200/80">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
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
