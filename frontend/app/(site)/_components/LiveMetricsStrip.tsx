"use client";

import { useEffect, useRef, useState } from "react";

const metrics = [
  { label: "Policy checks / min", value: 1280, suffix: "+" },
  { label: "Receipt integrity", value: 99.99, suffix: "%" },
  { label: "Risk actions intercepted", value: 472, suffix: "" },
  { label: "Median decision latency", value: 183, suffix: "ms" },
];

function formatValue(value: number): string {
  if (value % 1 !== 0) {
    return value.toFixed(2);
  }
  return new Intl.NumberFormat("en-US").format(value);
}

export function LiveMetricsStrip() {
  const [displayValues, setDisplayValues] = useState<number[]>(metrics.map(() => 0));
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduceMotion = media.matches;
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started) return;
        setStarted(true);

        if (reduceMotion) {
          setDisplayValues(metrics.map((metric) => metric.value));
          return;
        }

        const duration = 1300;
        const start = performance.now();

        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);

          setDisplayValues(
            metrics.map((metric) => {
              const value = metric.value * eased;
              return metric.value % 1 === 0 ? Math.round(value) : value;
            })
          );

          if (t < 1) requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
      },
      { threshold: 0.45 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [started]);

  return (
    <section ref={ref} className="relative z-20 -mt-8 mb-10 px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="fx-glass-strip grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border/70 lg:grid-cols-4">
          {metrics.map((metric, index) => (
            <div key={metric.label} className="fx-metric-item px-5 py-4 lg:px-6">
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-muted-foreground/70">
                {metric.label}
              </p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                {formatValue(displayValues[index])}
                {metric.suffix}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
