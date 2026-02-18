"use client";

import { useEffect, useRef, useState } from "react";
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
  Mail,
} from "lucide-react";
import { Footer } from "@/components/site/Footer";
import { AsciiTorus } from "@/components/landing/ascii-torus";

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const TRUST_PRINCIPLES = [
  {
    icon: Lock,
    title: "Zero-trust by default",
    description:
      "Every agent request is authenticated, authorized, and audited. No implicit trust is ever granted — every write action requires an explicit policy match.",
    ascii: `  ╔═══╗
  ║ ◈ ║
  ╚═══╝`,
  },
  {
    icon: Eye,
    title: "Full observability",
    description:
      "Every action produces a cryptographically signed receipt. Nothing happens in your infrastructure without a verifiable audit trail.",
    ascii: `  ┌───┐
  │ ✓ │
  └───┘`,
  },
  {
    icon: Shield,
    title: "Defense in depth",
    description:
      "Multiple independent layers of security — from network isolation and encrypted storage to application-level access controls and cryptographically signed receipts.",
    ascii: `  ╭───╮
  │ ★ │
  ╰───╯`,
  },
  {
    icon: Users,
    title: "Least privilege",
    description:
      "Agents only get access to the specific actions their policy allows. Credentials are scoped, rotatable, and never stored in plaintext.",
    ascii: `  ◉─◉─◉
  │ │ │`,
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
  { label: "Encryption at rest", detail: "AES-256 for all stored data", done: true },
  { label: "Encryption in transit", detail: "TLS 1.2+ on all endpoints", done: true },
  { label: "Audit logging", detail: "Append-only signed receipts for every action", done: true },
  { label: "Multi-tenant isolation", detail: "Database-level row isolation per organization", done: true },
  { label: "Credential hashing", detail: "Salted and hashed agent secrets, no plaintext storage", done: true },
  { label: "Idempotency controls", detail: "Idempotency keys prevent duplicate actions", done: true },
  { label: "Role-based access", detail: "Granular roles enforced server-side on every request", done: true },
  { label: "Webhook verification", detail: "Cryptographic signature validation on every callback", done: true },
  { label: "SOC 2 Type II", detail: "Compliance program in progress", done: false },
  { label: "Penetration testing", detail: "Third-party assessment planned", done: false },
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
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.05 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={sectionRef} className="relative bg-background">
      {/* ASCII Torus Background */}
      <div className="absolute right-0 top-64 opacity-5 pointer-events-none">
        <AsciiTorus className="w-[500px] h-[450px]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 lg:px-8 pb-0">
        {/* Hero */}
        <section className="pt-32 sm:pt-40 pb-16 sm:pb-24 text-center">
          <p className="text-sm font-mono text-primary mb-6">{"// SECURITY"}</p>
          <h1
            className={`text-4xl sm:text-5xl lg:text-6xl font-heading font-semibold leading-[1.1] tracking-tight transition-all duration-700 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            Security is not a feature.
            <br />
            <span className="text-muted-foreground">It&apos;s the architecture.</span>
          </h1>
          <p
            className={`mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed transition-all duration-700 delay-100 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            Relynt exists to govern AI agent write actions. Security isn&apos;t bolted on —
            it&apos;s the reason the product exists. Every design decision starts with
            the question: <em className="text-foreground">how do we keep our customers safe?</em>
          </p>
        </section>

        {/* Trust principles */}
        <section className="pb-20 sm:pb-28">
          <p className="text-sm font-mono text-primary mb-6">{"// TRUST PRINCIPLES"}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {TRUST_PRINCIPLES.map((item, index) => (
              <div
                key={item.title}
                className={`group rounded-xl border border-border bg-card p-6 sm:p-8 transition-all duration-500 hover:border-primary/50 card-shadow ${
                  isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                }`}
                style={{ transitionDelay: `${index * 80}ms` }}
              >
                <div className="font-mono text-sm text-primary mb-4 leading-tight h-12 flex items-center whitespace-pre">
                  {item.ascii}
                </div>
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Architecture */}
        <section className="pb-20 sm:pb-28">
          <p className="text-sm font-mono text-primary mb-6">{"// SECURITY ARCHITECTURE"}</p>
          <h2
            className={`text-3xl sm:text-4xl font-heading font-semibold tracking-tight mb-4 transition-all duration-700 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            Built secure from the ground up
          </h2>
          <p className="text-muted-foreground mb-12 max-w-2xl text-lg leading-relaxed">
            Security controls are enforced at every layer — from the database through the
            application layer to the API boundary. No single point of failure.
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ARCHITECTURE_ITEMS.map((item, index) => (
              <div
                key={item.title}
                className={`group rounded-xl border border-border bg-card p-6 transition-all duration-500 hover:border-primary/50 card-shadow ${
                  isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                }`}
                style={{ transitionDelay: `${index * 60}ms` }}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-primary mb-4">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Policy controls */}
        <section className="pb-20 sm:pb-28">
          <p className="text-sm font-mono text-primary mb-6">{"// POLICY ENGINE"}</p>
          <h2 className="text-3xl sm:text-4xl font-heading font-semibold tracking-tight mb-4">
            Granular policy controls
          </h2>
          <p className="text-muted-foreground mb-12 max-w-2xl text-lg leading-relaxed">
            Relynt&apos;s policy engine gives you fine-grained control over what your AI
            agents can and cannot do. Every decision is deterministic, auditable, and versioned.
          </p>
          <div className="grid gap-px rounded-xl border border-border overflow-hidden bg-border card-shadow">
            {POLICY_CONTROLS.map((item, i) => (
              <div
                key={item.title}
                className="flex gap-4 bg-card px-6 py-5 sm:px-8 sm:py-6"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-secondary text-xs font-mono font-bold text-primary mt-0.5">
                  {i + 1}
                </div>
                <div>
                  <h3 className="text-base font-semibold mb-1">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Compliance checklist */}
        <section className="pb-20 sm:pb-28">
          <p className="text-sm font-mono text-primary mb-6">{"// COMPLIANCE"}</p>
          <h2 className="text-3xl sm:text-4xl font-heading font-semibold tracking-tight mb-4">
            Compliance posture
          </h2>
          <p className="text-muted-foreground mb-12 max-w-2xl text-lg leading-relaxed">
            We are building toward industry-standard compliance certifications.
            Here is where we stand today.
          </p>
          <div className="rounded-xl border border-border overflow-hidden divide-y divide-border card-shadow">
            {COMPLIANCE_ITEMS.map((item) => (
              <div
                key={item.label}
                className="flex items-start gap-4 px-6 py-4 sm:px-8 sm:py-5 bg-card"
              >
                {item.done ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-primary mt-0.5" />
                ) : (
                  <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-sm font-medium">{item.label}</span>
                    {!item.done && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-400/80 bg-amber-400/[0.08] rounded-full px-2 py-0.5">
                        In progress
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Data handling */}
        <section className="pb-20 sm:pb-28">
          <p className="text-sm font-mono text-primary mb-6">{"// DATA HANDLING"}</p>
          <h2 className="text-3xl sm:text-4xl font-heading font-semibold tracking-tight mb-4">
            Your data, your control
          </h2>
          <p className="text-muted-foreground mb-12 max-w-2xl text-lg leading-relaxed">
            We handle your data with the care it deserves. Here&apos;s exactly what we
            store, how we store it, and what we never do.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {/* What we store */}
            <div className="rounded-xl border border-border bg-card p-6 sm:p-8 card-shadow">
              <h3 className="text-lg font-semibold mb-4">What we store</h3>
              <ul className="space-y-3">
                {[
                  "Agent metadata (IDs, names, policy assignments)",
                  "Policy definitions and version history",
                  "Signed receipts of every action attempt",
                  "Organization configuration and team members",
                  "Integration tokens (encrypted at rest)",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* What we never do */}
            <div className="rounded-xl border border-destructive/20 bg-destructive/[0.02] p-6 sm:p-8">
              <h3 className="text-lg font-semibold mb-4">What we never do</h3>
              <ul className="space-y-3">
                {[
                  "Store agent secrets in plaintext",
                  "Log Authorization headers or API keys",
                  "Store secrets in browser storage",
                  "Weaken security policies for convenience",
                  "Return secrets after initial creation",
                  "Allow cross-tenant data access",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-muted-foreground">
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-destructive/30 mt-0.5">
                      <span className="block h-1.5 w-1.5 rounded-full bg-destructive/60" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Responsible disclosure */}
        <section className="pb-20 sm:pb-28">
          <div className="rounded-xl border border-border bg-card p-8 sm:p-12 text-center card-shadow">
            <div className="flex justify-center mb-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-secondary">
                <Mail className="h-7 w-7 text-primary" />
              </div>
            </div>
            <h2 className="text-2xl sm:text-3xl font-heading font-semibold mb-3">
              Responsible disclosure
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto mb-6 leading-relaxed">
              Found a vulnerability? We take security reports seriously and respond promptly.
              Please disclose responsibly.
            </p>
            <a
              href="mailto:contact@relyntpolicy.com"
              className="inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-medium bg-secondary border border-border hover:border-primary/50 transition-colors"
            >
              <Mail className="h-4 w-4 text-primary" />
              contact@relyntpolicy.com
            </a>
            <p className="text-xs text-muted-foreground mt-4">
              We aim to acknowledge reports within 24 hours and resolve critical issues within 72 hours.
            </p>
          </div>
        </section>

        {/* CTA */}
        <section className="pb-20 sm:pb-28 text-center">
          <h2 className="text-3xl sm:text-4xl font-heading font-semibold tracking-tight mb-4">
            Ready to secure your AI agents?
          </h2>
          <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
            Get early access to the policy gateway that governs AI agent write actions
            with cryptographic receipts.
          </p>
          <Link
            href="/request-access"
            className="inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-medium bg-foreground text-background hover:bg-foreground/90 transition-colors"
          >
            Request access
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        <Footer />
      </div>
    </div>
  );
}
