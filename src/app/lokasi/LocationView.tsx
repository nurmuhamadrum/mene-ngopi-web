"use client";

import { useEffect, useState } from "react";
import {
  MapPin,
  Clock,
  Send,
  Navigation,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { CafeSettings } from "@/lib/types";
import { getCafeSettings } from "@/lib/data/store";
import { getCafeLiveStatus } from "@/lib/opening-hours";

interface LocationViewProps {
  initialSettings: CafeSettings;
}

export function LocationView({ initialSettings }: LocationViewProps) {
  const [settings, setSettings] = useState<CafeSettings>(initialSettings);

  // Sync settings secara realtime jika diubah di tab admin / storage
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

  // Format link Google Maps agar selalu memiliki protokol https:// dan tidak broken
  const gmapsDirectionsUrl = (() => {
    const link = settings.gmaps_link?.trim();
    if (link) {
      if (/^https?:\/\//i.test(link)) return link;
      return `https://${link}`;
    }
    // Fallback otomatis jika link belum diisi admin: cari berdasarkan nama & alamat cafe
    const query = encodeURIComponent(
      `${settings.name || "Mene Ngopi"} ${settings.address || "Ciledug Cirebon"}`.trim()
    );
    return `https://www.google.com/maps/search/?api=1&query=${query}`;
  })();

  // Embed map: gunakan embed URL kustom jika ada, atau generate dinamis dari alamat cafe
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

  // Hitung status buka/tutup saat ini berdasarkan jam WIB
  const liveStatus = getCafeLiveStatus(settings);
  const isOpen = liveStatus.isOpen;

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <div className="bg-mene-dark text-white pt-12 pb-16 border-b border-zinc-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-mene-orange bg-mene-orange/10 px-3 py-1 rounded-full border border-mene-orange/20">
            Dine-In & Takeaway
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold font-display">
            Lokasi & Jam Buka
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 max-w-xl mx-auto">
            Temukan kenyamanan ngopi santai dan santap nikmat di outlet{" "}
            {settings.name || "Mene"} Kami siap menyambut Anda setiap hari.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Col: Info Cards */}
          <div className="lg:col-span-5 space-y-6">
            {/* Address Card */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-zinc-200/80 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-orange-100 text-mene-orange">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-zinc-900 font-display">
                    Alamat Lengkap
                  </h3>
                  <p className="text-xs text-zinc-500">
                    {settings.name}{" "}
                    {settings.tagline ? `(${settings.tagline})` : ""}
                  </p>
                </div>
              </div>

              <p className="text-sm text-zinc-700 leading-relaxed font-medium">
                {settings.address}
                {settings.city ? `, ${settings.city}` : ""}{" "}
                {settings.postal_code || ""}
              </p>

              <div className="pt-2">
                <a
                  href={gmapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white py-3 px-4 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-98 cursor-pointer"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Buka Petunjuk Arah di Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>
              </div>
            </div>

            {/* Mene Bakehouse Info Card */}
            <div className="bg-gradient-to-br from-amber-50 via-orange-50/50 to-stone-50 rounded-3xl p-4 sm:p-6 shadow-sm border border-amber-200/80 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center text-xl shrink-0 shadow-2xs">
                  🥐
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <h3 className="font-bold text-sm sm:text-base text-zinc-900 font-display leading-snug">
                      Mene Bakehouse Stand
                    </h3>
                    <span className="text-[10px] bg-amber-200/80 text-amber-900 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shrink-0">
                      Di Dalam Gerai
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 mt-1 leading-normal">
                    Fresh Pastry, Viennoiserie & Croissant
                  </p>
                </div>
              </div>
              <p className="text-xs text-zinc-600 leading-relaxed pt-2 border-t border-amber-200/60">
                Mene Bakehouse berada di satu area gerai dengan Mene Ngopi (menempati stand khusus). Anda dapat memesan pastry hangat langsung di stand saat berkunjung.
              </p>
            </div>

            {/* Operating Hours Card */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-zinc-200/80 space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-amber-100 text-amber-700">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-zinc-900 font-display">
                    Jam Operasional
                  </h3>
                  <p className="text-xs text-zinc-500">Buka Setiap Hari</p>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 border border-zinc-100">
                  <span className="font-semibold text-zinc-800">Senin - Jumat</span>
                  <span className="font-bold text-mene-orange">
                    {settings.opening_hours?.weekdays || "10:00 - 23:00 WIB"}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 border border-zinc-100">
                  <span className="font-semibold text-zinc-800">Sabtu - Minggu</span>
                  <span className="font-bold text-mene-orange">
                    {settings.opening_hours?.weekends || "09:00 - 24:00 WIB"}
                  </span>
                </div>
              </div>

              {isOpen ? (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <span>Saat ini outlet buka dan siap melayani pesanan Anda!</span>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-zinc-100 border border-zinc-200 text-xs text-zinc-600 flex items-center gap-2 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-400 shrink-0" />
                  <span>Saat ini outlet sedang tutup. Akan buka sesuai jadwal di atas.</span>
                </div>
              )}
            </div>

            {/* Contact & Reservation */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-zinc-200/80 space-y-4">
              <h3 className="font-bold text-lg text-zinc-900 font-display">
                Kontak & Reservasi Meja
              </h3>
              <p className="text-xs text-zinc-600">
                Untuk reservasi acara komunitas, ulang tahun, atau pemesanan katering, hubungi kami via WhatsApp:
              </p>

              <div className="flex items-center gap-3 pt-1">
                <a
                  href={`https://wa.me/${(settings.whatsapp || "").replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white py-3 px-4 rounded-xl text-xs font-bold transition-all shadow cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Chat WhatsApp (+{settings.whatsapp || "6281234567890"})</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Col: Google Maps Embed & Facilities */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-3xl p-4 shadow-sm border border-zinc-200/80 h-[420px] overflow-hidden flex flex-col">
              <div className="relative w-full h-full rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-200">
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

            {/* Facilities Summary */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-zinc-200/80 space-y-4">
              <h3 className="font-bold text-base text-zinc-900 font-display">
                Fasilitas Outlet:
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-zinc-700">
                <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-mene-orange" />
                  <span>Indoor AC Dingin</span>
                </div>
                <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-mene-orange" />
                  <span>Outdoor Smoking Area</span>
                </div>
                <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-mene-orange" />
                  <span>Free High Wi-Fi</span>
                </div>
                <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-mene-orange" />
                  <span>Colokan Banyak</span>
                </div>
                <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-mene-orange" />
                  <span>Toilet Bersih</span>
                </div>
                <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-mene-orange" />
                  <span>Parkir Motor & Mobil</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
