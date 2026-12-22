import type { CSSProperties } from "react";
import { PixelMark } from "@/components/landing/Frame";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

export function NestedSquares() {
  return (
    <div
      aria-hidden
      data-reveal="block"
      style={{ "--step-base": "500ms" } as CSSProperties}
      className="s-dotgrid relative hidden aspect-square w-[25rem] shrink-0 items-center justify-center border border-rule lg:flex"
    >
      <span data-step style={step(4)} className="absolute -top-px right-10 h-px w-24 bg-signal" />
      <span data-step style={step(5)} className="absolute -right-px bottom-16 h-16 w-px bg-signal" />
      <div data-step style={step(0)} className="flex h-[62%] w-[62%] items-center justify-center border border-rule bg-ink">
        <div data-step style={step(1)} className="relative flex h-[58%] w-[58%] items-center justify-center border border-rule">
          <span data-step style={step(6)} className="absolute -left-px top-6 h-8 w-px bg-signal" />
          <div data-step style={step(2)} className="flex h-12 w-12 items-center justify-center border border-rule bg-coal">
            <PixelMark className="s-pulse h-5 w-5 text-signal" />
          </div>
        </div>
      </div>
    </div>
  );
}
