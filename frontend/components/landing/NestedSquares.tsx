import { PixelMark } from "@/components/landing/Frame";

export function NestedSquares() {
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
