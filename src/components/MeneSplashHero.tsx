"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  ArrowUpRight,
  Instagram,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { CafeSettings } from "@/lib/types";
import { getCafeSettings } from "@/lib/data/store";
import { getCafeLiveStatus } from "@/lib/opening-hours";

interface MeneSplashHeroProps {
  initialSettings: Partial<CafeSettings>;
}

interface HeroHighlightSlide {
  number: string;
  label: string;
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
  imageSrc: string;
  imageAlt: string;
  watermark: [string, string];
}

const HIGHLIGHT_SLIDES: HeroHighlightSlide[] = [
  {
    number: "01",
    label: "Kopi Spesialti",
    title: "PILIHAN SESUAI MOOD",
    description:
      "Mulai dari espresso bold untuk fokus bekerja hingga kopi susu creamy untuk sore yang lebih santai.",
    href: "/menu",
    ctaLabel: "Lihat menu kopi",
    imageSrc: "/images/hero-mene-cup.png",
    imageAlt: "Cup kopi Mene Ngopi dengan percikan espresso dan biji kopi pilihan",
    watermark: ["Cof", "fee"],
  },
  {
    number: "02",
    label: "Mene Bakehouse",
    title: "HANGAT DARI OVEN",
    description:
      "Croissant berlapis renyah, cromboloni, dan pastry segar Mene Bakehouse — pasangan paling pas untuk secangkir kopi.",
    href: "/menu?type=pastry",
    ctaLabel: "Lihat menu bakehouse",
    imageSrc: "/images/hero-mene-bakehouse.png",
    imageAlt: "Croissant mentega dan cromboloni Mene Bakehouse dalam kemasan kraft",
    watermark: ["Ba", "ke"],
  },
  {
    number: "03",
    label: "Steak & Bakmie",
    title: "KENYANG & NYAMAN",
    description:
      "Steak hangat, bakmie kuah kari, dan menu comfort food lengkap untuk makan siang maupun nongkrong lebih lama.",
    href: "/menu",
    ctaLabel: "Lihat menu makanan",
    imageSrc: "/images/hero-mene-food.png",
    imageAlt: "Bakmie kuah gurih dengan irisan steak panggang Mene Ngopi",
    watermark: ["Di", "ne"],
  },
];

