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
  Check,
  Fingerprint,
  Database,
  Globe,
  Mail,
} from "lucide-react";
import { Row, PixelMark } from "@/components/landing/Frame";
import { NestedSquares } from "@/components/landing/NestedSquares";
import { LandingFooter } from "@/components/landing/LandingFooter";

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

const STORED = [
  "Agent metadata (IDs, names, policy assignments)",
  "Policy definitions and version history",
  "Signed receipts of every action attempt",
  "Organization configuration and team members",
  "Integration tokens (encrypted at rest)",
];

const NEVER = [
  "Store agent secrets in plaintext",
  "Log Authorization headers or API keys",
  "Store secrets in browser storage",
  "Weaken security policies for convenience",
  "Return secrets after initial creation",
  "Allow cross-tenant data access",
];

export function SecurityPage() {
  return (
    <div className="s-page pt-[4.5rem]">
      <Row n="01" className="relative s-pad pb-14 pt-16 lg:pb-20 lg:pt-28">
        <span aria-hidden className="absolute left-0 top-0 h-3 w-3 border-l-[5px] border-t-[5px] border-signal" />
        <p className="s-chip">{"// SECURITY"}</p>
        <h1 className="s-h1 mt-6 !text-[clamp(2.5rem,5.2vw,4.75rem)]">
          Security is not a feature.
          <br />
          <span className="text-mute">It&apos;s the architecture.</span>
        </h1>
        <p className="s-lede mt-8 max-w-2xl">
          Relynt exists to govern AI agent write actions. Security isn&apos;t bolted on —
          it&apos;s the reason the product exists. Every design decision starts with
          the question: <em className="text-ink">how do we keep our customers safe?</em>
        </p>
      </Row>

      <Row n="02" dark className="s-pad py-16 lg:py-24">
        <p className="s-chip">{"// TRUST PRINCIPLES"}</p>
        <div data-reveal="block" className="mt-10 grid border border-rule sm:grid-cols-2">
          {TRUST_PRINCIPLES.map((item, index) => (
            <div
              key={item.title}
              className={`flex flex-col gap-6 p-6 lg:flex-row lg:gap-7 lg:p-8 ${
                index % 2 === 1 ? "sm:border-l sm:border-rule" : ""
              } ${index > 0 ? "border-t border-rule" : ""} ${index === 1 ? "sm:border-t-0" : ""}`}
            >
              <div className="flex h-[5.5rem] w-[6.5rem] shrink-0 items-center justify-center whitespace-pre bg-coal font-mono text-sm leading-tight text-signal">
                {item.ascii}
              </div>
              <div>
                <h3 className="s-h3">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-faint">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Row>

      <Row n="03">
        <div className="s-pad pb-10 pt-16 lg:pb-12 lg:pt-28">
          <p className="s-chip">{"// SECURITY ARCHITECTURE"}</p>
          <h2 className="s-h2 mt-6">Built secure from the ground up</h2>
          <p className="s-lede mt-6 max-w-2xl">
            Security controls are enforced at every layer — from the database through the
            application layer to the API boundary. No single point of failure.
          </p>
        </div>
        <div data-reveal="block" className="grid border-t border-rule sm:grid-cols-2 lg:grid-cols-3">
          {ARCHITECTURE_ITEMS.map((item) => (
            <div
              key={item.title}
              className="s-ticks border-b border-rule p-7 sm:max-lg:odd:border-r lg:p-8 lg:[&:not(:nth-child(3n))]:border-r"
            >
              <div className="flex h-10 w-10 items-center justify-center border border-rule bg-sheet text-signal">
                <item.icon className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <h3 className="s-h3 mt-8">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-mute">
                {item.description}
              </p>
            </div>
          ))}
        </div>
        <div aria-hidden className="h-16 lg:h-24" />
      </Row>

      <Row n="04" className="grid lg:grid-cols-[minmax(0,0.4fr)_minmax(0,0.6fr)]">
        <div className="s-pad pb-10 pt-16 lg:pb-28 lg:pt-28">
          <div className="lg:sticky lg:top-28">
            <p className="s-chip">{"// POLICY ENGINE"}</p>
            <h2 className="s-h2 mt-6">Granular policy controls</h2>
            <p className="mt-6 max-w-sm leading-normal text-mute">
              Relynt&apos;s policy engine gives you fine-grained control over what your AI
              agents can and cannot do. Every decision is deterministic, auditable, and versioned.
            </p>
          </div>
        </div>
        <div className="pb-16 lg:py-28">
          <div data-reveal="block" className="border-t border-rule">
            {POLICY_CONTROLS.map((item, i) => (
              <div key={item.title} className="flex gap-5 border-b border-rule px-4 py-6 lg:gap-8 lg:px-6">
                <span className="s-mono w-5 shrink-0 pt-1.5 text-faint">{i + 1}</span>
                <div>
                  <h3 className="s-h3">{item.title}</h3>
                  <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-mute">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Row>

      <Row n="05">
        <div className="s-pad pb-10 pt-16 lg:pb-12 lg:pt-28">
          <p className="s-chip">{"// COMPLIANCE"}</p>
          <h2 className="s-h2 mt-6">Compliance posture</h2>
          <p className="s-lede mt-6 max-w-2xl">
            We are building toward industry-standard compliance certifications.
            Here is where we stand today.
          </p>
        </div>
        <div data-reveal="block" className="grid border-t border-rule sm:grid-cols-2">
          {COMPLIANCE_ITEMS.map((item) => (
            <div
              key={item.label}
              className={`flex items-start gap-4 border-b border-rule px-4 py-5 sm:odd:border-r lg:px-8 ${
                item.done ? "" : "bg-sheet"
              }`}
            >
              {item.done ? (
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-signal" strokeWidth={2} />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-signal-deep" strokeWidth={2} />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-medium">{item.label}</span>
                  {!item.done && (
                    <span className="s-mono border border-signal px-1.5 py-1 text-signal-deep">
                      In progress
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-mute">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
        <div aria-hidden className="h-16 lg:h-24" />
      </Row>

      <Row n="06">
        <div className="s-pad pb-10 pt-16 lg:pb-12 lg:pt-28">
          <p className="s-chip">{"// DATA HANDLING"}</p>
          <h2 className="s-h2 mt-6">Your data, your control</h2>
          <p className="s-lede mt-6 max-w-2xl">
            We handle your data with the care it deserves. Here&apos;s exactly what we
            store, how we store it, and what we never do.
          </p>
        </div>
        <div data-reveal="block" className="grid border-t border-rule sm:grid-cols-2">
          <div className="s-ticks bg-sheet p-8 lg:p-10">
            <h3 className="s-h3">What we store</h3>
            <ul className="mt-6">
              {STORED.map((item) => (
                <li key={item} className="flex items-start gap-3 border-t border-rule py-3.5 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-signal" strokeWidth={2} />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="s-dark p-8 lg:p-10">
            <h3 className="s-h3">What we never do</h3>
            <ul className="mt-6">
              {NEVER.map((item) => (
                <li key={item} className="flex items-start gap-3 border-t border-rule py-3.5 text-sm text-faint">
                  <span className="mt-[0.4375rem] block h-1.5 w-1.5 shrink-0 bg-signal" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Row>

      <Row n="07" className="grid lg:grid-cols-2">
        <div className="s-pad py-16 lg:py-24">
          <div className="flex h-12 w-12 items-center justify-center border border-rule bg-sheet">
            <Mail className="h-5 w-5 text-signal" strokeWidth={1.75} />
          </div>
          <h2 className="s-h2 mt-8">Responsible disclosure</h2>
          <p className="mt-6 max-w-md leading-normal text-mute">
            Found a vulnerability? We take security reports seriously and respond promptly.
            Please disclose responsibly.
          </p>
        </div>
        <div className="s-hatch flex flex-col justify-center border-t border-rule p-4 sm:p-8 lg:border-l lg:border-t-0 lg:p-12">
          <div data-reveal="block" className="s-ticks border border-rule bg-sheet p-8 lg:p-10">
            <a href="mailto:contact@relyntpolicy.com" className="s-link max-w-full !whitespace-normal break-all text-lg lg:text-xl">
              <Mail className="h-4 w-4 shrink-0 text-signal" />
              contact@relyntpolicy.com
            </a>
            <p className="mt-6 text-sm leading-relaxed text-mute">
              We aim to acknowledge reports within 24 hours and resolve critical issues within 72 hours.
            </p>
          </div>
        </div>
      </Row>

      <Row n="08" dark className="s-pad flex items-center justify-between gap-10 py-20 lg:py-28">
        <div className="min-w-0">
          <h2 className="s-h1 max-w-[40rem]">
            Ready to secure your AI agents?
          </h2>
          <p className="mt-8 max-w-lg leading-normal text-faint">
            Get early access to the policy gateway that governs AI agent write actions
            with cryptographic receipts.
          </p>
          <Link data-reveal href="/request-access" className="s-btn s-btn-invert mt-8">
            <PixelMark className="h-4 w-4 text-signal" />
            Request access
          </Link>
        </div>
        <NestedSquares />
      </Row>

      <LandingFooter n="09" />
    </div>
  );
}
