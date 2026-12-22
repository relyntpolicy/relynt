import type { ReactNode } from "react";

type RowProps = {
  n: string;
  children: ReactNode;
  dark?: boolean;
  id?: string;
  labelledBy?: string;
  className?: string;
};

export function Row({ n, children, dark, id, labelledBy, className = "" }: RowProps) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`s-row ${dark ? "s-dark" : ""}`}>
      <span aria-hidden className="s-scan" />
      <span aria-hidden className="s-num">{n}</span>
      <div className={`s-col ${className}`}>{children}</div>
    </section>
  );
}

const MARK = ["0001000", "0101010", "0011100", "1111111", "0011100", "0101010", "0001000"];

export function PixelMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 7 7" aria-hidden className={className} fill="currentColor" shapeRendering="crispEdges">
      {MARK.flatMap((row, y) =>
        row.split("").map((on, x) => (on === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" /> : null)),
      )}
    </svg>
  );
}
