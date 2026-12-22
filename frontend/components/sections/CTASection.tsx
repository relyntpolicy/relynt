import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Row, PixelMark } from "@/components/landing/Frame";

const trustItems = [
  "HMAC-SHA256 signatures",
  "Append-only audit log",
  "Per-tenant isolation",
];

function Nested() {
  return (
    <div aria-hidden className="s-dotgrid relative hidden aspect-square w-[25rem] shrink-0 items-center justify-center border border-rule lg:flex">
      <span className="absolute -top-px right-10 h-px w-24 bg-signal" />
      <span className="absolute -right-px bottom-16 h-16 w-px bg-signal" />
      <div className="flex h-[62%] w-[62%] items-center justify-center border border-rule bg-ink">
        <div className="relative flex h-[58%] w-[58%] items-center justify-center border border-rule">
          <span className="absolute -left-px top-6 h-8 w-px bg-signal" />
          <div className="flex h-12 w-12 items-center justify-center border border-rule bg-coal">
            <PixelMark className="h-5 w-5 text-signal" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function CTASection() {
  return (
    <Row n="11" dark className="s-pad flex items-center justify-between gap-10 py-20 lg:py-28">
      <div className="min-w-0">
        <h2 className="s-h1 max-w-[40rem]">
          Ready to govern your AI <span className="s-pixel text-signal">agents?</span>
        </h2>

        <p className="mt-8 max-w-lg leading-normal text-faint">
          Policy-driven authorization, optional human approval in
          Slack, and a signed receipt for every decision. Get the
          gateway your AI agents need.
        </p>

        <div className="mt-8 flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
          <Link href="/request-access" className="s-btn s-btn-invert">
            <PixelMark className="h-4 w-4 text-signal" />
            Request access
          </Link>
          <Link
            href="https://docs.relyntpolicy.com"
            target="_blank"
            rel="noopener noreferrer"
            className="s-link"
          >
            Read the docs
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        </div>

        <div className="s-mono mt-12 flex flex-wrap items-center gap-x-5 gap-y-3 text-faint">
          {trustItems.map((item) => (
            <span key={item} className="flex items-center gap-2">
              <svg viewBox="0 0 12 12" fill="none" className="h-3.5 w-3.5 shrink-0 text-signal">
                <path d="M10 3L4.5 8.5 2 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
              </svg>
              {item}
            </span>
          ))}
        </div>
      </div>
      <Nested />
    </Row>
  );
}
