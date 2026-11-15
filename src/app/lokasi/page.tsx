import Link from "next/link";
import {
  MapPin,
  Clock,
  Phone,
  Send,
  Navigation,
  Wifi,
  Car,
  Coffee,
  CheckCircle2,
} from "lucide-react";
import { getCafeSettings } from "@/lib/data/store";

export const metadata = {
  title: "Lokasi & Jam Operasional | mene. Coffee, Steak & Noodle",
  description:
    "Kunjungi outlet Mene Ngopi. Cek rute petunjuk arah Google Maps, jam operasional hari kerja & akhir pekan, serta fasilitas indoor AC dan area outdoor.",
};

export default async function LocationPage() {
  const settings = await getCafeSettings();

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
            Temukan kenyamanan ngopi santai dan santap nikmat di outlet {settings.name || "Mene"}. Kami siap menyambut Anda setiap hari.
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
                  <p className="text-xs text-zinc-500">{settings.name} {settings.tagline ? `(${settings.tagline})` : ""}</p>
                </div>
              </div>

              <p className="text-sm text-zinc-700 leading-relaxed font-medium">
                {settings.address}, {settings.city} {settings.postal_code}
              </p>

              <div className="pt-2">
                <a
                  href={settings.gmaps_link}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white py-3 px-4 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-98"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Buka Petunjuk Arah di Google Maps</span>
                </a>
              </div>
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
                    {settings.opening_hours.weekdays}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 border border-zinc-100">
                  <span className="font-semibold text-zinc-800">Sabtu - Minggu</span>
                  <span className="font-bold text-mene-orange">
                    {settings.opening_hours.weekends}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Saat ini kami buka dan siap melayani pesanan Anda!</span>
              </div>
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
                  href={`https://wa.me/${settings.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white py-3 px-4 rounded-xl text-xs font-bold transition-all shadow"
                >
                  <Send className="w-4 h-4" />
                  <span>Chat WhatsApp (+{settings.whatsapp})</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Col: Google Maps Embed & Facilities */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-3xl p-4 shadow-sm border border-zinc-200/80 h-[420px] overflow-hidden flex flex-col">
              <div className="relative w-full h-full rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-200">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126922.118!2d106.75!3d-6.22!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNsKwMTMnMTIuMCJTIDEwNsKwNDUnMDAuMCJF!5e0!3m2!1sid!2sid!4v1600000000000!5m2!1sid!2sid"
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
                Fasilitas Outlet Mene:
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
                  <span>Colokan di Setiap Meja</span>
                </div>
                <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-mene-orange" />
                  <span>Musholla Nyaman</span>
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

