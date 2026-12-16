"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import BlurImage from "@/components/BlurImage";
import { motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Coffee, Croissant, UtensilsCrossed } from "lucide-react";
import { CafeSettings } from "@/lib/types";
import { getCafeSettings } from "@/lib/data/store";
import { getCafeLiveStatus } from "@/lib/opening-hours";

export interface HeroCollagePhoto {
  src: string;
  label: string;
  href: string;
}

interface VindesCoffeeHeroProps {
  initialSettings: Partial<CafeSettings>;
  backdropImage: string;
  collagePhotos: HeroCollagePhoto[];
}

const STICKER_SPRING = {
  type: "spring" as const,
  stiffness: 340,
  damping: 22,
};

export default function VindesCoffeeHero({
  initialSettings,
  backdropImage,
  collagePhotos,
}: VindesCoffeeHeroProps) {
  const stageRef = useRef<HTMLElement | null>(null);
  const backdropScrollRef = useRef<HTMLDivElement | null>(null);
  const stickersScrollRef = useRef<HTMLDivElement | null>(null);
  const centerScrollRef = useRef<HTMLDivElement | null>(null);
  const [settings, setSettings] = useState<Partial<CafeSettings>>(initialSettings);

  // Sync live opening status
  useEffect(() => {
    const refresh = async () => {
      const live = await getCafeSettings();
      if (live) setSettings(live);
    };

    const handleUpdate = (e?: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent?.detail) {
        setSettings(customEvent.detail);
      } else {
        refresh();
      }
    };

    window.addEventListener("mene_settings_updated", handleUpdate);
    const interval = setInterval(refresh, 30000);
    return () => {
      window.removeEventListener("mene_settings_updated", handleUpdate);
      clearInterval(interval);
    };
  }, []);

  // GSAP ScrollTrigger — Scrubbed scroll parallax as user scrolls past Hero
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        if (backdropScrollRef.current) {
          gsap.to(backdropScrollRef.current, {
            yPercent: 14,
            ease: "none",
            scrollTrigger: {
              trigger: stage,
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
            },
          });
        }

        if (stickersScrollRef.current) {
          gsap.to(stickersScrollRef.current, {
            y: -44,
            ease: "none",
            scrollTrigger: {
              trigger: stage,
              start: "top top",
              end: "bottom top",
              scrub: 0.5,
            },
          });
        }

        if (centerScrollRef.current) {
          gsap.to(centerScrollRef.current, {
            y: -26,
            opacity: 0.25,
            ease: "none",
            scrollTrigger: {
              trigger: stage,
              start: "top top",
              end: "bottom top",
              scrub: 0.5,
            },
          });
        }
      }, stage);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  // Zero-re-render 60fps multi-depth cursor parallax driven by CSS variables (--px, --py)
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      el.style.setProperty("--px", "0px");
      el.style.setProperty("--py", "0px");
      return;
    }

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let pointerActive = false;
    let rafId = 0;
    const startTime = performance.now();

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = el.getBoundingClientRect();
      const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const normY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetX = Math.max(-1, Math.min(1, normX)) * 84;
      targetY = Math.max(-1, Math.min(1, normY)) * 56;
      pointerActive = true;
    };

    const handlePointerLeave = () => {
      pointerActive = false;
      targetX = 0;
      targetY = 0;
    };

    const tick = (now: number) => {
      if (!pointerActive) {
        const t = (now - startTime) * 0.00055;
        targetX = Math.sin(t) * 14;
        targetY = Math.cos(t * 0.85) * 9;
      }

      currentX += (targetX - currentX) * 0.085;
      currentY += (targetY - currentY) * 0.085;

      el.style.setProperty("--px", `${currentX.toFixed(2)}px`);
      el.style.setProperty("--py", `${currentY.toFixed(2)}px`);
      rafId = window.requestAnimationFrame(tick);
    };

    el.addEventListener("pointermove", handlePointerMove, { passive: true });
    el.addEventListener("pointerleave", handlePointerLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      el.removeEventListener("pointermove", handlePointerMove);
      el.removeEventListener("pointerleave", handlePointerLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const live = getCafeLiveStatus(settings);
  const brandName = settings.name || "Mene Ngopi";
  const tagline = settings.tagline || "Coffee / Steak / Noodle";

  const photos: HeroCollagePhoto[] = [0, 1, 2, 3].map((idx) => {
    const item = collagePhotos[idx];
    if (item) return item;
    return {
      src: backdropImage,
      label:
        idx === 0
          ? "KOPI GULA AREN"
          : idx === 1
            ? "MENE BAKEHOUSE"
            : idx === 2
              ? "STEAK & BAKMIE"
              : "RUANG MENE",
      href: idx === 1 ? "/menu?type=pastry" : "/menu",
    };
  });

  const depthStyle = (depth: number): React.CSSProperties => ({
    transform: `translate3d(calc(var(--px, 0px) * ${depth}), calc(var(--py, 0px) * ${depth}), 0)`,
    willChange: "transform",
  });

  return (
    <section
      ref={stageRef}
      aria-label={`Hero ${brandName}`}
      className="relative w-full h-[68vh] min-h-[480px] max-h-[680px] sm:h-[70vh] sm:min-h-[540px] bg-[#111111] overflow-hidden select-none border-b border-ink"
    >
      {/* LAYER 0 (depth -0.08): Oversized Xerox Halftone Backdrop */}
      <div ref={backdropScrollRef} className="absolute inset-0 pointer-events-none">
        <div style={depthStyle(-0.08)} className="absolute inset-[-12%]">
          <BlurImage
            src={backdropImage}
            alt=""
            fill
            priority
            sizes="115vw"
            className="object-cover grayscale contrast-[1.55] brightness-[0.34]"
          />
          <div className="absolute inset-0 zine-halftone opacity-75" />
          <div className="absolute inset-0 bg-[#0d0d0d]/55" />
        </div>
      </div>

      {/* LAYER 1 (depth +0.14 to +0.20): Tilted Xerox Photo Cutouts */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Top-Left Cutout */}
        <div
          style={depthStyle(0.14)}
          className="absolute -left-6 -top-4 sm:left-[3%] sm:top-[6%] lg:left-[5%] lg:top-[7%] w-[150px] sm:w-[210px] lg:w-[250px] pointer-events-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotate: -13 }}
            animate={{ opacity: 1, scale: 1, rotate: -7 }}
            whileHover={{ rotate: -2, scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ ...STICKER_SPRING, delay: 0.08 }}
          >
            <Link
              href={photos[0].href}
              className="group block bg-[#f4f4f2] p-1.5 pb-5 sm:p-2 sm:pb-6 border-2 border-[#0a0a0a] shadow-[5px_5px_0px_#000000]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#171717]">
                <BlurImage
                  src={photos[0].src}
                  alt={photos[0].label}
                  fill
                  priority
                  sizes="(max-width: 640px) 160px, 250px"
                  className="object-cover grayscale contrast-[1.35] brightness-[0.9] group-hover:grayscale-0 group-hover:contrast-100 transition-all duration-300"
                />
                <div className="absolute inset-0 zine-halftone-dark opacity-45 group-hover:opacity-0 transition-opacity" />
              </div>
              <span className="block mt-1.5 font-mono text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-[#171717] truncate">
                01 · {photos[0].label}
              </span>
            </Link>
          </motion.div>
        </div>

        {/* Top-Right Cutout */}
        <div
          style={depthStyle(0.18)}
          className="hidden md:block absolute right-[4%] top-[6%] lg:right-[6%] lg:top-[8%] w-[205px] lg:w-[240px] pointer-events-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotate: 12 }}
            animate={{ opacity: 1, scale: 1, rotate: 6 }}
            whileHover={{ rotate: 1, scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ ...STICKER_SPRING, delay: 0.14 }}
          >
            <Link
              href={photos[1].href}
              className="group block bg-[#f4f4f2] p-2 pb-6 border-2 border-[#0a0a0a] shadow-[5px_5px_0px_#000000]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#171717]">
                <BlurImage
                  src={photos[1].src}
                  alt={photos[1].label}
                  fill
                  sizes="240px"
                  className="object-cover grayscale contrast-[1.35] brightness-[0.9] group-hover:grayscale-0 group-hover:contrast-100 transition-all duration-300"
                />
                <div className="absolute inset-0 zine-halftone-dark opacity-45 group-hover:opacity-0 transition-opacity" />
              </div>
              <span className="block mt-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#171717] truncate">
                02 · {photos[1].label}
              </span>
            </Link>
          </motion.div>
        </div>

        {/* Bottom-Left Cutout */}
        <div
          style={depthStyle(0.2)}
          className="hidden md:block absolute left-[5%] -bottom-6 lg:left-[8%] lg:-bottom-4 w-[210px] lg:w-[245px] pointer-events-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotate: 10 }}
            animate={{ opacity: 1, scale: 1, rotate: 5 }}
            whileHover={{ rotate: 1, scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ ...STICKER_SPRING, delay: 0.2 }}
          >
            <Link
              href={photos[2].href}
              className="group block bg-[#f4f4f2] p-2 pb-6 border-2 border-[#0a0a0a] shadow-[5px_5px_0px_#000000]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#171717]">
                <BlurImage
                  src={photos[2].src}
                  alt={photos[2].label}
                  fill
                  sizes="245px"
                  className="object-cover grayscale contrast-[1.35] brightness-[0.9] group-hover:grayscale-0 group-hover:contrast-100 transition-all duration-300"
                />
                <div className="absolute inset-0 zine-halftone-dark opacity-45 group-hover:opacity-0 transition-opacity" />
              </div>
              <span className="block mt-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#171717] truncate">
                03 · {photos[2].label}
              </span>
            </Link>
          </motion.div>
        </div>

        {/* Bottom-Right Cutout */}
        <div
          style={depthStyle(0.16)}
          className="absolute -right-5 -bottom-5 sm:right-[4%] sm:-bottom-4 lg:right-[7%] lg:-bottom-3 w-[155px] sm:w-[210px] lg:w-[250px] pointer-events-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotate: -12 }}
            animate={{ opacity: 1, scale: 1, rotate: -6 }}
            whileHover={{ rotate: -1, scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ ...STICKER_SPRING, delay: 0.24 }}
          >
            <Link
              href={photos[3].href}
              className="group block bg-[#f4f4f2] p-1.5 pb-5 sm:p-2 sm:pb-6 border-2 border-[#0a0a0a] shadow-[5px_5px_0px_#000000]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#171717]">
                <BlurImage
                  src={photos[3].src}
                  alt={photos[3].label}
                  fill
                  sizes="(max-width: 640px) 160px, 250px"
                  className="object-cover grayscale contrast-[1.35] brightness-[0.9] group-hover:grayscale-0 group-hover:contrast-100 transition-all duration-300"
                />
                <div className="absolute inset-0 zine-halftone-dark opacity-45 group-hover:opacity-0 transition-opacity" />
              </div>
              <span className="block mt-1.5 font-mono text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-[#171717] truncate">
                04 · {photos[3].label}
              </span>
            </Link>
          </motion.div>
        </div>
      </div>

      {/* LAYER 2 (depth +0.28): Graphic Zine Stamps */}
      <div
        style={depthStyle(0.28)}
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
      >
        <motion.svg
          viewBox="0 0 200 200"
          animate={{ rotate: 360 }}
          transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
          className="hidden sm:block absolute left-[25%] top-[10%] w-36 h-36 text-white/[0.11]"
        >
          <circle
            cx="100"
            cy="100"
            r="84"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeDasharray="8 6"
          />
          <circle
            cx="100"
            cy="100"
            r="68"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <text
            x="100"
            y="104"
            textAnchor="middle"
            fill="currentColor"
            fontSize="11"
            fontFamily="monospace"
            letterSpacing="3"
          >
            DAILY BREW
          </text>
        </motion.svg>

        <div className="hidden lg:flex items-center gap-3 absolute right-4 top-1/2 -translate-y-1/2 -rotate-90 origin-right font-mono text-[10px] tracking-[0.22em] text-white/35 uppercase">
          <span>CILEDUG · CIREBON</span>
          <span>///</span>
          <span>MENE NGOPI</span>
        </div>
      </div>

      {/* LAYER 3 (depth +0.44 to +0.52): Floating Interactive Zine Stickers */}
      <div
        ref={stickersScrollRef}
        className="absolute inset-0 pointer-events-none z-20"
      >
        {/* Sticker 1: NGOPI DULU BANG? */}
        <div
          style={depthStyle(0.48)}
          className="absolute right-3 top-4 sm:left-[23%] sm:right-auto sm:top-[14%] lg:left-[26%] lg:top-[13%] pointer-events-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.78, rotate: -12 }}
            animate={{ opacity: 1, scale: 1, rotate: -5 }}
            whileHover={{ scale: 1.08, rotate: 0 }}
            whileTap={{ scale: 0.94 }}
            transition={{ ...STICKER_SPRING, delay: 0.16 }}
          >
            <Link
              href="/menu?type=beverage"
              className="inline-flex items-center gap-1.5 bg-[#111111] text-white px-3 py-1.5 sm:px-3.5 sm:py-2 border-2 border-white shadow-[4px_4px_0px_#ffffff]"
            >
              <Coffee className="w-3.5 h-3.5 shrink-0" />
              <span className="font-mono text-[11px] sm:text-xs font-bold uppercase tracking-wider whitespace-nowrap">
                NGOPI DULU BANG?
              </span>
            </Link>
          </motion.div>
        </div>

        {/* Sticker 2: #MENE.BAKEHOUSE */}
        <div
          style={depthStyle(0.52)}
          className="absolute left-3 bottom-5 sm:left-auto sm:right-[21%] sm:bottom-auto sm:top-[19%] lg:right-[24%] lg:top-[16%] pointer-events-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.78, rotate: 10 }}
            animate={{ opacity: 1, scale: 1, rotate: 3 }}
            whileHover={{ scale: 1.08, rotate: 0 }}
            whileTap={{ scale: 0.94 }}
            transition={{ ...STICKER_SPRING, delay: 0.22 }}
          >
            <Link
              href="/menu?type=pastry"
              className="zine-torn inline-flex items-center gap-1.5 bg-[#fafafa] text-[#111111] px-3.5 py-2 sm:px-4 sm:py-2"
            >
              <Croissant className="w-3.5 h-3.5 shrink-0" />
              <span className="font-mono text-[11px] sm:text-xs font-bold uppercase tracking-wider whitespace-nowrap">
                #MENE.BAKEHOUSE
              </span>
            </Link>
          </motion.div>
        </div>

        {/* Sticker 3: Live Open/Close Status */}
        <div
          style={depthStyle(0.44)}
          className="hidden sm:block absolute left-[24%] bottom-[12%] lg:left-[28%] lg:bottom-[13%] pointer-events-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.82, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: -2 }}
            whileHover={{ scale: 1.07, rotate: 0 }}
            whileTap={{ scale: 0.95 }}
            transition={{ ...STICKER_SPRING, delay: 0.28 }}
          >
            <Link
              href="/lokasi"
              className="inline-flex items-center gap-2 bg-[#fafafa] text-[#111111] px-3 py-1.5 border-2 border-[#0a0a0a] shadow-[4px_4px_0px_#000000]"
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  live.isOpen ? "bg-[#111111]" : "bg-[#a1a1aa]"
                }`}
              />
              <span className="font-mono text-[11px] font-bold uppercase tracking-wide whitespace-nowrap">
                {live.statusText} · {live.subtext}
              </span>
            </Link>
          </motion.div>
        </div>

        {/* Sticker 4: STEAK & BAKMIE */}
        <div
          style={depthStyle(0.5)}
          className="hidden md:block absolute right-[22%] bottom-[13%] lg:right-[25%] lg:bottom-[14%] pointer-events-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotate: 10 }}
            animate={{ opacity: 1, scale: 1, rotate: 4 }}
            whileHover={{ scale: 1.08, rotate: 0 }}
            whileTap={{ scale: 0.94 }}
            transition={{ ...STICKER_SPRING, delay: 0.32 }}
          >
            <Link
              href="/menu?type=food"
              className="inline-flex items-center gap-1.5 bg-[#111111] text-white px-3.5 py-1.5 border-2 border-white shadow-[4px_4px_0px_#000000]"
            >
              <UtensilsCrossed className="w-3.5 h-3.5 shrink-0" />
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                STEAK &amp; BAKMIE
              </span>
            </Link>
          </motion.div>
        </div>

        {/* Sticker 5: #MENE.NGOPI */}
        <div
          style={depthStyle(0.46)}
          className="hidden lg:block absolute left-[13%] top-[47%] pointer-events-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotate: -14 }}
            animate={{ opacity: 1, scale: 1, rotate: -8 }}
            whileHover={{ scale: 1.08, rotate: 0 }}
            whileTap={{ scale: 0.94 }}
            transition={{ ...STICKER_SPRING, delay: 0.36 }}
          >
            <Link
              href="/tentang"
              className="zine-torn inline-flex items-center bg-[#fafafa] text-[#111111] px-3.5 py-1.5"
            >
              <span className="font-mono text-xs font-bold uppercase tracking-wider whitespace-nowrap">
                #MENE.NGOPI
              </span>
            </Link>
          </motion.div>
        </div>
      </div>

      {/* LAYER 4 (depth 0): Locked Pure-White Centerpiece Logo + Compact Pill CTA */}
      <div
        ref={centerScrollRef}
        className="relative z-30 h-full w-full flex flex-col items-center justify-center px-6 text-center pointer-events-none"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className="flex flex-col items-center space-y-5 max-w-md"
        >
          <h1 className="sr-only">
            {brandName} &amp; Mene Bakehouse — {tagline}
          </h1>

          <div className="relative w-[220px] h-[64px] sm:w-[320px] sm:h-[92px] md:w-[390px] md:h-[112px] drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)]">
            <Image
              src="/images/mene-brand-logo-white.png"
              alt={brandName}
              fill
              priority
              sizes="(max-width: 640px) 220px, (max-width: 768px) 320px, 390px"
              className="object-contain"
            />
          </div>

          <p className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.22em] text-white/85 bg-black/65 px-3 py-1 border border-white/20">
            {tagline} · Ciledug
          </p>

          <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5 pointer-events-auto">
            <motion.div whileHover={{ y: -2, scale: 1.03 }} whileTap={{ scale: 0.96 }}>
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-white text-[#171717] font-ui text-sm font-semibold border-2 border-[#0a0a0a] shadow-[3px_3px_0px_#000000] hover:bg-[#f2f2f2] transition-colors"
              >
                <span>Buka Menu Digital</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              className="sm:hidden"
            >
              <Link
                href="/lokasi"
                className="inline-flex items-center gap-1.5 h-11 px-4 rounded-full bg-black/75 text-white font-ui text-xs font-medium border border-white/30 hover:bg-black transition-colors"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    live.isOpen ? "bg-white" : "bg-white/40"
                  }`}
                />
                <span>{live.isOpen ? "Buka" : "Lokasi"}</span>
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
