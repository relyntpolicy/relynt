"use client";

import { useEffect } from "react";

type Cleanup = () => void;

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function LandingEnhancements() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('main[data-landing="true"]');
    if (!root) return;

    const reduceMotion = prefersReducedMotion();
    const cleanups: Cleanup[] = [];
    const sections = Array.from(root.querySelectorAll<HTMLElement>("section"));

    sections.forEach((section) => section.classList.add("fx-section"));

    const revealTargets = Array.from(
      root.querySelectorAll<HTMLElement>(
        "section h1, section h2, section h3, section p, section li, section .card-shadow, section [class*='rounded-xl'], section [class*='rounded-2xl']"
      )
    );

    revealTargets.forEach((el) => {
      el.classList.add("fx-reveal");
    });

    root.querySelectorAll<HTMLElement>("section h1, section h2").forEach((el) => {
      el.classList.add("fx-heading-reveal");
    });

    const nav = document.querySelector<HTMLElement>("header.fixed.top-0");
    if (nav) {
      const onScroll = () => {
        nav.classList.toggle("fx-nav-scrolled", window.scrollY > 20);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      cleanups.push(() => window.removeEventListener("scroll", onScroll));
    }

    const clickableTargets = Array.from(
      root.querySelectorAll<HTMLElement>("a, button")
    );
    clickableTargets.forEach((el) => {
      el.classList.add("fx-hoverable", "fx-ripple-host");
    });

    const onClick = (event: MouseEvent) => {
      if (reduceMotion) return;
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        ".fx-ripple-host"
      );
      if (!target) return;

      const rect = target.getBoundingClientRect();
      const ripple = document.createElement("span");
      ripple.className = "fx-ripple";
      ripple.style.left = `${event.clientX - rect.left}px`;
      ripple.style.top = `${event.clientY - rect.top}px`;
      target.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 700);
    };

    root.addEventListener("click", onClick);
    cleanups.push(() => root.removeEventListener("click", onClick));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            const parentSection = (entry.target as HTMLElement).closest("section");
            parentSection?.classList.add("is-in-view");
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );

    if (reduceMotion) {
      sections.forEach((s) => s.classList.add("is-in-view"));
      revealTargets.forEach((r) => r.classList.add("is-visible"));
    } else {
      sections.forEach((s) => observer.observe(s));
      revealTargets.forEach((r) => observer.observe(r));
      cleanups.push(() => observer.disconnect());
    }

    const cards = Array.from(
      root.querySelectorAll<HTMLElement>(
        "section .card-shadow, section [class*='rounded-xl'][class*='border']"
      )
    );

    cards.forEach((card) => card.classList.add("fx-interactive-card"));

    if (!reduceMotion) {
      cards.forEach((card) => {
        let raf = 0;
        const onMove = (event: MouseEvent) => {
          if (raf) return;
          raf = requestAnimationFrame(() => {
            const rect = card.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            const mx = (x / rect.width) * 100;
            const my = (y / rect.height) * 100;
            const rx = ((my - 50) / 50) * -4;
            const ry = ((mx - 50) / 50) * 4;
            card.style.setProperty("--mx", `${mx}%`);
            card.style.setProperty("--my", `${my}%`);
            card.style.setProperty("--rx", `${rx}deg`);
            card.style.setProperty("--ry", `${ry}deg`);
            raf = 0;
          });
        };

        const onLeave = () => {
          card.style.setProperty("--rx", "0deg");
          card.style.setProperty("--ry", "0deg");
          card.style.setProperty("--mx", "50%");
          card.style.setProperty("--my", "50%");
        };

        card.addEventListener("mousemove", onMove);
        card.addEventListener("mouseleave", onLeave);
        cleanups.push(() => {
          card.removeEventListener("mousemove", onMove);
          card.removeEventListener("mouseleave", onLeave);
        });
      });
    }

    const parallaxTargets = Array.from(
      root.querySelectorAll<HTMLElement>(".grid-pattern, .fx-float, section .absolute.pointer-events-none")
    );

    if (!reduceMotion && parallaxTargets.length > 0) {
      let ticking = false;
      const speeds = parallaxTargets.map((_, index) => 0.01 + (index % 5) * 0.015);

      const runParallax = () => {
        const scrollY = window.scrollY;
        parallaxTargets.forEach((el, index) => {
          const speed = speeds[index];
          const shiftY = Math.round(scrollY * speed);
          el.style.transform = `translate3d(0, ${shiftY}px, 0)`;
          el.style.willChange = "transform";
        });
        ticking = false;
      };

      const onScroll = () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(runParallax);
        }
      };

      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
      cleanups.push(() => window.removeEventListener("scroll", onScroll));
    }

    return () => {
      cleanups.forEach((cleanup) => cleanup());
    };
  }, []);

  return null;
}
