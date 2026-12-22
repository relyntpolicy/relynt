import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { Row } from "@/components/landing/Frame";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { PostBadge } from "@/components/blog/PostCard";
import { getPostBySlug } from "@/lib/blog-data";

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

const backLinkCls = "s-mono inline-flex items-center gap-2 text-mute transition-colors hover:text-ink";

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
    <main className="s-page min-h-screen pt-[4.5rem]">
      <article aria-labelledby="post-title">
        <Row n="01" className="s-pad pb-12 pt-10 lg:pb-14 lg:pt-12">
          <Link href="/blog" className={backLinkCls}>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Back to blog
          </Link>

          <header className="mt-10">
            <span className="s-chip">{post.category}</span>
            <h1 id="post-title" className="s-h2 mt-6 max-w-4xl">
              {post.title}
            </h1>
            <p className="s-lede mt-6 max-w-2xl">{post.excerpt}</p>
            <div data-reveal className="s-mono mt-8 flex items-center gap-3 text-faint">
              <time dateTime={post.date}>{formattedDate}</time>
              <span aria-hidden className="h-px w-3 bg-faint" />
              <span>{post.readTimeMinutes} min read</span>
            </div>
          </header>
        </Row>

        <Row n="02" className="p-3 sm:p-5">
          <div data-reveal="block" className="relative aspect-[16/9] overflow-hidden border border-rule bg-sheet lg:aspect-[21/9]">
            <Image
              src={imageSrc}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 1280px) 100vw, 1120px"
              priority
            />
            {post.badge && (
              <span className="absolute left-4 top-4">
                <PostBadge badge={post.badge} />
              </span>
            )}
          </div>
        </Row>

        <Row n="03" className="s-pad py-14 lg:py-20">
          <div className="mx-auto max-w-[44rem]">
            {post.body ? (
              <div className="s-prose" dangerouslySetInnerHTML={{ __html: post.body }} />
            ) : (
              <p className="leading-relaxed text-mute">{post.excerpt}</p>
            )}

            <div className="mt-14 border-t border-rule pt-8">
              <Link href="/blog" className={backLinkCls}>
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
                All posts
              </Link>
            </div>
          </div>
        </Row>
      </article>

      <LandingFooter n="04" />
    </main>
  );
}
