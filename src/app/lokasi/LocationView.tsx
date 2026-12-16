"use client";

import { useEffect, useState } from "react";
import {
  MapPin,
  Clock,
  Send,
  Navigation,
  Check,
  ExternalLink,
  Croissant,
} from "lucide-react";
import { CafeSettings } from "@/lib/types";
import { getCafeSettings } from "@/lib/data/store";
import { getCafeLiveStatus } from "@/lib/opening-hours";
import GsapScrollAnimator from "@/components/GsapScrollAnimator";

interface LocationViewProps {
  initialSettings: CafeSettings;
}

export function LocationView({ initialSettings }: LocationViewProps) {
  const [settings, setSettings] = useState<CafeSettings>(initialSettings);

  useEffect(() => {
    getCafeSettings().then(setSettings);

    const handleUpdate = (e: CustomEvent<CafeSettings>) => {
      if (e.detail) {
        setSettings(e.detail);
      }
    };

    window.addEventListener("mene_settings_updated" as any, handleUpdate);
    return () => {
      window.removeEventListener("mene_settings_updated" as any, handleUpdate);
    };
  }, []);

  const gmapsDirectionsUrl = (() => {
    const link = settings.gmaps_link?.trim();
    if (link) {
      if (/^https?:\/\//i.test(link)) return link;
      return `https://${link}`;
    }
    const query = encodeURIComponent(
      `${settings.name || "Mene Ngopi"} ${settings.address || "Ciledug Cirebon"}`.trim()
    );
    return `https://www.google.com/maps/search/?api=1&query=${query}`;
  })();

  const embedMapUrl = (() => {
    const embed = settings.gmaps_embed_url?.trim();
    if (embed && embed.startsWith("http")) {
      return embed;
    }
    const query = encodeURIComponent(
      `${settings.name || "Mene Ngopi"} ${settings.address || "Jatiseeng Kidul Ciledug Cirebon"}`
    );
    return `https://maps.google.com/maps?q=${query}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  })();

  const liveStatus = getCafeLiveStatus(settings);
  const isOpen = liveStatus.isOpen;

  return (
    <GsapScrollAnimator className="min-h-screen bg-canvas pb-24">
      {/* Header — Flat v0 Canvas */}
      <div className="border-b border-hairline pt-12 pb-10 sm:pt-16 sm:pb-12">
        <div
          data-gsap="heading"
          className="max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8 space-y-3"
        >
          <span className="v0-badge">Dine-In &amp; Takeaway</span>
          <h1 className="text-3xl sm:text-[48px] font-semibold text-ink tracking-[-0.05em] leading-[1.1]">
            Lokasi &amp; Jam Buka
          </h1>
          <p className="text-base sm:text-lg text-ink-muted max-w-xl leading-relaxed">
            Temukan kenyamanan ngopi santai dan santap nikmat di outlet{" "}
            {settings.name || "Mene Ngopi"}. Kami siap menyambut Anda setiap hari.
          </p>
        </div>
      </div>

      <div className="max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column */}
          <div data-gsap="stagger-group" className="lg:col-span-5 space-y-5">
            {/* Address Card */}
            <div data-gsap="stagger-item" className="v0-card p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-md bg-canvas border border-hairline text-ink flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-semibold text-base text-ink tracking-[-0.02em]">
                    Alamat Lengkap
                  </h2>
                  <p className="text-xs text-ink-muted">
                    {settings.name}{" "}
                    {settings.tagline ? `(${settings.tagline})` : ""}
                  </p>
                </div>
              </div>

              <p className="text-sm text-ink leading-relaxed">
                {settings.address}
                {settings.city ? `, ${settings.city}` : ""}{" "}
                {settings.postal_code || ""}
              </p>

              <div className="pt-1">
                <a
                  href={gmapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="v0-btn-pill-primary w-full gap-2"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Buka di Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-75" />
                </a>
              </div>
            </div>

            {/* Mene Bakehouse Stand Card */}
            <div data-gsap="stagger-item" className="v0-card p-6 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-md bg-canvas border border-hairline text-ink flex items-center justify-center shrink-0">
                  <Croissant className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-base text-ink tracking-[-0.02em]">
                      Mene Bakehouse Stand
                    </h2>
                    <span className="v0-badge">Di Dalam Gerai</span>
                  </div>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Fresh Pastry, Viennoiserie &amp; Croissant
                  </p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed pt-3 border-t border-hairline">
                Mene Bakehouse berada di satu area gerai dengan Mene Ngopi (menempati stand khusus). Anda dapat memesan pastry hangat langsung di stand saat berkunjung.
              </p>
            </div>

            {/* Operating Hours Card */}
            <div data-gsap="stagger-item" className="v0-card p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-md bg-canvas border border-hairline text-ink flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-semibold text-base text-ink tracking-[-0.02em]">
                    Jam Operasional
                  </h2>
                  <p className="text-xs text-ink-muted">Buka Setiap Hari</p>
                </div>
              </div>

              <div className="divide-y divide-hairline border border-hairline rounded-md bg-canvas text-sm">
                <div className="flex items-center justify-between px-3.5 py-2.5">
                  <span className="text-ink-muted">Senin - Jumat</span>
                  <span className="font-mono text-xs sm:text-sm font-medium text-ink">
                    {settings.opening_hours?.weekdays || "10:00 - 23:00 WIB"}
                  </span>
                </div>
                <div className="flex items-center justify-between px-3.5 py-2.5">
                  <span className="text-ink-muted">Sabtu - Minggu</span>
                  <span className="font-mono text-xs sm:text-sm font-medium text-ink">
                    {settings.opening_hours?.weekends || "09:00 - 24:00 WIB"}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-md bg-canvas border border-hairline text-xs text-ink-muted flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    isOpen ? "bg-primary" : "bg-input-border"
                  }`}
                />
                <span>
                  {isOpen
                    ? "Saat ini outlet buka dan siap melayani pesanan Anda."
                    : "Saat ini outlet sedang tutup. Akan buka sesuai jadwal di atas."}
                </span>
              </div>
            </div>

            {/* Contact & Reservation */}
            <div data-gsap="stagger-item" className="v0-card p-6 space-y-3">
              <h2 className="font-semibold text-base text-ink tracking-[-0.02em]">
                Kontak &amp; Reservasi Meja
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                Untuk reservasi acara komunitas, ulang tahun, atau pemesanan katering, hubungi kami via WhatsApp:
              </p>

              <div className="pt-1">
                <a
                  href={`https://wa.me/${(settings.whatsapp || "").replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="v0-btn-pill-outline w-full gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Chat WhatsApp (+{settings.whatsapp || "6281234567890"})</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div data-gsap="stagger-group" className="lg:col-span-7 space-y-5">
            <div
              data-gsap="stagger-item"
              className="v0-card p-3 h-[420px] overflow-hidden flex flex-col"
            >
              <div className="relative w-full h-full rounded-md overflow-hidden bg-canvas ring-1 ring-black/[0.08]">
                <iframe
                  src={embedMapUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen={false}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Peta Lokasi Mene Ngopi"
                />
              </div>
            </div>

            {/* Facilities */}
            <div data-gsap="stagger-item" className="v0-card p-6 space-y-4">
              <h2 className="font-semibold text-base text-ink tracking-[-0.02em]">
                Fasilitas Outlet
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs sm:text-sm text-ink">
                {[
                  "Indoor AC Dingin",
                  "Outdoor Smoking Area",
                  "Free High Wi-Fi",
                  "Colokan Banyak",
                  "Toilet Bersih",
                  "Parkir Motor & Mobil",
                ].map((facility) => (
                  <div
                    key={facility}
                    className="px-3 py-2.5 rounded-md bg-canvas border border-hairline flex items-center gap-2"
                  >
                    <Check className="w-3.5 h-3.5 text-ink-muted shrink-0" />
                    <span>{facility}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </GsapScrollAnimator>
  );
}
