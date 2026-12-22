import type { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Shield, CheckCircle, ClipboardList, Lock } from "lucide-react";
import { Row, PixelMark } from "@/components/landing/Frame";
import { HeroArt } from "@/components/landing/HeroArt";

const chips = [
  { label: "Identity", Icon: Shield },
  { label: "Approval", Icon: CheckCircle },
  { label: "Audit", Icon: ClipboardList },
  { label: "Security", Icon: Lock },
];

export function HeroSection() {
  return (
    <div className="pt-[4.5rem]">
      <Row n="01" className="relative px-4 pb-12 pt-14 lg:pb-16 lg:pt-[4.5rem]">
        <span aria-hidden className="absolute left-0 top-0 h-3 w-3 border-l-[5px] border-t-[5px] border-signal" />
        <div className="flex gap-3 lg:gap-5">
          <PixelMark className="mt-[0.5em] h-6 w-6 shrink-0 text-mute sm:h-7 sm:w-7 lg:h-9 lg:w-9" />
          <h1 className="s-h1">
            <span className="block">Govern agent writes.</span>
            <span>Approve.</span> <span className="s-pixel text-signal">Audit.</span>
          </h1>
        </div>

        <div className="mt-10 grid items-start gap-10 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_27.5rem]">
          <p className="s-lede max-w-[34rem]">
            Policy gateway for AI agent write actions. Control writes into CRM
            and ticketing systems, with human approvals and audit-ready signed
            receipts.
          </p>

          <div data-reveal className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-8">
            <Link href="/request-access" className="s-btn">
              <PixelMark className="h-4 w-4 text-signal" />
              Request access
            </Link>
            <Link href="/#features" className="s-link">
              Explore the product
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </Row>

      <Row n="02">
        <HeroArt />
      </Row>

      <Row n="03">
        <ul data-reveal="steps" className="grid grid-cols-2 sm:grid-cols-4">
          {chips.map((chip, i) => (
            <li
              key={chip.label}
              data-step
              style={{ "--i": i } as CSSProperties}
              className="flex items-center justify-center gap-2.5 py-9 text-xl font-semibold tracking-[-0.04em] text-mute lg:py-16"
            >
              <chip.Icon className="h-5 w-5" strokeWidth={2} />
              {chip.label}
            </li>
          ))}
        </ul>
      </Row>

      <Row n="04" className="s-hatch p-3 sm:p-6 lg:p-10">
        <div data-reveal="block" className="s-dots border border-ink bg-ink">
          <Image
            src="/images/product-preview.png"
            alt="Relynt dashboard — receipts, policies, and agent activity"
            width={2180}
            height={1328}
            className="block h-auto w-full"
            quality={95}
            priority
          />
        </div>
      </Row>
    </div>
  );
}
