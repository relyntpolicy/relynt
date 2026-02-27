"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { PostCard } from "@/components/blog/PostCard";
import { getPostsByCategory } from "@/lib/blog-data";

const HOMEPAGE_POST_LIMIT = 3;

export function BlogSection() {
  const posts = getPostsByCategory("All").slice(0, HOMEPAGE_POST_LIMIT);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.1 });

  return (
    <section
      ref={sectionRef}
      className="relative py-28 lg:py-36 overflow-hidden"
      aria-labelledby="blog-heading"
    >
      {/* Top border */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, oklch(0.25 0.02 260), transparent)",
        }}
      />

      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <p className="text-sm font-mono text-primary/70 mb-4 tracking-wide">
            {"// BLOG"}
          </p>
          <h2
            id="blog-heading"
            className="text-4xl lg:text-5xl font-heading font-semibold tracking-tight mb-6 text-balance"
          >
            Insights on policy, security, and building with agents.
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Product updates, engineering notes, and policy patterns from the
            Relynt team.
          </p>
        </motion.div>

        {/* Posts grid */}
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {posts.map((post, index) => (
            <motion.li
              key={post.slug}
              initial={{ opacity: 0, y: 25 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{
                duration: 0.6,
                delay: 0.15 + index * 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <PostCard post={post} variant="dark" />
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
