"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Cleanup = () => void;

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Characters used for the text-scramble decode effect */
const SCRAMBLE_CHARS = "!<>-_\\/[]{}—=+*^?#_01";

function scrambleText(el: HTMLElement, finalText: string, duration: number): void {
  let frame = 0;
  const totalFrames = Math.ceil(duration / 30);
  const queue = finalText.split("").map((char) => ({
    char,
    start: Math.floor(Math.random() * (totalFrames * 0.6)),
    end: Math.floor(Math.random() * (totalFrames * 0.4)) + totalFrames * 0.6,
  }));

  const tick = () => {
    let output = "";
    let complete = 0;

    queue.forEach(({ char, start, end }) => {
      if (frame >= end) {
        complete++;
        output += char;
      } else if (frame >= start) {
        output += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
      } else {
        output += " ";
      }
    });

    el.textContent = output;
    if (complete === queue.length) return;
    frame++;
    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
}

export function LandingEnhancements() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('main[data-landing="true"]');
    if (!root) return;

    const reduceMotion = prefersReducedMotion();
    const cleanups: Cleanup[] = [];
    const sections = Array.from(root.querySelectorAll<HTMLElement>("section"));

    // ── Section classes ──
    sections.forEach((section) => section.classList.add("fx-section"));

    // ── Reveal targets ──
    const revealTargets = Array.from(
      root.querySelectorAll<HTMLElement>(
        "section h1, section h2, section h3, section p, section li, section .card-shadow, section [class*='rounded-xl'], section [class*='rounded-2xl']"
      )
    );

    revealTargets.forEach((el) => el.classList.add("fx-reveal"));

    root.querySelectorAll<HTMLElement>("section h1, section h2").forEach((el) => {
      el.classList.add("fx-heading-reveal");
    });

    // ── Nav scroll effect ──
    const nav = document.querySelector<HTMLElement>("header.fixed.top-0");
    if (nav) {
      const onScroll = () => {
        nav.classList.toggle("fx-nav-scrolled", window.scrollY > 20);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      cleanups.push(() => window.removeEventListener("scroll", onScroll));
    }

    // ── Ripple on clickables ──
    const clickableTargets = Array.from(root.querySelectorAll<HTMLElement>("a, button"));
    clickableTargets.forEach((el) => el.classList.add("fx-hoverable", "fx-ripple-host"));

    const onClick = (event: MouseEvent) => {
      if (reduceMotion) return;
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(".fx-ripple-host");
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

    // ── Intersection observer for reveals ──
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

    // ── Interactive 3D cards + gradient border ──
    const cards = Array.from(
      root.querySelectorAll<HTMLElement>(
        "section .card-shadow, section [class*='rounded-xl'][class*='border']"
      )
    );

    cards.forEach((card) => card.classList.add("fx-interactive-card", "fx-gradient-border"));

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

    // ── Parallax via GSAP ScrollTrigger ──
    if (!reduceMotion) {
      const parallaxTargets = Array.from(
        root.querySelectorAll<HTMLElement>(".grid-pattern, .fx-float, section .absolute.pointer-events-none")
      );

      parallaxTargets.forEach((el, index) => {
        const speed = 15 + (index % 5) * 20;
        gsap.to(el, {
          y: speed,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });
      });
    }

    // ── GSAP scroll-triggered section animations ──
    if (!reduceMotion) {
      sections.forEach((section) => {
        // Animate headings with GSAP for extra smoothness
        const headings = section.querySelectorAll<HTMLElement>("h2, h3");
        headings.forEach((heading) => {
          gsap.fromTo(
            heading,
            { opacity: 0, y: 30, scale: 0.98 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.9,
              ease: "power3.out",
              scrollTrigger: {
                trigger: heading,
                start: "top 85%",
                toggleActions: "play none none none",
              },
            }
          );
        });

        // Animate paragraphs
        const paragraphs = section.querySelectorAll<HTMLElement>("p");
        paragraphs.forEach((p, i) => {
          gsap.fromTo(
            p,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.7,
              delay: i * 0.08,
              ease: "power2.out",
              scrollTrigger: {
                trigger: p,
                start: "top 88%",
                toggleActions: "play none none none",
              },
            }
          );
        });
      });
    }

    // ── Cursor spotlight glow ──
    if (!reduceMotion) {
      const glow = document.createElement("div");
      glow.className = "fx-cursor-glow";
      glow.style.opacity = "0";
      document.body.appendChild(glow);

      let glowRaf = 0;
      const onMouseMove = (e: MouseEvent) => {
        if (glowRaf) return;
        glowRaf = requestAnimationFrame(() => {
          glow.style.left = `${e.clientX}px`;
          glow.style.top = `${e.clientY}px`;
          glow.style.opacity = "1";
          glowRaf = 0;
        });
      };

      const onMouseLeave = () => {
        glow.style.opacity = "0";
      };

      document.addEventListener("mousemove", onMouseMove, { passive: true });
      document.addEventListener("mouseleave", onMouseLeave);
      cleanups.push(() => {
        document.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("mouseleave", onMouseLeave);
        glow.remove();
      });
    }

    // ── Scroll progress bar ──
    if (!reduceMotion) {
      const progressBar = document.createElement("div");
      progressBar.className = "fx-scroll-progress";
      document.body.appendChild(progressBar);

      const updateProgress = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? scrollTop / docHeight : 0;
        progressBar.style.transform = `scaleX(${progress})`;
      };

      window.addEventListener("scroll", updateProgress, { passive: true });
      updateProgress();
      cleanups.push(() => {
        window.removeEventListener("scroll", updateProgress);
        progressBar.remove();
      });
    }

    // ── Text scramble on section labels ──
    if (!reduceMotion) {
      const labels = Array.from(
        root.querySelectorAll<HTMLElement>("section .font-mono.text-primary")
      );

      const scrambleObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const el = entry.target as HTMLElement;
              const text = el.textContent || "";
              el.classList.add("fx-scramble");
              scrambleText(el, text, 800);
              scrambleObserver.unobserve(el);
            }
          });
        },
        { threshold: 0.5 }
      );

      labels.forEach((label) => scrambleObserver.observe(label));
      cleanups.push(() => scrambleObserver.disconnect());
    }

    // ── Magnetic buttons + glow pulse ──
    if (!reduceMotion) {
      const magneticTargets = Array.from(
        root.querySelectorAll<HTMLElement>(
          "a.inline-flex, a.bg-foreground, a.bg-background, button.bg-foreground"
        )
      );

      magneticTargets.forEach((el) => {
        el.classList.add("fx-magnetic", "fx-glow-pulse");

        const onMove = (e: MouseEvent) => {
          const rect = el.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = (e.clientX - cx) * 0.15;
          const dy = (e.clientY - cy) * 0.15;
          el.style.transform = `translate(${dx}px, ${dy}px)`;
        };

        const onLeave = () => {
          el.style.transform = "translate(0, 0)";
        };

        el.addEventListener("mousemove", onMove);
        el.addEventListener("mouseleave", onLeave);
        cleanups.push(() => {
          el.removeEventListener("mousemove", onMove);
          el.removeEventListener("mouseleave", onLeave);
        });
      });
    }

    // ── Stagger grids ──
    const grids = Array.from(
      root.querySelectorAll<HTMLElement>(
        "section .grid"
      )
    );

    grids.forEach((grid) => grid.classList.add("fx-stagger"));

    if (!reduceMotion) {
      const staggerObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in-view");
              staggerObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -5% 0px" }
      );

      grids.forEach((grid) => staggerObserver.observe(grid));
      cleanups.push(() => staggerObserver.disconnect());
    } else {
      grids.forEach((g) => g.classList.add("is-in-view"));
    }

    // ── Cleanup ──
    return () => {
      cleanups.forEach((cleanup) => cleanup());
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  return null;
}
