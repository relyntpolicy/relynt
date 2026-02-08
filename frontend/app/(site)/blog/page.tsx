import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { CategoryChips } from "@/components/blog/CategoryChips";
import { PostCard } from "@/components/blog/PostCard";
import { NewsletterCTA } from "@/components/blog/NewsletterCTA";
import {
  BLOG_CATEGORIES,
  getPostsByCategory,
  categorySlugToCategory,
  type BlogCategory,
} from "@/lib/blog-data";

const SECTION_LABEL = "Blog";
const SECTION_HEADLINE = "Insights on policy, security, and building with agents.";
const SECTION_SUBHEAD =
  "Product updates, engineering notes, and policy patterns from the Relynt team.";

function BlogIndexContent({ category }: { category: BlogCategory }) {
  const posts = getPostsByCategory(category);

  return (
    <>
      {/* Header — matches landing hero typography */}
      <header className="text-center w-full">
        <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-neutral-500">
          {SECTION_LABEL}
        </p>
        <h1
          id="blog-heading"
          className="mt-6 font-sans font-semibold leading-[1.08] tracking-tight text-white text-2xl sm:text-3xl lg:text-4xl xl:text-5xl"
        >
          {SECTION_HEADLINE}
        </h1>
        <p className="mt-4 text-neutral-400 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
          {SECTION_SUBHEAD}
        </p>
      </header>

      {/* Category chips — dark variant */}
      <div className="mt-10 flex justify-center">
        <CategoryChips
          categories={BLOG_CATEGORIES}
          activeCategory={category}
          useLinks
          variant="dark"
        />
      </div>

      {posts.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-white/[0.06] bg-white/[0.03] backdrop-blur-sm px-8 py-16 text-center">
          <p className="text-neutral-400">No posts in this category yet.</p>
          <Link
            href="/blog"
            className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-white hover:text-amber-400 transition-colors"
          >
            View all posts
          </Link>
        </div>
      ) : (
        <div className="mt-12">
          <h2 className="sr-only">Posts</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {posts.map((post) => (
              <li key={post.slug}>
                <PostCard post={post} variant="dark" />
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-16 sm:mt-20">
        <NewsletterCTA variant="dark" />
      </div>
    </>
  );
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const category = categorySlugToCategory(params.category ?? null);

  return (
    <main className="min-h-screen">
      <section
        className="relative overflow-hidden bg-neutral-950 pt-section-mobile lg:pt-section pb-section-mobile lg:pb-section border-t border-white/[0.04]"
        aria-labelledby="blog-heading"
      >
        {/* Subtle radial glow — premium feel */}
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute right-[-10%] top-[10%] h-[60%] w-[50%] rounded-full bg-amber-400/[0.03] blur-[100px]" />
        </div>
        <Container size="wide" className="relative z-10">
          <BlogIndexContent category={category} />
        </Container>
      </section>
    </main>
  );
}
