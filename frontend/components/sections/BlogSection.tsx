"use client";

import { Container } from "@/components/ui/Container";
import { PostCard } from "@/components/blog/PostCard";
import { NewsletterCTA } from "@/components/blog/NewsletterCTA";
import { getPostsByCategory } from "@/lib/blog-data";

const SECTION_LABEL = "Blog";
const SECTION_HEADLINE = "Insights on policy, security, and building with agents.";
const SECTION_SUBHEAD =
  "Product updates, engineering notes, and policy patterns from the Relynt team.";

const HOMEPAGE_POST_LIMIT = 3;

export function BlogSection() {
  const posts = getPostsByCategory("All").slice(0, HOMEPAGE_POST_LIMIT);

  return (
    <section
      className="relative overflow-hidden bg-neutral-950 pt-section-mobile lg:pt-section pb-section-mobile lg:pb-section border-t border-white/[0.04]"
      aria-labelledby="blog-heading"
    >
      <Container size="wide" className="relative z-10">
        {/* Header */}
        <header className="text-center w-full">
          <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
            {SECTION_LABEL}
          </p>
          <h2
            id="blog-heading"
            className="mt-3 font-display font-bold text-white text-2xl sm:text-3xl lg:text-4xl leading-tight"
          >
            {SECTION_HEADLINE}
          </h2>
          <p className="mt-4 text-neutral-400 text-base sm:text-lg leading-relaxed w-full">
            {SECTION_SUBHEAD}
          </p>
        </header>

        {/* Posts grid */}
        <div className="mt-12">
          <h3 className="sr-only">Posts</h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {posts.map((post) => (
              <li key={post.slug}>
                <PostCard post={post} variant="dark" />
              </li>
            ))}
          </ul>
        </div>

        {/* Newsletter CTA */}
        <div className="mt-16 sm:mt-20">
          <NewsletterCTA variant="dark" />
        </div>
      </Container>
    </section>
  );
}
