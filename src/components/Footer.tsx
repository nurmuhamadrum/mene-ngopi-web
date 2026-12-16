"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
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
      "Ruang santai di Ciledug, Cirebon dengan racikan kopi spesialti, steak hangat, bakmie kuah kari, dan pastry segar Mene Bakehouse.",
    address:
      "Jl. Pangeran Walangsungsang No.25, Jatiseeng Kidul, Kec. Ciledug, Kabupaten Cirebon, Jawa Barat",
    phone: "+62 812-3456-7890",
    whatsapp: "6281234567890",
    instagram: "https://instagram.com/mene.ngopi",
    opening_hours: {
      weekdays: "10:00 - 23:00 WIB",
      weekends: "09:00 - 24:00 WIB",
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

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const brandName = settings.name || "mene.";
  const tagline = settings.tagline || "Coffee / Steak / Noodle";
  const cleanWa = settings.whatsapp?.replace(/[^0-9]/g, "") || "6281234567890";
  const waUrl = `https://wa.me/${cleanWa.startsWith("0") ? "62" + cleanWa.slice(1) : cleanWa}`;

  return (
    /* v0 Monochrome Canvas Footer: 4-column grid, 14px ink headings, 14px muted links */
    <footer className="bg-canvas text-ink-muted border-t border-hairline py-12 sm:py-16">
      <div className="max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12">
          {/* Col 1: Brand */}
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="relative w-8 h-8 rounded-sm overflow-hidden border border-hairline bg-surface shrink-0">
                <Image
                  src="/images/logo-icon.png"
                  alt={brandName}
                  fill
                  className="object-contain p-0.5"
                />
              </div>
              <BrandName name={brandName} imageClassName="h-5" />
            </Link>
            <p className="text-sm text-ink-muted leading-relaxed">
              {settings.description ||
                "Ruang santai menyajikan racikan kopi pilihan, steak hangat, bakmie, dan pastry segar Mene Bakehouse."}
            </p>
          </div>

          {/* Col 2: Menu & Eksplorasi */}
          <div>
            <h3 className="text-sm font-medium text-ink mb-3">Menu &amp; Eksplorasi</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/menu" className="hover:text-ink transition-colors">
                  Katalog Menu Digital
                </Link>
              </li>
              <li>
                <Link href="/menu?type=pastry" className="hover:text-ink transition-colors">
                  Mene Bakehouse (Pastry)
                </Link>
              </li>
              <li>
                <Link href="/menu?type=bestseller" className="hover:text-ink transition-colors">
                  Menu Pilihan
                </Link>
              </li>
              <li>
                <Link href="/artikel" className="hover:text-ink transition-colors">
                  Artikel &amp; Cerita
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Outlet & Jam Buka */}
          <div>
            <h3 className="text-sm font-medium text-ink mb-3">Outlet &amp; Jam Buka</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/tentang" className="hover:text-ink transition-colors">
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link href="/lokasi" className="hover:text-ink transition-colors">
                  Lokasi &amp; Fasilitas
                </Link>
              </li>
              <li className="pt-1 text-xs leading-relaxed">
                Sen–Jum: {settings.opening_hours?.weekdays || "10:00 - 23:00 WIB"}
              </li>
              <li className="text-xs leading-relaxed">
                Sab–Min: {settings.opening_hours?.weekends || "09:00 - 24:00 WIB"}
              </li>
            </ul>
          </div>

          {/* Col 4: Sosial & Kontak */}
          <div>
            <h3 className="text-sm font-medium text-ink mb-3">Kontak &amp; Sosial</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href={settings.instagram || "https://instagram.com/mene.ngopi"}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-ink transition-colors"
                >
                  <span>Instagram</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-ink transition-colors"
                >
                  <span>WhatsApp</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
              <li className="pt-1 text-xs leading-relaxed">
                {settings.address || "Jl. Pangeran Walangsungsang No.25, Ciledug"}
                {settings.city ? `, ${settings.city}` : ""}
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="pt-6 border-t border-hairline flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-ink-muted">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
            <span>
              © {new Date().getFullYear()} {brandName} ({tagline})
            </span>
            <span
              className="inline-flex items-center px-2 py-0.5 rounded-xs bg-surface border border-hairline font-mono text-[11px] text-ink-muted"
              title="Versi Aplikasi"
            >
              {`v${packageJson.version}`}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/menu" className="hover:text-ink transition-colors">
              Menu
            </Link>
            <Link href="/artikel" className="hover:text-ink transition-colors">
              Artikel
            </Link>
            <Link href="/lokasi" className="hover:text-ink transition-colors">
              Lokasi
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
