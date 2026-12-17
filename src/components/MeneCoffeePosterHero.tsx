"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useAnimationFrame, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowRight, Croissant } from "lucide-react";
import { CafeSettings } from "@/lib/types";
import { getCafeSettings } from "@/lib/data/store";
import { getCafeLiveStatus } from "@/lib/opening-hours";
import {
  croissantBands,
  sampleCubicPath,
  steamRibbonPath,
  type Cubic,
  type RibbonOptions,
} from "@/lib/hero-illustration";

interface MeneCoffeePosterHeroProps {
  initialSettings: Partial<CafeSettings>;
}

const ESPRESSO = "#241610";
const CREAM = "#F5E9D3";

/* ── Coffee surface (cup seen from above) ─────────────────────────── */
const COFFEE = { cx: 410, cy: 326, rx: 120, ry: 94 };

// Deterministic micro-foam bubbles hugging the crema rim (no Math.random → no hydration mismatch)
const RIM_BUBBLES = Array.from({ length: 72 }, (_, i) => {
  const t = (i / 72) * Math.PI * 2;
  const ring = 0.88 + Math.sin(i * 3.7) * 0.05;
  return {
    i,
    x: +(COFFEE.cx + Math.cos(t) * COFFEE.rx * ring).toFixed(2),
    y: +(COFFEE.cy + Math.sin(t) * COFFEE.ry * ring).toFixed(2),
    r: +(1.2 + Math.abs(Math.sin(i * 2.3)) * 2.2).toFixed(2),
    light: i % 3 !== 0,
  };
}).filter(({ i }) => i < 20 || i > 31); // leave the lower-left rim calmer, like a real pour

const INNER_BUBBLES = Array.from({ length: 22 }, (_, i) => {
  const t = (i / 22) * Math.PI * 2 + 0.4;
  const ring = 0.7 + Math.sin(i * 5.1) * 0.08;
  return {
    i,
    x: +(COFFEE.cx + Math.cos(t) * COFFEE.rx * ring).toFixed(2),
    y: +(COFFEE.cy + Math.sin(t) * COFFEE.ry * ring).toFixed(2),
    r: +(0.8 + Math.abs(Math.sin(i * 1.7)) * 1.2).toFixed(2),
  };
}).filter(({ i }) => i % 4 !== 1);

/* ── Croissant: seven laminated bands (see src/lib/hero-illustration.ts) ── */
const CROISSANT = croissantBands();

/* ── Steam ribbons: centrelines run bottom → top ──────────────────────── */
type SteamDef = {
  id: string;
  segments: Cubic[];
  /** wave cycles per second */
  speed: number;
  ribbon: RibbonOptions;
};

const CUP_STEAM: SteamDef[] = [
  {
    id: "steam-tall",
    segments: [
      [[398, 302], [378, 255], [430, 225], [412, 180]],
      [[412, 180], [396, 140], [360, 120], [378, 70]],
      [[378, 70], [390, 38], [420, 30], [404, -6]],
    ],
    speed: 0.22,
    ribbon: { phase: 0, amplitude: 10, waveCount: 1.3, maxWidth: 12 },
  },
  {
    id: "steam-short",
    segments: [
      [[446, 300], [432, 262], [474, 240], [462, 200]],
      [[462, 200], [452, 168], [430, 150], [448, 112]],
      [[448, 112], [458, 92], [478, 88], [474, 62]],
    ],
    speed: 0.27,
    ribbon: { phase: 0.37, amplitude: 8, waveCount: 1.1, maxWidth: 10 },
  },
];

// Local to the croissant group (translate 250 490)
const CROISSANT_STEAM: SteamDef = {
  id: "steam-croissant",
  segments: [
    [[2, -24], [-8, -44], [12, -56], [2, -76]],
    [[2, -76], [-6, -90], [6, -100], [10, -114]],
  ],
  speed: 0.3,
  ribbon: { phase: 0.6, amplitude: 4, waveCount: 1, maxWidth: 5.5, tipWidth: 0.4 },
};

