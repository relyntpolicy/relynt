"use client";

import { useEffect } from "react";

const TARGETS =
  ".s-page :is(.s-chip, .s-h1, .s-h2, .s-lede, .s-num, .s-scan, [data-reveal], [data-count]), .s-nav [data-reveal]";

const BOOT = `(function(){var d=document.documentElement;try{if(matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.booted="1";return}d.dataset.motion="1";var seen=true;try{seen=!!sessionStorage.getItem("s-boot");sessionStorage.setItem("s-boot","1")}catch(e){}if(location.pathname==="/"&&!seen){d.dataset.booting="1"}else{d.dataset.booted="1"}setTimeout(function(){if(!window.__sMotion){delete d.dataset.motion;delete d.dataset.booting;d.dataset.booted="1"}},4000)}catch(e){d.dataset.booted="1"}})();`;

function countUp(el: HTMLElement) {
  const node = el.firstChild;
  if (!node || node.nodeType !== Node.TEXT_NODE) return;
  const final = node.nodeValue ?? "";
  const match = final.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
  if (!match) return;
  const [, prefix, digits, suffix] = match;
  const target = parseFloat(digits);
  const decimals = (digits.split(".")[1] ?? "").length;
  const start = performance.now();
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / 1100);
    node.nodeValue = t === 1 ? final : prefix + (target * t).toFixed(decimals) + suffix;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function Motion() {
  useEffect(() => {
    (window as Window & { __sMotion?: boolean }).__sMotion = true;
    if (!document.documentElement.dataset.motion) return;

    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          io.unobserve(el);
          el.style.animationDelay = `${Math.min(order++, 6) * 60}ms`;
          el.dataset.in = "";
          if (el.dataset.count !== undefined) countUp(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    const scan = () => {
      document.querySelectorAll(TARGETS).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        if (!el.parentElement?.closest("[data-reveal]")) io.observe(el);
      });
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return <script dangerouslySetInnerHTML={{ __html: BOOT }} />;
}
