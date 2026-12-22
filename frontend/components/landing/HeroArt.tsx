import type { CSSProperties } from "react";
import { Fingerprint, ListChecks, Check, ReceiptText, Plug, ShieldCheck } from "lucide-react";

const CELL = 80;
const COLS = 14;
const ROWS = 5;
const W = CELL * COLS;
const H = CELL * ROWS;

const nodes = [
  { label: "IDENTIFY", n: "01", col: 2, row: 1, Icon: Fingerprint },
  { label: "EVALUATE", n: "02", col: 5, row: 0, Icon: ListChecks },
  { label: "APPROVE", n: "03", col: 7, row: 2, Icon: Check },
  { label: "RECEIPT", n: "04", col: 10, row: 1, Icon: ReceiptText, tint: 3 },
  { label: "EXECUTE", n: "05", col: 0, row: 3, Icon: Plug },
  { label: "VERIFY", n: "06", col: 12, row: 3, Icon: ShieldCheck, tint: 2 },
];

function hash(x: number, y: number) {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

function gridLines() {
  const lines: string[] = [];
  for (let c = 1; c < COLS; c++) {
    for (let r = 0; r < ROWS; r++) {
      if (hash(c, r) > 0.22) lines.push(`M${c * CELL} ${r * CELL}v${CELL}`);
    }
  }
  for (let r = 1; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (hash(c + 40, r + 9) > 0.22) lines.push(`M${c * CELL} ${r * CELL}h${CELL}`);
    }
  }
  return lines.join("");
}

/* The orange mound: solid at its core, then a checker band, then loose pixels. */
function dither() {
  const px = 8;
  const rects: string[] = [];
  const cx = W / 2 + 40;
  for (let gy = 0; gy < 9; gy++) {
    for (let gx = 0; gx < W / px; gx++) {
      const x = gx * px;
      const dx = Math.abs(x - cx) / 460;
      const density = Math.exp(-dx * dx * 4) * (1 - gy / 9.5);
      const solid = density > 0.72;
      const checker = density > 0.42 && (gx + gy) % 2 === 0;
      const loose = gx % 2 === 0 && gy % 2 === 0 && hash(gx, gy) < density * 1.6 - 0.08;
      if (solid || checker || loose) rects.push(`M${x} ${H - (gy + 1) * px}h${px}v${px}h-${px}z`);
    }
  }
  return rects.join("");
}

export function HeroArt() {
  return (
    <div aria-hidden data-reveal="block" className="relative overflow-hidden">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="relative left-1/2 block h-auto w-[max(100%,56rem)] max-w-none -translate-x-1/2"
        fill="none"
      >
        {nodes.map((node, i) => (
          <rect
            key={node.label}
            className="s-node"
            data-rest={node.tint ? "" : undefined}
            style={{ "--i": i } as CSSProperties}
            x={(node.col - 1) * CELL}
            y={node.row * CELL}
            width={(node.tint ?? 3) * CELL}
            height={CELL}
            fill="rgb(255 79 0 / 0.14)"
          />
        ))}
        <path d={gridLines()} stroke="rgb(var(--rule))" />
        {nodes.map((node, i) => {
          const x = node.col * CELL;
          const y = node.row * CELL;
          const diagonal = `M${x - CELL} ${y + CELL}L${x} ${y}`;
          const icon = {
            x: x + 20,
            y: y + 30,
            width: 20,
            height: 20,
            strokeWidth: 2,
            strokeLinecap: "square" as const,
            strokeLinejoin: "miter" as const,
          };
          return (
            <g key={node.label}>
              <path d={diagonal} stroke="rgb(var(--faint) / 0.6)" />
              <text
                x={x - 8}
                y={y + CELL - 8}
                textAnchor="end"
                fontSize="12"
                fill="rgb(var(--mute))"
                style={{ fontFamily: "var(--font-geist-mono)" }}
              >
                {node.n}
              </text>
              <node.Icon {...icon} color="rgb(17 17 16)" />
              <g className="s-node" data-rest={node.tint ? "" : undefined} style={{ "--i": i } as CSSProperties}>
                <path d={diagonal} stroke="rgb(var(--signal))" />
                <rect x={x + 18} y={y + 28} width={24} height={24} fill="rgb(252 224 211)" />
                <node.Icon {...icon} color="rgb(255 79 0)" />
              </g>
              <text
                x={x + 52}
                y={y + 44}
                fontSize="12"
                letterSpacing="0.96"
                fill="rgb(var(--ink))"
                style={{ fontFamily: "var(--font-geist-mono)" }}
              >
                {node.label}
              </text>
            </g>
          );
        })}
        <path d={dither()} fill="rgb(var(--signal))" shapeRendering="crispEdges" />
      </svg>
    </div>
  );
}
