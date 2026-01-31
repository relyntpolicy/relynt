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
      {/* Header — full width to match blog post page */}
      <header className="text-center w-full">
        <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
          {SECTION_LABEL}
        </p>
        <h1 id="blog-heading" className="mt-3 font-display font-bold text-neutral-900 text-2xl sm:text-3xl lg:text-4xl leading-tight">
          {SECTION_HEADLINE}
        </h1>
        <p className="mt-4 text-neutral-600 text-base sm:text-lg leading-relaxed w-full">
          {SECTION_SUBHEAD}
        </p>
      </header>

      {/* Category chips — link to /blog?category=... */}
      <div className="mt-10 flex justify-center">
        <CategoryChips
          categories={BLOG_CATEGORIES}
          activeCategory={category}
          useLinks
        />
      </div>

      {posts.length === 0 ? (
        <div className="mt-12 rounded-2xl bg-white/80 backdrop-blur-sm border border-neutral-200/80 px-8 py-16 text-center">
          <p className="text-neutral-600">No posts in this category yet.</p>
          <Link
            href="/blog"
            className="mt-4 inline-block text-sm font-medium text-accent hover:underline"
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
                <PostCard post={post} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Newsletter CTA */}
      <div className="mt-16 sm:mt-20">
        <NewsletterCTA />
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
        className="relative overflow-hidden bg-[#F8F6F1] pt-section-mobile lg:pt-section pb-section-mobile lg:pb-section"
        aria-labelledby="blog-heading"
      >
        <Container size="wide" className="relative z-10">
          <BlogIndexContent category={category} />
        </Container>
      </section>
    </main>
  );
}
