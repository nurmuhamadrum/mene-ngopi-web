"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { QrCode, Menu, X, Coffee, BookOpen, MapPin, Sparkles, Shield } from "lucide-react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = [
    { name: "Beranda", href: "/" },
    { name: "Menu Digital", href: "/menu", highlight: true },
    { name: "Artikel & SEO", href: "/artikel" },
    { name: "Tentang Kami", href: "/tentang" },
    { name: "Lokasi & Jam Buka", href: "/lokasi" },
  ];

  const isActive = (path: string) => {
    if (path === "/" && pathname !== "/") return false;
    return pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-mene-cream/90 backdrop-blur-md border-b border-mene-border/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group">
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
                mene<span className="text-mene-orange">.</span>
              </span>
              <span className="text-[11px] font-medium tracking-wider text-mene-orange uppercase mt-1">
                Coffee • Steak • Noodle
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    active
                      ? "text-mene-orange bg-mene-orange/10 font-semibold"
                      : "text-zinc-700 hover:text-mene-orange hover:bg-zinc-100/70"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/admin"
              className="text-xs text-zinc-500 hover:text-mene-orange flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-zinc-100 transition-colors"
              title="Admin Panel"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin</span>
            </Link>

            <Link
              href="/menu"
              className="flex items-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white px-5 py-2.5 rounded-full text-sm font-semibold shadow-sm hover:shadow-md transition-all active:scale-95"
            >
              <QrCode className="w-4 h-4" />
              <span>Buka Menu Meja</span>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            <Link
              href="/menu"
              className="bg-mene-orange text-white p-2 rounded-full shadow-sm text-xs font-semibold"
            >
              <QrCode className="w-4 h-4" />
            </Link>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-xl text-zinc-700 hover:bg-zinc-100 focus:outline-none"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-lg border-b border-mene-border px-4 pt-3 pb-6 space-y-2 shadow-xl animate-in slide-in-from-top duration-200">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`block px-4 py-3 rounded-xl text-base font-medium transition-all ${
                  active
                    ? "text-mene-orange bg-mene-orange/10 font-semibold"
                    : "text-zinc-800 hover:bg-zinc-50"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
          <div className="pt-3 border-t border-zinc-100 flex flex-col gap-2">
            <Link
              href="/menu"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 bg-mene-orange text-white px-4 py-3 rounded-xl font-semibold shadow"
            >
              <QrCode className="w-5 h-5" />
              <span>Lihat Menu & Pesan di Meja</span>
            </Link>
            <Link
              href="/admin"
              onClick={() => setIsOpen(false)}
              className="flex items-center justify-center gap-2 text-zinc-500 py-2 text-sm hover:text-mene-orange"
            >
              <Shield className="w-4 h-4" />
              <span>Masuk Admin Panel CMS</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

