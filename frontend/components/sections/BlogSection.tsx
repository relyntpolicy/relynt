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
      className="relative py-24 lg:py-32 overflow-hidden"
      aria-labelledby="blog-heading"
    >
      {/* Subtle ambient gradient */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div
          className="fx-ambient-float-slow absolute w-[400px] h-[400px] rounded-full"
          style={{
            top: "20%",
            right: "-8%",
            background: "radial-gradient(circle, oklch(0.55 0.10 55 / 0.03) 0%, transparent 70%)",
            filter: "blur(40px)",
          }}
        />
      </div>
      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <p className="text-xs font-mono uppercase tracking-widest text-accent/60 mb-4">
            Blog
          </p>
          <h2
            id="blog-heading"
            className="text-3xl lg:text-4xl font-semibold tracking-tight mb-6 text-balance"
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