const ALL_STEAM = [...CUP_STEAM, CROISSANT_STEAM];
const STEAM_SAMPLES = ALL_STEAM.map((s) => sampleCubicPath(s.segments, 20));
const INITIAL_STEAM_D = ALL_STEAM.map((s, i) => steamRibbonPath(STEAM_SAMPLES[i], s.ribbon));

export default function MeneCoffeePosterHero({
  initialSettings,
}: MeneCoffeePosterHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const beanRef = useRef<SVGSVGElement | null>(null);
  const botanicalRef = useRef<SVGSVGElement | null>(null);
  const watermarkRef = useRef<HTMLDivElement | null>(null);
  const artworkRef = useRef<HTMLDivElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);

  const [settings, setSettings] = useState<Partial<CafeSettings>>(initialSettings);
  const [isCupHovered, setIsCupHovered] = useState(false);
  const steamRefs = useRef<(SVGPathElement | null)[]>([]);
  const phasesRef = useRef<number[]>(ALL_STEAM.map((s) => s.ribbon.phase));
  const speedRef = useRef(1);
  const hoverRef = useRef(false);
  const visibleRef = useRef(true);
  const shouldReduceMotion = useReducedMotion();

  // Live opening hours sync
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

  // Pause the steam loop while the hero is off-screen
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;
    });
    io.observe(section);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    hoverRef.current = isCupHovered;
  }, [isCupHovered]);

  // Steam: advance each ribbon's wave phase every frame so the curls flow upward.
  // Hovering the cup eases the cup steam up to 1.6× speed without any jump.
  useAnimationFrame((_, delta) => {
    if (shouldReduceMotion || !visibleRef.current) return;
    const dt = Math.min(delta, 64) / 1000;
    const target = hoverRef.current ? 1.6 : 1;
    speedRef.current += (target - speedRef.current) * Math.min(1, dt * 3);

    ALL_STEAM.forEach((s, i) => {
      const el = steamRefs.current[i];
      if (!el) return;
      const boost = i < CUP_STEAM.length ? speedRef.current : 1;
      phasesRef.current[i] += dt * s.speed * boost;
      const phase = phasesRef.current[i];
      el.setAttribute("d", steamRibbonPath(STEAM_SAMPLES[i], { ...s.ribbon, phase }));
      el.style.opacity = (0.86 + 0.14 * Math.sin(phase * Math.PI)).toFixed(3);
    });
  });

  // GSAP ScrollTrigger — scrubbed parallax for the giant bean, artwork & copy
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const scrub = (target: Element | null, vars: gsap.TweenVars, amount: number) => {
          if (!target) return;
          gsap.to(target, {
            ...vars,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom top",
              scrub: amount,
            },
          });
        };

        scrub(beanRef.current, { yPercent: 10, rotation: 4 }, 0.7);
        scrub(botanicalRef.current, { yPercent: 6 }, 0.75);
        scrub(watermarkRef.current, { xPercent: -4, yPercent: 8 }, 0.8);
        scrub(artworkRef.current, { y: -40 }, 0.55);
        scrub(copyRef.current, { y: -20 }, 0.6);
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const live = getCafeLiveStatus(settings);

  return (
    <section
      ref={sectionRef}
      aria-label="Hero Mene Ngopi & Mene Bakehouse"
      className="relative isolate overflow-hidden bg-mene-terracotta text-mene-cream-ink min-h-[calc(100svh-4rem)] lg:h-[calc(100svh-4rem)] lg:min-h-[600px] flex flex-col justify-between"
    >
      {/* Risograph paper grain — dark fibres */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.3] mix-blend-multiply"
        aria-hidden="true"
      >
        <filter id="mh-grain-dark">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#mh-grain-dark)" />
      </svg>

      {/* Risograph paper grain — light speckles */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.16] mix-blend-screen"
        aria-hidden="true"
      >
        <filter id="mh-grain-light">
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="7" stitchTiles="stitch" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 0.92  0 0 0 0 0.82  3.4 0 0 0 -1.9"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#mh-grain-light)" />
      </svg>

      {/* Warm vignette + Diagonal Morning Sunlight Wash */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(122deg, rgba(245, 233, 211, 0.16) 0%, rgba(245, 233, 211, 0.06) 28%, transparent 56%, rgba(36, 22, 16, 0.24) 100%), radial-gradient(ellipse at 18% 22%, rgba(245, 233, 211, 0.12), transparent 55%), radial-gradient(ellipse at 50% 120%, rgba(92, 34, 8, 0.3), transparent 60%)",
        }}
      />

      {/* Soft Risograph Halftone Corner Screen */}
      <div
        className="absolute inset-0 pointer-events-none opacity-80"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(rgba(36, 22, 16, 0.16) 1.15px, transparent 1.15px)",
          backgroundSize: "9px 9px",
          maskImage:
            "linear-gradient(125deg, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.22) 48%, transparent 78%)",
          WebkitMaskImage:
            "linear-gradient(125deg, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.22) 48%, transparent 78%)",
        }}
      />

      {/* Oversized Faint Outline Watermark Typography ("MENE.") */}
      <div
        ref={watermarkRef}
        className="absolute -left-6 bottom-6 sm:bottom-3 pointer-events-none select-none overflow-hidden"
        aria-hidden="true"
      >
        <span
          className="font-poster font-black uppercase text-[132px] sm:text-[210px] lg:text-[260px] leading-none tracking-[-0.04em] text-transparent block"
          style={{ WebkitTextStroke: "1.5px rgba(245, 233, 211, 0.11)" }}
        >
          MENE.
        </span>
      </div>

      {/* Vintage Print Etching: Coffee Cup Stain Rings & Botanical Coffee Branch */}
      <svg
        ref={botanicalRef}
        viewBox="0 0 1200 650"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        {/* Espresso cup stain ring (upper-left) */}
        <g opacity="0.14" stroke={ESPRESSO} fill="none">
          <circle
            cx="118"
            cy="116"
            r="88"
            strokeWidth="5"
            strokeDasharray="140 16 95 12 180 18"
          />
          <circle
            cx="122"
            cy="119"
            r="83"
            strokeWidth="1.8"
            strokeDasharray="60 22 120 14"
          />
          <circle cx="115" cy="114" r="93" strokeWidth="1.2" opacity="0.55" />
        </g>

        {/* Secondary cup stain ring (lower center-left) */}
        <g opacity="0.11" stroke={ESPRESSO} fill="none">
          <circle
            cx="495"
            cy="525"
            r="74"
            strokeWidth="4"
            strokeDasharray="110 18 140 14"
          />
          <circle cx="499" cy="528" r="69" strokeWidth="1.5" />
        </g>

        {/* Hand-drawn botanical coffee branch, cherries & etched bean outlines */}
        <g
          opacity="0.15"
          stroke={ESPRESSO}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path
            d="M-24 440 C65 390, 145 360, 245 352 C320 346, 395 364, 465 340"
            strokeWidth="2.4"
          />
          <path
            d="M72 396 C62 346, 114 316, 152 332 C136 372, 102 394, 72 396 Z"
            strokeWidth="2"
          />
          <path d="M76 393 L144 338" strokeWidth="1.2" />
          <path
            d="M168 358 C184 306, 246 286, 286 306 C262 348, 214 364, 168 358 Z"
            strokeWidth="2"
          />
          <path d="M174 356 L276 311" strokeWidth="1.2" />
          <path
            d="M236 356 C256 402, 314 416, 356 392 C332 356, 282 344, 236 356 Z"
            strokeWidth="2"
          />
          <path d="M242 358 L346 388" strokeWidth="1.2" />
          <circle cx="152" cy="366" r="8" fill={ESPRESSO} opacity="0.55" />
          <circle cx="166" cy="378" r="7" fill={ESPRESSO} opacity="0.45" />
          <circle cx="308" cy="342" r="7.5" fill={ESPRESSO} opacity="0.5" />

          <g transform="translate(530 135) rotate(28)">
            <ellipse cx="0" cy="0" rx="22" ry="32" strokeWidth="2" />
            <path d="M0 -30 C-7 -10, 7 10, 0 30" strokeWidth="2" />
          </g>
          <g transform="translate(455 215) rotate(-18) scale(0.75)">
            <ellipse cx="0" cy="0" rx="22" ry="32" strokeWidth="2" />
            <path d="M0 -30 C-7 -10, 7 10, 0 30" strokeWidth="2" />
          </g>
        </g>
      </svg>

      {/* Editorial Poster Inset Hairline Frame + Corner Registration Marks */}
      <div
        className="absolute inset-3 sm:inset-5 border border-mene-cream-ink/20 rounded-xs pointer-events-none"
        aria-hidden="true"
      >
        <span className="absolute -top-[5px] -left-[5px] w-2.5 h-2.5 border-t border-l border-mene-cream-ink/55" />
        <span className="absolute -top-[5px] -right-[5px] w-2.5 h-2.5 border-t border-r border-mene-cream-ink/55" />
        <span className="absolute -bottom-[5px] -left-[5px] w-2.5 h-2.5 border-b border-l border-mene-cream-ink/55" />
        <span className="absolute -bottom-[5px] -right-[5px] w-2.5 h-2.5 border-b border-r border-mene-cream-ink/55" />
        <span className="hidden sm:block absolute top-3 right-4 font-mono text-[10px] tracking-[0.2em] uppercase text-mene-cream-ink/45">
          EDITION 01 · CILEDUG ROASTERY
        </span>
      </div>

      {/* Giant espresso bean sweeping in from the top-right */}
      <svg
        ref={beanRef}
        viewBox="0 0 500 900"
        className="absolute pointer-events-none h-auto bottom-[-18%] right-[-34%] w-[95%] sm:right-[-20%] sm:w-[70%] lg:bottom-auto lg:top-[-16%] lg:right-[-10%] lg:w-[44%] lg:max-w-[600px]"
        aria-hidden="true"
      >
        <g transform="rotate(-26 250 450)">
          <ellipse cx="250" cy="450" rx="178" ry="400" fill={ESPRESSO} />
          <path
            d="M252 62 C196 262, 314 566, 244 846"
            stroke="#C45113"
            strokeWidth="26"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      </svg>

      {/* Copy */}
      <div className="relative z-10 w-full flex-1 flex flex-col max-w-[1216px] mx-auto px-5 sm:px-8 lg:px-10 pt-8 pb-2 sm:pt-12 lg:py-12 xl:py-16">
        <div
          ref={copyRef}
          className="flex-1 flex flex-col justify-between lg:max-w-[580px] xl:max-w-[640px]"
        >
          <div className="space-y-4 sm:space-y-5 lg:my-auto">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-wrap items-center gap-x-4 gap-y-2"
            >
              <span className="font-editorial italic text-xs sm:text-sm tracking-[0.22em] uppercase text-mene-cream-ink/90">
                Small Batch · Coffee &amp; Bakehouse
              </span>
              <Link
                href="/lokasi"
                className="inline-flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] tracking-wider px-2.5 py-0.5 rounded-full bg-mene-espresso/30 hover:bg-mene-espresso/50 border border-mene-cream-ink/25 text-mene-cream-ink transition-colors"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    live.isOpen ? "bg-mene-cream-ink animate-pulse" : "bg-mene-cream-ink/40"
                  }`}
                />
                <span>{live.isOpen ? live.subtext : live.statusText}</span>
              </Link>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="font-poster font-black uppercase text-[42px] sm:text-[64px] lg:text-[clamp(3.6rem,6.6vh,5.25rem)] leading-[0.92] tracking-[-0.02em] text-mene-cream-ink"
            >
              Half Mood,
              <br />
              Half Coffee.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="text-sm sm:text-base text-mene-cream-ink/85 max-w-sm leading-relaxed"
            >
              Kopi gula aren, steak, bakmie &amp; croissant panggang segar tiap pagi di Ciledug, Cirebon.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1"
            >
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}>
                <Link
                  href="/menu"
                  className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-mene-cream-ink text-mene-espresso font-ui text-sm font-semibold hover:bg-[#FBF5EC] transition-colors"
                >
                  <span>Buka Menu Digital</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>

              <Link
                href="/menu?type=pastry"
                className="group inline-flex items-center gap-1.5 font-ui text-sm font-medium text-mene-cream-ink underline decoration-mene-cream-ink/40 underline-offset-[6px] hover:decoration-mene-cream-ink transition-colors"
              >
                <Croissant className="w-4 h-4" />
                <span>Menu Bakehouse</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </motion.div>
          </div>

          {/* Tasting notes + hand-drawn underline (bottom-left, like the poster) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.34 }}
            className="pt-6 sm:pt-8 lg:pt-4 space-y-1"
          >
            <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-mene-cream-ink/85 block">
              Notes:
            </span>
            <div className="inline-block">
              <p className="font-mono text-[11px] sm:text-xs tracking-[0.12em] uppercase text-mene-cream-ink">
                Kopi Gula Aren · Croissant · Bakmie
              </p>
              <svg
                viewBox="0 0 280 10"
                className="w-44 sm:w-52 h-2.5 mt-1 text-mene-cream-ink/85"
                fill="none"
                aria-hidden="true"
              >
                <motion.path
                  d="M2 6 C64 2, 172 9, 276 4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Illustration: cup of coffee with long poster shadow + freshly baked croissant */}
      <div
        ref={artworkRef}
        className="relative z-[5] mt-auto w-[min(108vw,48svh)] sm:w-[min(90vw,52svh)] mx-auto -mb-[6%] lg:mt-0 lg:mx-0 lg:mb-0 lg:absolute lg:w-[min(56vw,88svh)] lg:max-w-[880px] lg:right-[-3%] lg:bottom-[-6%]"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 180, damping: 24, delay: 0.12 }}
          className="relative"
        >
          <svg
            viewBox="0 0 700 700"
            className="w-full h-auto overflow-visible"
            role="img"
            aria-label="Ilustrasi secangkir kopi hangat berasap dan croissant Mene Bakehouse yang baru dipanggang"
          >
            <defs>
              {/* Printed-ink speckle that stays inside each shape */}
              <filter id="mh-ink" x="0" y="0" width="100%" height="100%">
                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="noise" />
                <feColorMatrix
                  in="noise"
                  type="matrix"
                  values="0 0 0 0 0.16  0 0 0 0 0.08  0 0 0 0 0.04  3.2 0 0 0 -1.85"
                  result="dots"
                />
                <feComposite in="dots" in2="SourceGraphic" operator="atop" />
              </filter>


              <linearGradient id="mh-china" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FBF4E6" />
                <stop offset="55%" stopColor="#EADBC1" />
                <stop offset="100%" stopColor="#C9AE88" />
              </linearGradient>
              <linearGradient id="mh-cup-body" x1="0" y1="0" x2="1" y2="0.6">
                <stop offset="0%" stopColor="#FBF4E6" />
                <stop offset="50%" stopColor="#EBDCC2" />
                <stop offset="100%" stopColor="#BFA07A" />
              </linearGradient>
              <radialGradient id="mh-coffee" cx="44%" cy="40%" r="62%">
                <stop offset="0%" stopColor="#9C4A1C" />
                <stop offset="34%" stopColor="#6E2D10" />
                <stop offset="74%" stopColor="#3B170A" />
                <stop offset="100%" stopColor="#1F0D05" />
              </radialGradient>
              {CROISSANT.map((b) => (
                <linearGradient
                  key={b.id}
                  id={`mh-${b.id}`}
                  gradientUnits="userSpaceOnUse"
                  x1={b.g1[0]}
                  y1={b.g1[1]}
                  x2={b.g2[0]}
                  y2={b.g2[1]}
                >
                  <stop offset="0%" stopColor="#F3C27A" />
                  <stop offset="40%" stopColor="#D47D2E" />
                  <stop offset="100%" stopColor="#8A3A10" />
                </linearGradient>
              ))}
              <linearGradient id="mh-steam-fill" gradientUnits="userSpaceOnUse" x1="0" y1="312" x2="0" y2="268">
                <stop offset="0%" stopColor={CREAM} stopOpacity="0" />
                <stop offset="100%" stopColor={CREAM} stopOpacity="1" />
              </linearGradient>
              <linearGradient id="mh-steam-fill-small" gradientUnits="userSpaceOnUse" x1="0" y1="-22" x2="0" y2="-46">
                <stop offset="0%" stopColor={CREAM} stopOpacity="0" />
                <stop offset="100%" stopColor={CREAM} stopOpacity="0.85" />
              </linearGradient>
              <linearGradient id="mh-glaze" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#FFF4D8" stopOpacity="0" />
                <stop offset="50%" stopColor="#FFF4D8" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#FFF4D8" stopOpacity="0" />
              </linearGradient>

              <clipPath id="mh-saucer-clip">
                <ellipse cx="400" cy="420" rx="220" ry="158" />
              </clipPath>
              <clipPath id="mh-coffee-clip">
                <ellipse cx={COFFEE.cx} cy={COFFEE.cy} rx={COFFEE.rx} ry={COFFEE.ry} />
              </clipPath>
              <clipPath id="mh-body-clip">
                <path d="M270 322 C270 410, 335 470, 410 470 C485 470, 550 410, 550 322 Z" />
              </clipPath>
              <clipPath id="mh-croissant-clip">
                {CROISSANT.map((b) => (
                  <path key={b.id} d={b.d} />
                ))}
              </clipPath>
            </defs>

            {/* ══ CUP & SAUCER ══ */}
            <motion.g
              onMouseEnter={() => setIsCupHovered(true)}
              onMouseLeave={() => setIsCupHovered(false)}
              animate={{ y: isCupHovered && !shouldReduceMotion ? -4 : 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
            >
              {/* Long hard poster shadow cast by saucer + cup onto the backdrop */}
              <g fill={ESPRESSO} opacity="0.92">
                <path d="M557 309 L817 499 L503 721 L243 531 Z" />
                <ellipse cx="660" cy="610" rx="220" ry="158" />
                <path d="M503 274 L703 419 L517 591 L317 446 Z" />
                <ellipse cx="610" cy="505" rx="140" ry="115" />
              </g>

              <g filter="url(#mh-ink)">
                {/* Saucer */}
                <ellipse cx="400" cy="420" rx="220" ry="158" fill="url(#mh-china)" stroke={ESPRESSO} strokeWidth="3.5" />
                <ellipse cx="404" cy="426" rx="168" ry="118" fill="none" stroke={ESPRESSO} strokeWidth="1.4" opacity="0.28" />
                <path
                  d="M196 452 C230 530, 330 572, 420 576 C330 560, 248 520, 196 452 Z"
                  fill="#FFFFFF"
                  opacity="0.35"
                />

                {/* Cup shadow falling across the saucer */}
                <g clipPath="url(#mh-saucer-clip)" fill={ESPRESSO} opacity="0.6">
                  <path d="M503 274 L703 419 L517 591 L317 446 Z" />
                  <ellipse cx="610" cy="505" rx="140" ry="115" />
                </g>
                <ellipse cx="418" cy="462" rx="128" ry="30" fill={ESPRESSO} opacity="0.4" />

                {/* Handle */}
                <path
                  d="M540 350 C592 338, 618 382, 592 416 C576 436, 548 432, 526 416"
                  fill="none"
                  stroke={ESPRESSO}
                  strokeWidth="30"
                  strokeLinecap="round"
                />
                <path
                  d="M540 350 C592 338, 618 382, 592 416 C576 436, 548 432, 526 416"
                  fill="none"
                  stroke="url(#mh-cup-body)"
                  strokeWidth="21"
                  strokeLinecap="round"
                />

                {/* Cup body */}
                <path
                  d="M270 322 C270 410, 335 470, 410 470 C485 470, 550 410, 550 322 Z"
                  fill="url(#mh-cup-body)"
                  stroke={ESPRESSO}
                  strokeWidth="3.5"
                />
                <g clipPath="url(#mh-body-clip)">
                  <path d="M470 330 C478 400, 450 450, 380 472 L560 472 L560 330 Z" fill={ESPRESSO} opacity="0.22" />
                  <path d="M292 340 C296 392, 322 430, 360 452" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" opacity="0.5" />
                </g>

                {/* Rim + coffee */}
                <ellipse cx="410" cy="322" rx="140" ry="112" fill="#FBF4E6" stroke={ESPRESSO} strokeWidth="3.5" />
                <ellipse cx="410" cy="324" rx="128" ry="101" fill="none" stroke="#C9AE88" strokeWidth="5" opacity="0.6" />
                <ellipse
                  cx={COFFEE.cx}
                  cy={COFFEE.cy}
                  rx={COFFEE.rx}
                  ry={COFFEE.ry}
                  fill="url(#mh-coffee)"
                  stroke={ESPRESSO}
                  strokeWidth="2.5"
                />
              </g>

              {/* Crema swirl — slow drift */}
              <g clipPath="url(#mh-coffee-clip)">
                <g className="mene-crema">
                  <path
                    d="M318 330 C326 284, 420 262, 478 292 C520 316, 500 372, 436 384 C376 394, 340 360, 366 334 C388 312, 444 318, 448 342"
                    fill="none"
                    stroke="#C8692B"
                    strokeWidth="12"
                    strokeLinecap="round"
                    opacity="0.55"
                  />
                  <path
                    d="M338 318 C360 288, 430 282, 470 304 C496 320, 482 356, 440 366"
                    fill="none"
                    stroke="#EAA05A"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    opacity="0.55"
                  />
                  <path
                    d="M392 340 C402 326, 428 328, 432 344 C434 356, 418 362, 404 356"
                    fill="none"
                    stroke={ESPRESSO}
                    strokeWidth="6"
                    strokeLinecap="round"
                    opacity="0.65"
                  />
                  <ellipse cx="452" cy="300" rx="22" ry="9" fill="#E39048" opacity="0.35" transform="rotate(18 452 300)" />
                </g>
                {/* Micro-foam bubbles */}
                {RIM_BUBBLES.map((b) => (
                  <circle key={`r${b.i}`} cx={b.x} cy={b.y} r={b.r} fill={b.light ? "#F3C58A" : "#D9813C"} opacity="0.85" />
                ))}
                {INNER_BUBBLES.map((b) => (
                  <circle key={`n${b.i}`} cx={b.x} cy={b.y} r={b.r} fill="#E9A060" opacity="0.6" />
                ))}
                {/* Inner rim shadow */}
                <ellipse cx="404" cy="318" rx="122" ry="96" fill="none" stroke={ESPRESSO} strokeWidth="10" opacity="0.35" />
              </g>
            </motion.g>

            {/* ══ RISING STEAM — two tapered ribbons, wave flows upward (driven by useAnimationFrame) ══ */}
            <g pointerEvents="none">
              {CUP_STEAM.map((s, i) => (
                <path
                  key={s.id}
                  ref={(el) => {
                    steamRefs.current[i] = el;
                  }}
                  d={INITIAL_STEAM_D[i]}
                  fill="url(#mh-steam-fill)"
                />
              ))}
            </g>

            {/* ══ MENE BAKEHOUSE — FRESHLY BAKED CROISSANT RESTING ON THE SAUCER ══ */}
            <g transform="translate(262 484)">
              <motion.g
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
                animate={shouldReduceMotion ? undefined : { y: [0, -2, 0] }}
                whileHover={{ scale: 1.05 }}
                transition={{
                  y: { duration: 4.6, repeat: Infinity, ease: "easeInOut" },
                  scale: { type: "spring", stiffness: 320, damping: 20 },
                }}
              >
                <g transform="rotate(-14) scale(1.12)">
                  {/* Hard poster contact shadow on the saucer */}
                  <g transform="translate(14 12)" fill={ESPRESSO} opacity="0.5">
                    {CROISSANT.map((b) => (
                      <path key={b.id} d={b.d} />
                    ))}
                  </g>

                  {/* Laminated bands: tuck shadow → crust → highlight block → sheen → lamination */}
                  <g filter="url(#mh-ink)">
                    {CROISSANT.map((b) => (
                      <g key={b.id}>
                        <path
                          d={b.d}
                          fill="#5A240A"
                          opacity="0.6"
                          transform={`translate(${b.cx} ${b.cy}) scale(1.06) translate(${-b.cx} ${-b.cy})`}
                        />
                        <path
                          d={b.d}
                          fill={`url(#mh-${b.id})`}
                          stroke={ESPRESSO}
                          strokeWidth="2"
                          strokeLinejoin="round"
                        />
                        <path d={b.highlight} fill="#F5C477" opacity="0.7" />
                        {b.laminations.map((l, li) => (
                          <path
                            key={li}
                            d={l}
                            fill="none"
                            stroke="#7A3510"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            opacity="0.55"
                          />
                        ))}
                        <path d={b.sheen} fill="none" stroke="#FFF0CC" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
                      </g>
                    ))}
                  </g>

                  {/* Fresh-from-the-oven butter glaze sweep */}
                  <g clipPath="url(#mh-croissant-clip)" pointerEvents="none">
                    <motion.g
                      initial={{ x: -150 }}
                      animate={shouldReduceMotion ? { x: -150 } : { x: [-150, 150] }}
                      transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 3.4, ease: "easeInOut", delay: 1.2 }}
                    >
                      <rect x="-20" y="-60" width="40" height="160" fill="url(#mh-glaze)" transform="skewX(-22)" />
                    </motion.g>
                  </g>
                </g>
              </motion.g>

              {/* Small warm wisp rising off the croissant */}
              <path
                ref={(el) => {
                  steamRefs.current[CUP_STEAM.length] = el;
                }}
                d={INITIAL_STEAM_D[CUP_STEAM.length]}
                fill="url(#mh-steam-fill-small)"
                pointerEvents="none"
              />
            </g>
          </svg>

          {/* Clickable Mene Bakehouse tag */}
          <motion.div
            whileHover={{ y: -2, scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            className="absolute left-[24%] bottom-[11%] sm:left-[26%] sm:bottom-[12%]"
          >
            <Link
              href="/menu?type=pastry"
              className="inline-flex items-center gap-1.5 bg-mene-espresso text-mene-cream-ink px-3 py-1.5 rounded-full font-mono text-[10px] sm:text-[11px] tracking-wider uppercase border border-mene-cream-ink/25 hover:bg-[#1a0b08] transition-colors shadow-[0_6px_0_rgba(42,19,14,0.35)]"
            >
              <Croissant className="w-3 h-3" />
              <span>Mene Bakehouse · Fresh Croissant</span>
            </Link>
          </motion.div>
        </motion.div>
      </div>

      {/* Subtle Scroll Cue on Desktop Full-Viewport */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7, duration: 0.5 }}
        aria-hidden="true"
        className="hidden lg:flex items-center gap-1.5 absolute bottom-5 left-1/2 -translate-x-1/2 z-10 font-mono text-[10px] uppercase tracking-[0.2em] text-mene-cream-ink/65 pointer-events-none"
      >
        <span>Scroll</span>
        <motion.span
          animate={shouldReduceMotion ? undefined : { y: [0, 4, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="inline-flex"
        >
          <ArrowDown className="w-3 h-3" />
        </motion.span>
      </motion.div>
    </section>
  );
}
