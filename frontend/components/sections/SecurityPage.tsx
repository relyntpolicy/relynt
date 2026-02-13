"use client";

import Link from "next/link";
import {
  Shield,
  Lock,
  Eye,
  Server,
  Key,
  FileCheck,
  Users,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Fingerprint,
  Database,
  Globe,
  ShieldCheck,
  BookOpen,
  Mail,
} from "lucide-react";
import { Footer } from "@/components/site/Footer";

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const TRUST_PRINCIPLES = [
  {
    icon: Lock,
    title: "Zero-trust by default",
    description:
      "Every agent request is authenticated, authorized, and audited. No implicit trust is ever granted — every write action requires an explicit policy match.",
  },
  {
    icon: Eye,
    title: "Full observability",
    description:
      "Every action produces a cryptographically signed receipt. Nothing happens in your infrastructure without a verifiable audit trail.",
  },
  {
    icon: Shield,
    title: "Defense in depth",
    description:
      "Multiple independent layers of security — from network isolation and encrypted storage to application-level access controls and cryptographically signed receipts.",
  },
  {
    icon: Users,
    title: "Least privilege",
    description:
      "Agents only get access to the specific actions their policy allows. Credentials are scoped, rotatable, and never stored in plaintext.",
  },
];

const ARCHITECTURE_ITEMS = [
  {
    icon: Database,
    title: "Multi-tenant isolation",
    description:
      "Every query is scoped to the authenticated organization using database-level row isolation. Tenant data is logically isolated at the storage layer — no shared state, no cross-tenant leakage.",
  },
  {
    icon: Key,
    title: "Credential security",
    description:
      "Agent secrets are salted and hashed before storage. Plaintext secrets are shown exactly once at creation or rotation, then permanently discarded. API keys use cryptographically secure random generation.",
  },
  {
    icon: Fingerprint,
    title: "Signed receipts",
    description:
      "Every action produces an append-only, cryptographically signed receipt. Receipts include request hashes, policy version references, and timestamps — creating a tamper-evident, verifiable audit log.",
  },
  {
    icon: Server,
    title: "Infrastructure",
    description:
      "Managed infrastructure with automatic backups and encrypted storage at rest (AES-256). All traffic is encrypted in transit with TLS 1.2+. Backend deployed on isolated compute with no shared tenancy.",
  },
  {
    icon: Globe,
    title: "Network security",
    description:
      "All API endpoints enforce HTTPS. CORS policies restrict origins to known domains. Rate limiting protects against abuse. Webhook signatures are verified on every callback to prevent spoofing.",
  },
  {
    icon: FileCheck,
    title: "Input validation",
    description:
      "Every API input is validated against strict schemas before processing. Strong typing across the codebase prevents type-confusion vulnerabilities. SQL injection is eliminated through parameterized queries.",
  },
];

const COMPLIANCE_ITEMS = [
  {
    label: "Encryption at rest",
    detail: "AES-256 for all stored data",
    done: true,
  },
  {
    label: "Encryption in transit",
    detail: "TLS 1.2+ on all endpoints",
    done: true,
  },
  {
    label: "Audit logging",
    detail: "Append-only signed receipts for every action",
    done: true,
  },
  {
    label: "Multi-tenant isolation",
    detail: "Database-level row isolation per organization",
    done: true,
  },
  {
    label: "Credential hashing",
    detail: "Salted and hashed agent secrets, no plaintext storage",
    done: true,
  },
  {
    label: "Idempotency controls",
    detail: "Idempotency keys prevent duplicate actions",
    done: true,
  },
  {
    label: "Role-based access",
    detail: "Granular roles enforced server-side on every request",
    done: true,
  },
  {
    label: "Webhook verification",
    detail: "Cryptographic signature validation on every callback",
    done: true,
  },
  {
    label: "SOC 2 Type II",
    detail: "Compliance program in progress",
    done: false,
  },
  {
    label: "Penetration testing",
    detail: "Third-party assessment planned",
    done: false,
  },
];

