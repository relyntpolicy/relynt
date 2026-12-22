import Link from "next/link";
import { Row } from "@/components/landing/Frame";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { CategoryChips } from "@/components/blog/CategoryChips";
import { FeaturedPostCard } from "@/components/blog/FeaturedPostCard";
import { PostCard } from "@/components/blog/PostCard";
import { NewsletterCTA } from "@/components/blog/NewsletterCTA";
import {
  BLOG_CATEGORIES,
  getPostsByCategory,
  categorySlugToCategory,
} from "@/lib/blog-data";

const SECTION_LABEL = "Blog";
const SECTION_HEADLINE = "Insights on policy, security, and building with agents.";
const SECTION_SUBHEAD =
  "Product updates, engineering notes, and policy patterns from the Relynt team.";

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const category = categorySlugToCategory(params.category ?? null);
  const posts = getPostsByCategory(category);
  const featured = posts[0]?.badge ? posts[0] : undefined;
  const rest = featured ? posts.slice(1) : posts;

  return (
    <main className="s-page min-h-screen pt-[4.5rem]">
      <Row n="01" labelledBy="blog-heading" className="s-pad pb-12 pt-16 lg:pb-14 lg:pt-28">
        <p className="s-chip">{SECTION_LABEL}</p>
        <h1 id="blog-heading" className="s-h2 mt-6 max-w-3xl">
          {SECTION_HEADLINE}
        </h1>
        <p className="s-lede mt-6 max-w-2xl">{SECTION_SUBHEAD}</p>
        <div className="mt-10">
          <CategoryChips categories={BLOG_CATEGORIES} activeCategory={category} />
        </div>
      </Row>

      {posts.length === 0 ? (
        <Row n="02" className="s-pad py-20">
          <p className="text-mute">No posts in this category yet.</p>
          <Link href="/blog" className="s-link mt-6">
            View all posts
          </Link>
        </Row>
      ) : (
        <>
          {featured && (
            <Row n="02">
              <FeaturedPostCard post={featured} />
            </Row>
          )}
          <Row n={featured ? "03" : "02"}>
            <h2 className="sr-only">Posts</h2>
            <ul data-reveal="block" className="grid sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((post) => (
                <li
                  key={post.slug}
                  className="border-b border-rule sm:max-lg:odd:border-r lg:[&:not(:nth-child(3n))]:border-r"
                >
                  <PostCard post={post} />
                </li>
              ))}
            </ul>
            <div aria-hidden className="h-16 lg:h-24" />
          </Row>
        </>
      )}

      <Row n={featured ? "04" : "03"} dark className="s-pad py-20 lg:py-28">
        <NewsletterCTA />
      </Row>

      <LandingFooter n={featured ? "05" : "04"} />
    </main>
  );
}
