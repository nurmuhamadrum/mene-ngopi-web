"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { QrCode, Menu, X, ArrowRight, Clock, MapPin, ShoppingBag } from "lucide-react";
import { getCafeSettings } from "@/lib/data/store";
import { BrandName } from "@/components/BrandName";
import { getCafeLiveStatus, CafeLiveStatus } from "@/lib/opening-hours";
import { useOrderCart } from "@/lib/OrderCartContext";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [brandName, setBrandName] = useState("mene.");
  const [tagline, setTagline] = useState("Coffee • Steak • Noodle");
  const [liveStatus, setLiveStatus] = useState<CafeLiveStatus | null>(null);
  const pathname = usePathname();
  const { totalQuantity, setIsCartOpen } = useOrderCart();

  useEffect(() => {
    async function loadSettings() {
      const data = await getCafeSettings();
      if (data?.name) setBrandName(data.name);
      if (data?.tagline) setTagline(data.tagline);
      setLiveStatus(getCafeLiveStatus(data));
    }
    loadSettings();

    const handleUpdate = (e?: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent?.detail) {
        if (customEvent.detail.name) setBrandName(customEvent.detail.name);
        if (customEvent.detail.tagline) setTagline(customEvent.detail.tagline);
        setLiveStatus(getCafeLiveStatus(customEvent.detail));
      } else {
        loadSettings();
      }
    };

    window.addEventListener("mene_settings_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("mene_settings_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  // Prevent background scroll when mobile drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Close drawer whenever pathname changes
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Do not render public navbar on admin pages
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const navLinks = [
    { name: "Beranda", href: "/" },
    { name: "Menu Digital", href: "/menu", highlight: true },
    { name: "Artikel", href: "/artikel" },
    { name: "Tentang Kami", href: "/tentang" },
    { name: "Lokasi & Jam Buka", href: "/lokasi" },
  ];

  const isActive = (path: string) => {
    if (path === "/" && pathname !== "/") return false;
    return pathname.startsWith(path);
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-mene-cream/90 backdrop-blur-md border-b border-mene-border/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Brand Logo */}
            <Link href="/" className="flex items-center gap-3 group shrink-0">
              <div className="relative w-12 h-12 rounded-xl overflow-hidden shadow-sm border border-mene-border group-hover:scale-105 transition-transform bg-white">
                <Image
                  src="/images/logo-icon.png"
                  alt="mene. logo"
                  fill
                  className="object-contain p-1"
                  priority
                />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-2xl tracking-tight text-mene-dark font-display leading-none">
                  <BrandName name={brandName} />
                </span>
                <span className="text-[11px] font-medium tracking-wider text-mene-orange uppercase mt-1">
                  {tagline}
                </span>
              </div>
            </Link>

            {/* Desktop Nav Links */}
            <nav className="hidden md:flex items-center gap-0.5 lg:gap-1.5">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`px-3 lg:px-4 py-2 rounded-full text-xs lg:text-sm font-medium transition-all whitespace-nowrap ${active
                      ? "text-mene-orange bg-mene-orange/10 font-semibold"
                      : "text-zinc-700 hover:text-mene-orange hover:bg-zinc-100/70"
                      }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            {/* Live Operational Status Pill & Action CTA */}
            <div className="hidden md:flex items-center gap-2 lg:gap-3 shrink-0">
              {liveStatus && (
                <div
                  className={`hidden lg:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border shrink-0 ${liveStatus.isOpen
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-zinc-100 text-zinc-600 border-zinc-200"
                    }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${liveStatus.isOpen ? "bg-emerald-500 animate-pulse" : "bg-zinc-400"
                      }`}
                  />
                  <span>{liveStatus.isOpen ? "Buka Hari Ini" : "Tutup"}</span>
                </div>
              )}

              {/* Compact Cart Icon Button on Desktop */}
              {totalQuantity > 0 && (
                <button
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  aria-label="Lihat pesanan meja"
                  title="Daftar Pesanan Meja"
                  className="relative p-2.5 rounded-full bg-zinc-900/95 hover:bg-black text-white shadow-sm flex items-center justify-center transition-all active:scale-95 border border-zinc-700/80 shrink-0 group"
                >
                  <ShoppingBag className="w-4 h-4 text-mene-orange" />
                  <span className="absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1 bg-white text-zinc-950 text-[10px] font-black rounded-full flex items-center justify-center shadow-xs border border-zinc-200 leading-none">
                    {totalQuantity}
                  </span>
                </button>
              )}

              <Link
                href="/menu"
                className="flex items-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white px-4 lg:px-5 py-2.5 rounded-full text-xs lg:text-sm font-semibold shadow-sm hover:shadow-md transition-all active:scale-95 shrink-0 whitespace-nowrap"
              >
                <QrCode className="w-4 h-4" />
                <span>Lihat Menu Digital</span>
              </Link>
            </div>

            {/* Mobile Actions & Menu Button */}
            <div className="md:hidden flex items-center gap-2">
              {totalQuantity > 0 ? (
                <button
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  className="relative p-2.5 rounded-full bg-zinc-900/95 text-white shadow-sm flex items-center justify-center transition-all active:scale-95 border border-zinc-700/80"
                  aria-label="Lihat pesanan meja"
                  title="Daftar Pesanan Meja"
                >
                  <ShoppingBag className="w-4 h-4 text-mene-orange" />
                  <span className="absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1 bg-white text-zinc-950 text-[10px] font-black rounded-full flex items-center justify-center shadow-xs border border-zinc-200 leading-none">
                    {totalQuantity}
                  </span>
                </button>
              ) : (
                pathname !== "/menu" && (
                  <Link
                    href="/menu"
                    className="flex items-center gap-1.5 bg-mene-orange text-white px-3 py-1.5 rounded-full shadow-sm text-xs font-semibold"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Menu</span>
                  </Link>
                )
              )}

              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-xl text-zinc-700 hover:bg-zinc-100/80 focus:outline-none transition-colors"
                aria-label="Toggle menu"
              >
                {isOpen ? <X className="w-6 h-6 text-mene-orange" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Smooth Mobile Drawer Container */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? "max-h-[520px] opacity-100 border-b border-mene-border bg-white/95 backdrop-blur-xl shadow-2xl" : "max-h-0 opacity-0 pointer-events-none"
            }`}
        >
          <div className="px-5 pt-3 pb-6 space-y-1.5">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center justify-between px-4 py-3 rounded-2xl text-base font-medium transition-all ${active
                    ? "text-mene-orange bg-mene-orange/10 font-bold"
                    : "text-zinc-800 hover:bg-zinc-50 hover:text-mene-orange"
                    }`}
                >
                  <span>{link.name}</span>
                  <ArrowRight className={`w-4 h-4 transition-transform ${active ? "text-mene-orange translate-x-1" : "text-zinc-300"}`} />
                </Link>
              );
            })}

            {/* Quick Cafe Info & Actions in Drawer */}
            <div className="pt-4 mt-2 border-t border-zinc-100 space-y-3">
              <Link
                href="/menu"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white px-4 py-3.5 rounded-2xl font-bold text-sm shadow-md transition-all active:scale-[0.98]"
              >
                <QrCode className="w-5 h-5" />
                <span>Buka Katalog Menu Digital</span>
              </Link>

              <div className="flex items-center justify-between px-3 text-[11px] text-zinc-500 font-medium">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-mene-orange" />
                  <span>
                    {liveStatus?.isOpen
                      ? liveStatus.subtext
                      : `${liveStatus?.statusText || "Tutup"} • ${liveStatus?.subtext || "Di luar jam buka"}`}
                  </span>
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-mene-orange" />
                  Kawasan Kuliner Santai
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Backdrop overlay for silky smooth background dimming */}
      <div
        onClick={() => setIsOpen(false)}
        className={`fixed inset-0 top-20 bg-black/40 backdrop-blur-xs z-40 md:hidden transition-opacity duration-300 ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
        aria-hidden="true"
      />
    </>
  );
}