const POLICY_CONTROLS = [
  {
    title: "Action allow-listing",
    description:
      "Policies explicitly enumerate which actions an agent may perform. Any action not in the allow-list is denied by default.",
  },
  {
    title: "Resource pattern matching",
    description:
      "Wildcard patterns scope agent access to specific resources — e.g., crm:deal:* allows CRM deals but denies ticket operations.",
  },
  {
    title: "Field-level deny rules",
    description:
      "Sensitive fields can be blocked from agent modification. Even if an action is allowed, protected attributes cannot be changed.",
  },
  {
    title: "Threshold enforcement",
    description:
      "Numeric thresholds catch dangerous changes — like modifying a deal amount beyond a configured limit — before they reach your systems.",
  },
  {
    title: "Human approval gates",
    description:
      "High-risk actions can require human approval before execution. Approvals are tenant-scoped and produce their own audit receipts.",
  },
  {
    title: "Default deny",
    description:
      "When no policy rule matches a request, the action is denied. Relynt fails closed — never open.",
  },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function SecurityPage() {
  return (
    <div className="px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto pb-0">
      {/* ── Hero ── */}
      <section className="pt-32 sm:pt-40 pb-16 sm:pb-24 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-4 py-1.5 mb-8">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
            Security at Relynt
          </span>
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.1] tracking-tight">
          Security is not a feature.
          <br />
          <span className="text-neutral-500">It&apos;s the architecture.</span>
        </h1>
        <p className="mt-6 text-lg sm:text-xl text-neutral-400 max-w-2xl mx-auto leading-relaxed">
          Relynt exists to govern AI agent write actions. Security isn&apos;t bolted on —
          it&apos;s the reason the product exists. Every design decision starts with
          the question: <em className="text-neutral-300">how do we keep our customers safe?</em>
        </p>
      </section>

      {/* ── Trust principles ── */}
      <section className="pb-20 sm:pb-28">
        <SectionLabel icon={BookOpen} text="Trust principles" />
        <div className="grid gap-4 sm:grid-cols-2">
          {TRUST_PRINCIPLES.map((item) => (
            <div
              key={item.title}
              className="group rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 sm:p-8 transition-colors hover:border-white/[0.10] hover:bg-white/[0.03]"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] text-neutral-400 group-hover:text-white transition-colors">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-white">{item.title}</h3>
              </div>
              <p className="text-sm text-neutral-400 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Architecture ── */}
      <section className="pb-20 sm:pb-28">
        <SectionLabel icon={Server} text="Security architecture" />
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 tracking-tight">
          Built secure from the ground up
        </h2>
        <p className="text-neutral-400 mb-12 max-w-2xl text-lg leading-relaxed">
          Security controls are enforced at every layer — from the database through the
          application layer to the API boundary. No single point of failure.
        </p>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ARCHITECTURE_ITEMS.map((item) => (
            <div
              key={item.title}
              className="group rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 transition-colors hover:border-white/[0.10] hover:bg-white/[0.03]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] text-neutral-400 group-hover:text-white transition-colors mb-4">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">{item.title}</h3>
              <p className="text-sm text-neutral-500 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Policy controls ── */}
      <section className="pb-20 sm:pb-28">
        <SectionLabel icon={Shield} text="Policy engine" />
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 tracking-tight">
          Granular policy controls
        </h2>
        <p className="text-neutral-400 mb-12 max-w-2xl text-lg leading-relaxed">
          Relynt&apos;s policy engine gives you fine-grained control over what your AI
          agents can and cannot do. Every decision is deterministic, auditable, and versioned.
        </p>
        <div className="grid gap-px rounded-2xl border border-white/[0.06] overflow-hidden bg-white/[0.04]">
          {POLICY_CONTROLS.map((item, i) => (
            <div
              key={item.title}
              className="flex gap-4 bg-neutral-950 px-6 py-5 sm:px-8 sm:py-6"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-xs font-bold text-neutral-500 mt-0.5">
                {i + 1}
              </div>
              <div>
                <h3 className="text-base font-semibold text-white mb-1">
                  {item.title}
                </h3>
                <p className="text-sm text-neutral-500 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Compliance checklist ── */}
      <section className="pb-20 sm:pb-28">
        <SectionLabel icon={FileCheck} text="Compliance" />
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 tracking-tight">
          Compliance posture
        </h2>
        <p className="text-neutral-400 mb-12 max-w-2xl text-lg leading-relaxed">
          We are building toward industry-standard compliance certifications.
          Here is where we stand today.
        </p>
        <div className="rounded-2xl border border-white/[0.06] overflow-hidden divide-y divide-white/[0.06]">
          {COMPLIANCE_ITEMS.map((item) => (
            <div
              key={item.label}
              className="flex items-start gap-4 px-6 py-4 sm:px-8 sm:py-5"
            >
              {item.done ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5" />
              ) : (
                <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="text-sm font-medium text-white">{item.label}</span>
                  {!item.done && (
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-400/80 bg-amber-400/[0.08] rounded-full px-2 py-0.5">
                      In progress
                    </span>
                  )}
                </div>
                <p className="text-sm text-neutral-500 mt-0.5">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Data handling ── */}
      <section className="pb-20 sm:pb-28">
        <SectionLabel icon={Database} text="Data handling" />
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 tracking-tight">
          Your data, your control
        </h2>
        <p className="text-neutral-400 mb-12 max-w-2xl text-lg leading-relaxed">
          We handle your data with the care it deserves. Here&apos;s exactly what we
          store, how we store it, and what we never do.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {/* What we store */}
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 sm:p-8">
            <h3 className="text-lg font-semibold text-white mb-4">What we store</h3>
            <ul className="space-y-3">
              {[
                "Agent metadata (IDs, names, policy assignments)",
                "Policy definitions and version history",
                "Signed receipts of every action attempt",
                "Organization configuration and team members",
                "Integration tokens (encrypted at rest)",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-neutral-400">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400/60 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* What we never do */}
          <div className="rounded-2xl border border-red-500/[0.1] bg-red-500/[0.02] p-6 sm:p-8">
            <h3 className="text-lg font-semibold text-white mb-4">What we never do</h3>
            <ul className="space-y-3">
              {[
                "Store agent secrets in plaintext",
                "Log Authorization headers or API keys",
                "Store secrets in browser storage",
                "Weaken security policies for convenience",
                "Return secrets after initial creation",
                "Allow cross-tenant data access",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-neutral-400">
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-red-400/30 mt-0.5">
                    <span className="block h-1.5 w-1.5 rounded-full bg-red-400/60" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Responsible disclosure ── */}
      <section className="pb-20 sm:pb-28">
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-8 sm:p-12 text-center">
          <div className="flex justify-center mb-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.06]">
              <Mail className="h-7 w-7 text-neutral-400" />
            </div>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
            Responsible disclosure
          </h2>
          <p className="text-neutral-400 max-w-lg mx-auto mb-6 leading-relaxed">
            Found a vulnerability? We take security reports seriously and respond promptly.
            Please disclose responsibly.
          </p>
          <a
            href="mailto:contact@relyntpolicy.com"
            className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white bg-white/[0.08] border border-white/[0.10] hover:bg-white/[0.12] hover:border-white/[0.15] transition-colors"
          >
            <Mail className="h-4 w-4" />
            contact@relyntpolicy.com
          </a>
          <p className="text-xs text-neutral-600 mt-4">
            We aim to acknowledge reports within 24 hours and resolve critical issues within 72 hours.
          </p>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="pb-20 sm:pb-28 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 tracking-tight">
          Ready to secure your AI agents?
        </h2>
        <p className="text-neutral-400 mb-8 max-w-lg mx-auto">
          Get early access to the policy gateway that governs AI agent write actions
          with cryptographic receipts.
        </p>
        <Link
          href="/request-access"
          className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          style={{
            backgroundColor: "var(--color-brand)",
            color: "var(--color-brand-foreground)",
          }}
        >
          Request access
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* ── Footer ── */}
      <Footer />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function SectionLabel({
  icon: Icon,
  text,
}: {
  icon: React.ComponentType<{ className?: string }>;
  text: string;
}) {
  return (
    <div className="flex items-center gap-2 mb-6">
      <Icon className="h-4 w-4 text-neutral-500" />
      <span className="text-xs font-semibold uppercase tracking-[0.15em] text-neutral-500">
        {text}
      </span>
    </div>
  );
}
