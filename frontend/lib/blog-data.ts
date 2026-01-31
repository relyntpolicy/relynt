/**
 * Placeholder blog data for v0. Replace with CMS/API later.
 */

import { WHY_AGENT_WRITE_ACCESS_BREAKS_IAM_BODY } from "./blog-posts/why-agent-write-access-breaks-iam";
import { AUDIT_READY_AGENT_ACTIONS_SIGNED_RECEIPTS_BODY } from "./blog-posts/audit-ready-agent-actions-signed-receipts";
import { DESIGNING_APPROVALS_THAT_DO_NOT_KILL_AUTOMATION_BODY } from "./blog-posts/designing-approvals-that-do-not-kill-automation";
import { PASSING_ENTERPRISE_SECURITY_REVIEWS_WITH_AGENTS_BODY } from "./blog-posts/passing-enterprise-security-reviews-with-agents";
import { LEAST_PRIVILEGE_FOR_AGENT_TOOLS_BODY } from "./blog-posts/least-privilege-for-agent-tools";

export const BLOG_CATEGORIES = [
  "All",
  "Product",
  "Security",
  "Engineering",
  "Policy Patterns",
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  /** Full article body (optional for v0). */
  body?: string;
  category: Exclude<BlogCategory, "All">;
  date: string;
  readTimeMinutes: number;
  image?: string;
  badge?: string;
}

/** Get a single post by slug, or undefined if not found. */
export function getPostBySlug(slug: string): BlogPost | undefined {
  return PLACEHOLDER_POSTS.find((p) => p.slug === slug);
}

export const PLACEHOLDER_POSTS: BlogPost[] = [
  {
    slug: "policy-as-code-for-ai-agents",
    title: "Why agent write access breaks traditional IAM",
    excerpt:
      "Traditional IAM was designed for humans and services—not semi-autonomous agents that compile intent into writes across many systems. Here's where IAM fails and what an agent-native control plane must add.",
    category: "Policy Patterns",
    date: "2025-01-28",
    readTimeMinutes: 12,
    badge: "Featured",
    image: "/images/blog1.jpeg",
    body: WHY_AGENT_WRITE_ACCESS_BREAKS_IAM_BODY,
  },
  {
    slug: "signed-receipts-audit-trail",
    title: "Audit-ready agent actions: signed receipts explained",
    excerpt:
      "If your AI agents can write into real systems, the hard part is making those writes safe, reviewable, and provable. Signed action receipts turn 'agent writes happened' into audit-ready evidence.",
    category: "Security",
    date: "2025-01-25",
    readTimeMinutes: 8,
    image: "/images/blog2.jpeg",
    body: AUDIT_READY_AGENT_ACTIONS_SIGNED_RECEIPTS_BODY,
  },
  {
    slug: "slack-approvals-human-in-the-loop",
    title: "Designing approvals that do not kill automation",
    excerpt:
      "Approvals are the fastest way to make agent writes safe—and the fastest way to make agents useless. Here's how to gate what matters, present clear decisions, and avoid approval fatigue.",
    category: "Product",
    date: "2025-01-22",
    readTimeMinutes: 12,
    image: "/images/blog3.jpeg",
    body: DESIGNING_APPROVALS_THAT_DO_NOT_KILL_AUTOMATION_BODY,
  },
  {
    slug: "passing-enterprise-security-reviews-with-agents",
    title: "Passing enterprise security reviews with agents",
    excerpt:
      "Enterprise buyers like AI agents—but not ungoverned writes. A practical checklist for passing security review without watering your product down to read-only.",
    category: "Security",
    date: "2025-01-20",
    readTimeMinutes: 12,
    image: "/images/security.jpeg",
    body: PASSING_ENTERPRISE_SECURITY_REVIEWS_WITH_AGENTS_BODY,
  },
  {
    slug: "least-privilege-by-action",
    title: "Least privilege for agent tools: a practical checklist",
    excerpt:
      "When an AI agent can call tools, least privilege is the difference between a safe product and a future incident. What to scope, what to deny, when to require approval, and how to keep automation usable.",
    category: "Policy Patterns",
    date: "2025-01-15",
    readTimeMinutes: 14,
    image: "/images/access.jpeg",
    body: LEAST_PRIVILEGE_FOR_AGENT_TOOLS_BODY,
  },
  {
    slug: "hmac-receipts-v0",
    title: "HMAC-SHA256 receipts in v0",
    excerpt:
      "We use HMAC-SHA256 for receipt signatures in v0. Future versions may add optional asymmetric signing for non-repudiation.",
    category: "Security",
    date: "2025-01-12",
    readTimeMinutes: 4,
    body: "V0 receipts are signed with a server-side HMAC key. That gives integrity and authenticity for your own audit and tooling. We're considering optional asymmetric (e.g. Ed25519) signing in a later version for third-party verification.",
  },
];

export function getFeaturedPost(): BlogPost {
  return PLACEHOLDER_POSTS[0];
}

export function getRecentPosts(limit = 6): BlogPost[] {
  return PLACEHOLDER_POSTS.slice(1, 1 + limit);
}

/** Category URL slug to BlogCategory. e.g. "policy-patterns" -> "Policy Patterns" */
export function categorySlugToCategory(slug: string | null): BlogCategory {
  if (!slug) return "All";
  const normalized = slug.toLowerCase().trim();
  const found = BLOG_CATEGORIES.find(
    (c) => c !== "All" && c.toLowerCase().replace(/\s+/g, "-") === normalized
  );
  return found ?? "All";
}

/** All posts filtered by category (order preserved). */
export function getPostsByCategory(category: BlogCategory): BlogPost[] {
  if (category === "All") return [...PLACEHOLDER_POSTS];
  return PLACEHOLDER_POSTS.filter((p) => p.category === category);
}
