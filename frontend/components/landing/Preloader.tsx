"use client";

import { useEffect } from "react";

export function Preloader() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.dataset.booting) {
      root.dataset.booted = "1";
      return;
    }
    const reveal = setTimeout(() => delete root.dataset.booting, 1900);
    const done = setTimeout(() => (root.dataset.booted = "1"), 2700);
    return () => {
      clearTimeout(reveal);
      clearTimeout(done);
    };
  }, []);

  return (
    <div aria-hidden className="s-boot">
      <div className="s-boot-frame s-ticks">
        <div className="s-boot-stack s-pixel">
          <span className="s-boot-word" />
          <span className="s-boot-word s-boot-edge" />
          <span className="s-boot-word s-boot-fill" />
          <span className="s-boot-line" />
        </div>
      </div>
      <div className="s-boot-meta s-mono">
        <span className="h-[5px] w-[5px] bg-signal" />
        <span className="s-boot-pct" />
      </div>
    </div>
  );
}
