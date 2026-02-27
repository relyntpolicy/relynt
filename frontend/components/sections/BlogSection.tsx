"use client";

import { useEffect, useRef, useState } from "react";
import { PostCard } from "@/components/blog/PostCard";
import { getPostsByCategory } from "@/lib/blog-data";

const HOMEPAGE_POST_LIMIT = 3;

export function BlogSection() {
  const posts = getPostsByCategory("All").slice(0, HOMEPAGE_POST_LIMIT);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative py-32 overflow-hidden"
      aria-labelledby="blog-heading"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div
          className={`text-center max-w-3xl mx-auto mb-16 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <p className="text-sm font-mono text-primary mb-4">{"// BLOG"}</p>
          <h2
            id="blog-heading"
            className="text-4xl lg:text-5xl font-heading font-semibold tracking-tight mb-6 text-balance"
          >
            Insights on policy, security, and building with agents.
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Product updates, engineering notes, and policy patterns from the Relynt team.
          </p>
        </div>

        {/* Posts grid with staggered entrance */}
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {posts.map((post, index) => (
            <li
              key={post.slug}
              className={`fx-img-parallax transition-all duration-700 ${
                isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
              }`}
              style={{ transitionDelay: `${index * 120}ms` }}
            >
              <PostCard post={post} variant="dark" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
