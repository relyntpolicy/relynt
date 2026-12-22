import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Row } from "@/components/landing/Frame";
import { footerLinks } from "@/components/site/footer-links";

const socialCls = "flex h-10 w-10 items-center justify-center border border-rule text-faint transition-colors hover:border-faint hover:text-sheet";

export function LandingFooter({ n = "12" }: { n?: string }) {
  const year = new Date().getFullYear();

  return (
    <footer>
      <Row n={n} dark>
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]">
          <div className="s-pad border-b border-rule py-10 lg:border-b-0 lg:border-r lg:py-12">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/images/logo-full-white.svg"
                alt="Relynt"
                width={400}
                height={112}
                className="block h-10 w-auto object-contain"
              />
            </Link>
            <p className="mt-6 max-w-[18rem] leading-relaxed text-faint">
              Governing AI agent write actions with policy, approvals, and signed receipts.
            </p>
            <div className="mt-8 flex gap-2">
              <a href="#" className={socialCls} aria-label="Twitter">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a href="#" className={socialCls} aria-label="LinkedIn">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4">
            {Object.entries(footerLinks).map(([title, links], i) => (
              <div
                key={title}
                className={`border-rule px-4 py-8 lg:px-6 lg:py-10 ${i % 2 === 1 ? "border-l" : ""} ${
                  i > 1 ? "border-t md:border-t-0" : ""
                } ${i === 2 ? "md:border-l" : ""}`}
              >
                <span aria-hidden className="s-mono text-faint">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="s-h3 mt-5">{title}</h3>
                <ul className="mt-5 space-y-3">
                  {links.map((link) => {
                    const cls = "group inline-flex items-center gap-1.5 text-faint transition-colors hover:text-sheet";
                    const arrow = (
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" strokeWidth={1.75} />
                    );
                    return (
                      <li key={link.name}>
                        {"external" in link && link.external ? (
                          <a href={link.href} target="_blank" rel="noopener noreferrer" className={cls}>
                            {link.name}
                            {arrow}
                          </a>
                        ) : (
                          <Link href={link.href} className={cls}>
                            {link.name}
                            {arrow}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div
          aria-hidden
          data-reveal="block"
          className="s-pixel select-none overflow-hidden border-t border-rule py-6 text-center text-[min(24vw,17rem)] leading-[0.95] text-[rgb(38_38_35)] lg:py-10"
        >
          RELYNT
        </div>

        <div className="s-mono s-pad flex flex-col items-start justify-between gap-3 border-t border-rule py-5 text-faint sm:flex-row sm:items-center">
          <p>{year} Relynt. All rights reserved.</p>
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 bg-signal" />
            All systems operational
          </span>
        </div>
      </Row>
    </footer>
  );
}