export default function MeneSplashHero({ initialSettings }: MeneSplashHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cupScrollRef = useRef<HTMLDivElement | null>(null);
  const watermarkRef = useRef<HTMLDivElement | null>(null);
  const leftCopyRef = useRef<HTMLDivElement | null>(null);

  const [settings, setSettings] = useState<Partial<CafeSettings>>(initialSettings);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isSlidePaused, setIsSlidePaused] = useState(false);

  const shouldReduceMotion = useReducedMotion();

  // Gentle pointer parallax on desktop for floating cup
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 120, damping: 22, mass: 0.6 });
  const springY = useSpring(rawY, { stiffness: 120, damping: 22, mass: 0.6 });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (shouldReduceMotion || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * -18);
    rawY.set(ny * -12);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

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

  // Preload secondary slide images so transitions are instant without flicker
  useEffect(() => {
    HIGHLIGHT_SLIDES.slice(1).forEach((slide) => {
      const preload = new window.Image();
      preload.src = slide.imageSrc;
    });
  }, []);

  // Gentle auto-cycle for the right-side highlight slides (pauses on hover/interaction)
  useEffect(() => {
    if (shouldReduceMotion || isSlidePaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HIGHLIGHT_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [shouldReduceMotion, isSlidePaused]);

  // GSAP ScrollTrigger scrubbed parallax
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

        scrub(cupScrollRef.current, { y: -38, rotation: -2.5 }, 0.6);
        scrub(watermarkRef.current, { yPercent: 10, xPercent: 3 }, 0.85);
        scrub(leftCopyRef.current, { y: -18 }, 0.65);
      }, section);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const live = getCafeLiveStatus(settings);
  const currentSlide = HIGHLIGHT_SLIDES[activeSlide];

  const instagramUrl = settings.instagram || "https://instagram.com/mene.ngopi";
  const cleanWa = settings.whatsapp?.replace(/[^0-9]/g, "") || "6281234567890";
  const waUrl = `https://wa.me/${cleanWa.startsWith("0") ? "62" + cleanWa.slice(1) : cleanWa}`;

  return (
    <section
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="Hero Mene Ngopi & Mene Bakehouse"
      className="relative isolate overflow-hidden bg-[#FAF8F5] text-[#262320] min-h-[calc(100svh-4rem)] lg:h-[calc(100svh-4rem)] lg:min-h-[620px] lg:max-h-[960px] flex flex-col justify-center border-b border-[#DED8CE]/80"
    >
      {/* Split Two-Tone Background: Left Soft Sand (#EFEAE0), Right Warm White (#FAF8F5) */}
      <div
        className="absolute inset-x-0 top-0 h-[54%] lg:inset-y-0 lg:right-auto lg:h-full lg:w-1/2 bg-[#EFEAE0] pointer-events-none"
        aria-hidden="true"
      />

      {/* Subtle warm radial glow behind the floating coffee cup */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(169, 128, 99, 0.13) 0%, rgba(169, 128, 99, 0.04) 30%, transparent 60%)",
        }}
      />

      {/* Giant Soft Watermark Typography on Right Panel — synced with active slide */}
      <div
        ref={watermarkRef}
        className="absolute right-[3%] sm:right-[6%] lg:right-[7%] top-[4%] lg:top-[3%] pointer-events-none select-none text-right leading-[0.83]"
        aria-hidden="true"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.number}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -16 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="block font-display font-extrabold tracking-[-0.055em] text-[130px] sm:text-[200px] lg:text-[240px] xl:text-[290px] text-[#EFEAE0]/95">
              {currentSlide.watermark[0]}
            </span>
            <span className="block font-display font-extrabold tracking-[-0.055em] text-[130px] sm:text-[200px] lg:text-[240px] xl:text-[290px] text-[#EFEAE0]/80 -mt-3 sm:-mt-5 lg:-mt-7">
              {currentSlide.watermark[1]}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-8 sm:py-10 lg:py-10 flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-7 sm:gap-8 lg:gap-0">
          {/* LEFT COLUMN — Eyebrow, Headline, Subcopy, Floating Info Card & Split CTA */}
          <div
            ref={leftCopyRef}
            className="lg:col-span-4 z-20 flex flex-col gap-5 sm:gap-6 lg:gap-7"
          >
            <div className="space-y-3.5 sm:space-y-4">
              {/* Eyebrow + Hairline + Live Status */}
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-wrap items-center gap-3"
              >
                <span className="font-ui text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-[#262320]/85">
                  Coffee · Steak · Bakehouse
                </span>
                <span
                  className="hidden sm:inline-block w-12 h-px bg-[#262320]/25"
                  aria-hidden="true"
                />
                <Link
                  href="/lokasi"
                  className="inline-flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] px-2.5 py-0.5 rounded-full bg-[#FAF8F5]/85 hover:bg-[#FAF8F5] border border-[#DED8CE] text-[#262320] transition-colors"
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      live.isOpen ? "bg-emerald-600 animate-pulse" : "bg-[#6B655E]/50"
                    }`}
                  />
                  <span>{live.isOpen ? "Buka Hari Ini" : live.statusText}</span>
                </Link>
              </motion.div>

              {/* Giant Display Headline */}
              <motion.h1
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="font-display font-bold text-[44px] sm:text-[56px] lg:text-[52px] xl:text-[64px] leading-[0.98] tracking-[-0.04em] text-[#262320]"
              >
                <span className="block whitespace-nowrap">Half Mood</span>
                <span className="block whitespace-nowrap">Half Coffee</span>
              </motion.h1>

              {/* Short 2-line Subheadline */}
              <motion.p
                initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="text-base sm:text-lg text-[#6B655E] leading-[1.45] max-w-[340px]"
              >
                Separuh suasana hati, separuh racikan kopi.
                <br />
                Teman santai di setiap jeda harimu.
              </motion.p>
            </div>

            {/* Floating White Editorial Info Card (flush left on desktop over Sand panel) */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, x: -18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="bg-[#FAF8F5] py-5 px-5 sm:py-5 sm:px-6 lg:-ml-12 lg:pl-12 lg:pr-7 rounded-md lg:rounded-l-none lg:rounded-r-md border border-[#DED8CE]/80 lg:border-l-0 max-w-[360px]"
            >
              <h2 className="font-ui text-xs sm:text-[13px] font-bold tracking-[0.12em] uppercase text-[#262320] mb-1.5">
                Diracik Untuk Setiap Mood
              </h2>
              <p className="text-xs sm:text-[13px] text-[#6B655E] leading-relaxed">
                Dari seduhan kopi spesialti yang menenangkan hingga croissant hangat Mene Bakehouse — pas untuk mengawali pagi, bekerja, atau sekadar rehat.
              </p>
            </motion.div>

            {/* Split Dual-Tone Primary CTA ("BUKA MENU | →") */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-4 pt-1"
            >
              <Link
                href="/menu"
                className="group inline-flex items-stretch rounded-[4px] overflow-hidden shadow-[0_14px_30px_-12px_rgba(38,35,32,0.35)] active:scale-[0.98] transition-transform"
              >
                <span className="bg-[#262320] group-hover:bg-[#1B1916] text-[#FAF8F5] px-7 sm:px-8 h-12 sm:h-[52px] inline-flex items-center font-ui text-xs sm:text-[13px] font-semibold tracking-[0.14em] uppercase transition-colors">
                  Buka Menu
                </span>
                <span className="bg-[#A98063] group-hover:bg-[#966E52] text-[#FAF8F5] w-12 sm:w-[52px] h-12 sm:h-[52px] inline-flex items-center justify-center transition-colors">
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
              </Link>

              <Link
                href="/lokasi"
                className="sm:hidden text-xs font-ui font-medium text-[#6B655E] underline underline-offset-4 hover:text-[#262320]"
              >
                Lokasi Outlet
              </Link>
            </motion.div>
          </div>

          {/* CENTER COLUMN — Dynamic Floating Product Image synced with active slide */}
          <div className="lg:col-span-5 relative z-10 flex flex-col items-center justify-center">
            <div
              ref={cupScrollRef}
              className="relative w-[min(86vw,350px)] sm:w-[min(64vw,430px)] lg:w-[min(45vw,530px)] xl:w-[min(44vw,590px)] lg:-mx-10"
            >
              <motion.div
                style={shouldReduceMotion ? undefined : { x: springX, y: springY }}
              >
                <motion.div
                  animate={
                    shouldReduceMotion
                      ? undefined
                      : { y: [0, -8, 0], rotate: [0, 0.75, 0] }
                  }
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="relative aspect-square w-full"
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentSlide.number}
                      initial={
                        shouldReduceMotion
                          ? false
                          : { opacity: 0, scale: 0.92, y: 22, rotate: -2.5 }
                      }
                      animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                      exit={
                        shouldReduceMotion
                          ? undefined
                          : { opacity: 0, scale: 0.95, y: -18, rotate: 2 }
                      }
                      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={currentSlide.imageSrc}
                        alt={currentSlide.imageAlt}
                        fill
                        priority={activeSlide === 0}
                        sizes="(max-width: 640px) 86vw, (max-width: 1024px) 64vw, 580px"
                        className="object-contain select-none pointer-events-none drop-shadow-[0_26px_38px_rgba(38,35,32,0.16)]"
                      />
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              </motion.div>

              {/* Soft grounded studio shadow beneath floating product */}
              <div
                className="w-[48%] h-6 mx-auto -mt-3 rounded-full bg-[#262320]/[0.11] blur-xl pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* RIGHT COLUMN — Interactive Slide Indicator, Feature Highlight & Socials */}
          <div
            className="lg:col-span-3 z-20 flex flex-col justify-between gap-7 lg:min-h-[440px] lg:pl-4"
            onMouseEnter={() => setIsSlidePaused(true)}
            onMouseLeave={() => setIsSlidePaused(false)}
          >
            {/* Vertical Slide Indicator ("01 | • • •") on Desktop / Horizontal on Mobile */}
            <div className="flex lg:flex-col items-center lg:items-end justify-between lg:justify-center lg:my-auto gap-3">
              <div className="flex lg:flex-col items-center gap-2.5">
                <span className="font-mono text-xs font-semibold tracking-[0.12em] text-[#262320]">
                  {currentSlide.number}
                </span>
                <span
                  className="w-8 h-px lg:w-px lg:h-11 bg-[#262320]/30"
                  aria-hidden="true"
                />
                <div
                  className="flex lg:flex-col items-center gap-2.5"
                  role="tablist"
                  aria-label="Sorotan sajian Mene Ngopi"
                >
                  {HIGHLIGHT_SLIDES.map((slide, idx) => {
                    const isActive = idx === activeSlide;
                    return (
                      <button
                        key={slide.number}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`${slide.number} ${slide.label}`}
                        title={`${slide.number} · ${slide.label}`}
                        onClick={() => {
                          setActiveSlide(idx);
                        }}
                        className="group p-1 flex items-center justify-center focus:outline-none"
                      >
                        <span
                          className={`block rounded-full transition-all duration-300 ${
                            isActive
                              ? "w-2.5 h-2.5 bg-[#262320] ring-4 ring-[#262320]/10"
                              : "w-2 h-2 bg-[#262320]/20 group-hover:bg-[#262320]/55"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
              <span className="lg:hidden font-mono text-[11px] text-[#6B655E]">
                {currentSlide.label}
              </span>
            </div>

            {/* Bottom-Right Feature Block + Circular Action Button */}
            <div className="space-y-6">
              <div className="flex items-end justify-between gap-4">
                <div className="min-h-[112px] flex-1 max-w-[240px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentSlide.number}
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-2"
                    >
                      <h2 className="font-ui text-xs sm:text-[13px] font-bold tracking-[0.12em] uppercase text-[#262320] leading-snug">
                        {currentSlide.title}
                      </h2>
                      <p className="text-xs sm:text-[13px] text-[#6B655E] leading-relaxed">
                        {currentSlide.description}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Circular Outlined Action Button */}
                <Link
                  href={currentSlide.href}
                  aria-label={currentSlide.ctaLabel}
                  title={currentSlide.ctaLabel}
                  className="group relative w-12 h-12 sm:w-14 sm:h-14 rounded-full border border-[#262320]/30 hover:border-[#262320] flex items-center justify-center shrink-0 transition-colors duration-200 active:scale-95"
                >
                  <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#EFEAE0]/90 group-hover:bg-[#262320] text-[#262320] group-hover:text-[#FAF8F5] flex items-center justify-center transition-colors duration-200">
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </Link>
              </div>

              {/* Bottom-Right Social Icons */}
              <div className="flex items-center justify-between lg:justify-end gap-4 pt-2 border-t border-[#DED8CE]/70 lg:border-t-0">
                <span className="lg:hidden font-mono text-[11px] text-[#6B655E]">
                  Ciledug · Cirebon
                </span>
                <div className="flex items-center gap-3.5 text-[#262320]">
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram Mene Ngopi"
                    className="p-1.5 rounded-full hover:bg-[#EFEAE0] transition-colors"
                  >
                    <Instagram className="w-4 h-4" />
                  </a>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp Mene Ngopi"
                    className="p-1.5 rounded-full hover:bg-[#EFEAE0] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                  <Link
                    href="/lokasi"
                    aria-label="Lokasi Mene Ngopi"
                    className="p-1.5 rounded-full hover:bg-[#EFEAE0] transition-colors"
                  >
                    <MapPin className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
