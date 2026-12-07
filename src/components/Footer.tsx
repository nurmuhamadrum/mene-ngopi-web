"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Coffee, MapPin, Clock, Phone, Instagram, Send } from "lucide-react";
import { getCafeSettings } from "@/lib/data/store";
import { CafeSettings } from "@/lib/types";
import { BrandName } from "@/components/BrandName";
import packageJson from "../../package.json";

export default function Footer() {
  const pathname = usePathname();
  const [settings, setSettings] = useState<Partial<CafeSettings>>({
    name: "mene.",
    tagline: "Coffee / Steak / Noodle",
    description:
      "Tempat nongkrong santai menyajikan racikan kopi artisan pilihan, sajian steak empuk beraroma, dan bakmie kuah kari yang lezat dalam suasana hangat.",
    address: "Jl. Boulevard Utama No. 88, Kawasan Santai Kuliner (Dekat Bundaran Utama)",
    phone: "+62 812-3456-7890",
    whatsapp: "6281234567890",
    instagram: "https://instagram.com/mene.ngopi",
    opening_hours: {
      weekdays: "10:00 - 23:00 WIB",
      weekends: "09:00 - 24:00 WIB (Midnight)",
    },
  });

  useEffect(() => {
    async function loadSettings() {
      const data = await getCafeSettings();
      if (data) setSettings(data);
    }
    loadSettings();

    const handleUpdate = (e?: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent?.detail) {
        setSettings(customEvent.detail);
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

  // Do not render public footer on admin pages
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const brandName = settings.name || "mene.";
  const tagline = settings.tagline || "Coffee / Steak / Noodle";
  const cleanWa = settings.whatsapp?.replace(/[^0-9]/g, "") || "6281234567890";
  const waUrl = `https://wa.me/${cleanWa.startsWith("0") ? "62" + cleanWa.slice(1) : cleanWa}`;

  return (
    <footer className="bg-mene-dark text-white border-t border-zinc-800 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Col 1: Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-white p-1">
                <Image
                  src="/images/logo-icon.png"
                  alt={brandName}
                  fill
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col justify-center">
                <BrandName name={brandName} variant="white" imageClassName="h-6 sm:h-7" />
                <p className="text-[11px] uppercase tracking-wider text-mene-orange font-semibold mt-1">
                  {tagline}
                </p>
              </div>
            </div>
            <p className="text-zinc-400 text-sm leading-relaxed">
              {settings.description ||
                "Tempat nongkrong santai menyajikan racikan kopi artisan pilihan, sajian steak empuk beraroma, dan bakmie kuah kari yang lezat dalam suasana hangat."}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href={settings.instagram || "https://instagram.com/mene.ngopi"}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-300 hover:text-mene-orange hover:bg-zinc-700 transition-colors"
                aria-label={`Instagram ${brandName}`}
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-300 hover:text-mene-orange hover:bg-zinc-700 transition-colors"
                aria-label="WhatsApp"
              >
                <Send className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300 mb-4 border-l-2 border-mene-orange pl-3">
              Jelajahi {brandName}
            </h3>
            <ul className="space-y-2.5 text-sm text-zinc-400">
              <li>
                <Link href="/menu" className="hover:text-mene-orange transition-colors">
                  Menu Digital & Barcode Meja
                </Link>
              </li>
              <li>
                <Link href="/menu" className="hover:text-mene-orange transition-colors">
                  Katalog Makanan & Minuman
                </Link>
              </li>
              <li>
                <Link href="/menu?type=pastry" className="hover:text-amber-400 transition-colors flex items-center gap-1.5 text-amber-200/90 font-medium">
                  <span>🥐</span>
                  <span>Mene Bakehouse (Pastry)</span>
                </Link>
              </li>
              <li>
                <Link href="/artikel" className="hover:text-mene-orange transition-colors">
                  Artikel & Cerita Kopi
                </Link>
              </li>
              <li>
                <Link href="/tentang" className="hover:text-mene-orange transition-colors">
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link href="/lokasi" className="hover:text-mene-orange transition-colors">
                  Lokasi & Kontak
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Operating Hours */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300 mb-4 border-l-2 border-mene-orange pl-3">
              Jam Operasional
            </h3>
            <ul className="space-y-3 text-sm text-zinc-400">
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-mene-orange shrink-0 mt-0.5" />
                <div>
                  <span className="block font-medium text-zinc-200">Senin - Jumat</span>
                  <span className="text-xs text-zinc-400">
                    {settings.opening_hours?.weekdays || "10:00 - 23:00 WIB"}
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-mene-orange shrink-0 mt-0.5" />
                <div>
                  <span className="block font-medium text-zinc-200">Sabtu - Minggu</span>
                  <span className="text-xs text-zinc-400">
                    {settings.opening_hours?.weekends || "09:00 - 24:00 WIB (Midnight)"}
                  </span>
                </div>
              </li>
              <li className="pt-2 text-xs text-zinc-500 italic">
                *Tersedia area indoor ber-AC & outdoor smoking area ramah komunitas.
              </li>
            </ul>
          </div>

          {/* Col 4: Location & Contact */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300 mb-4 border-l-2 border-mene-orange pl-3">
              Lokasi & Kontak
            </h3>
            <ul className="space-y-3 text-sm text-zinc-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-mene-orange shrink-0 mt-0.5" />
                <span>
                  {settings.address || "Jl. Boulevard Utama No. 88, Kawasan Santai Kuliner"}
                  {settings.city ? `, ${settings.city}` : ""}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-mene-orange shrink-0" />
                <span>{settings.phone || "+62 812-3456-7890"}</span>
              </li>
              <li className="pt-2">
                <Link
                  href="/lokasi"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-mene-orange hover:underline"
                >
                  Buka Petunjuk Arah Google Maps &rarr;
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 mt-8 border-t border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <p>© {new Date().getFullYear()} {brandName} ({tagline}). All rights reserved.</p>
            <span className="hidden sm:inline text-zinc-700">•</span>
            <span
              className="inline-flex items-center px-2 py-0.5 rounded-full bg-zinc-800/80 border border-zinc-700/70 text-[11px] font-mono text-zinc-400"
              title="Versi Aplikasi"
            >
              {`v${packageJson.version}`}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/menu" className="hover:text-zinc-300">
              Katalog Menu Digital
            </Link>
            <span>•</span>
            <Link href="/artikel" className="hover:text-zinc-300">
              Blog & SEO
            </Link>
            <span>•</span>
            <Link href="/lokasi" className="hover:text-zinc-300">
              Lokasi Outlet
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
