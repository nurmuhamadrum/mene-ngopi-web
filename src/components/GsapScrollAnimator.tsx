"use client";

import { useEffect, useRef, ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface GsapScrollAnimatorProps {
  children: ReactNode;
  className?: string;
}

/**
 * Reusable GSAP + ScrollTrigger choreography wrapper.
 * Add declarative `data-gsap` attributes inside any server or client page:
 * - data-gsap="heading"       : crisp editorial heading rise on scroll
 * - data-gsap="fade-up"       : soft fade + slide reveal on scroll
 * - data-gsap="stagger-group" : staggers nested [data-gsap="stagger-item"] elements
 * - data-gsap="line"          : draws hairline divider from left to right
 * - data-gsap="parallax-media": subtle scrubbed vertical parallax inside overflow-hidden frame
 * - data-gsap="counter"       : animated numeric roll-up (uses data-target & optional data-suffix)
 */
export default function GsapScrollAnimator({
  children,
  className,
}: GsapScrollAnimatorProps) {
  const scopeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = scopeRef.current;
    if (!root) return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        // 1. Headings
        gsap.utils.toArray<HTMLElement>('[data-gsap="heading"]').forEach((el) => {
          gsap.from(el, {
            y: 26,
            opacity: 0,
            duration: 0.72,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              once: true,
            },
          });
        });

        // 2. Fade-up blocks
        gsap.utils.toArray<HTMLElement>('[data-gsap="fade-up"]').forEach((el) => {
          gsap.from(el, {
            y: 22,
            opacity: 0,
            duration: 0.66,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              once: true,
            },
          });
        });

        // 3. Staggered card/tile groups
        gsap.utils
          .toArray<HTMLElement>('[data-gsap="stagger-group"]')
          .forEach((group) => {
            const items = group.querySelectorAll<HTMLElement>(
              '[data-gsap="stagger-item"]'
            );
            if (!items.length) return;

            gsap.from(items, {
              y: 24,
              opacity: 0,
              scale: 0.985,
              duration: 0.62,
              stagger: 0.07,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: group,
                start: "top 86%",
                once: true,
              },
            });
          });

        // 4. Hairline draw-in rules
        gsap.utils.toArray<HTMLElement>('[data-gsap="line"]').forEach((line) => {
          gsap.from(line, {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 0.85,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: line,
              start: "top 92%",
              once: true,
            },
          });
        });

        // 5. Subtle scrubbed media parallax
        gsap.utils
          .toArray<HTMLElement>('[data-gsap="parallax-media"]')
          .forEach((media) => {
            gsap.fromTo(
              media,
              { yPercent: -5, scale: 1.08 },
              {
                yPercent: 5,
                scale: 1.08,
                ease: "none",
                scrollTrigger: {
                  trigger: media.parentElement || media,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.7,
                },
              }
            );
          });

        // 6. Scroll-triggered numeric counters
        gsap.utils.toArray<HTMLElement>('[data-gsap="counter"]').forEach((el) => {
          const target = Number(el.dataset.target || "0");
          const suffix = el.dataset.suffix || "";
          if (!Number.isFinite(target) || target <= 0) return;

          const state = { val: 0 };
          gsap.to(state, {
            val: target,
            duration: 1.1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              once: true,
            },
            onUpdate: () => {
              el.textContent = `${Math.round(state.val)}${suffix}`;
            },
          });
        });
      }, root);

      return () => ctx.revert();
    });

    // Refresh measurements once layout stabilizes
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 250);

    return () => {
      window.clearTimeout(refreshTimer);
      mm.revert();
    };
  }, []);

  return (
    <div ref={scopeRef} className={className}>
      {children}
    </div>
  );
}
