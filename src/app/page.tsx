import Link from "next/link";
import Image from "next/image";
import {
  QrCode,
  Coffee,
  UtensilsCrossed,
  Soup,
  Sparkles,
  Wifi,
  Zap,
  MapPin,
  Clock,
  ArrowRight,
  ChevronRight,
  Star,
  CheckCircle2,
  Utensils,
  MessageSquareHeart,
  BookOpen,
} from "lucide-react";
import { getMenuItems, getArticles, getCafeSettings, getFeedbacks } from "@/lib/data/store";
import { formatRupiah } from "@/lib/utils";
import FeedbackSection from "@/components/FeedbackSection";
import InstagramGallery from "@/components/InstagramGallery";
import HeroStatusBadge from "@/components/HeroStatusBadge";
import { DEFAULT_HERO_IMAGE } from "@/lib/image-upload";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const [menuItems, articles, settings, feedbacks] = await Promise.all([
    getMenuItems(),
    getArticles(),
    getCafeSettings(),
    getFeedbacks(),
  ]);

  const isOpenToday = settings.is_open_today !== false;
  const statusText = settings.status_badge_text || (isOpenToday ? "Buka Hari Ini" : "Tutup Sementara");
  const statusSubtext = settings.status_badge_subtext || (isOpenToday ? "Dine-in & Takeaway" : "Buka kembali besok");

  // Pick top 6 best seller items
  const bestSellers = menuItems
    .filter((item) => item.is_bestseller)
    .slice(0, 6);

  // Top 3 articles
  const latestArticles = articles.slice(0, 3);

  return (
    <div className="space-y-20 pb-20">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Text & CTA */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-mene-orange/10 border border-mene-orange/20 text-mene-orange text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{settings.tagline || "Modern Coffee, Steak & Noodle Bar"}</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-zinc-900 font-display tracking-tight leading-[1.15]">
                Nikmati Kopi Pilihan,{" "}
                <span className="text-mene-orange relative inline-block">
                  Steak Juicy
                  <svg
                    className="absolute -bottom-2 left-0 w-full text-mene-orange/30 -z-10"
                    viewBox="0 0 100 20"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M0 10 Q 50 0, 100 10"
                      stroke="currentColor"
                      strokeWidth="6"
                      fill="transparent"
                    />
                  </svg>
                </span>{" "}
                & Bakmie Gurih.
              </h1>

              <p className="text-base sm:text-lg text-zinc-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Perpaduan sempurna antara aroma kopi artisan, renyahnya steak ayam & sapi dengan saus spesial, serta semangkuk bakmie kuah kari hangat. Cukup scan barcode di meja Anda untuk melihat menu lengkap dan pesan langsung ke kasir.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link
                  href="/menu"
                  className="w-full sm:w-auto flex items-center justify-center gap-3 bg-mene-orange hover:bg-mene-orange-dark text-white px-8 py-4 rounded-2xl font-bold text-base shadow-lg hover:shadow-xl hover:shadow-mene-orange/20 transition-all active:scale-95"
                >
                  <QrCode className="w-5 h-5" />
                  <span>Buka Menu Digital Meja</span>
                </Link>

                <Link
                  href="/lokasi"
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-200 px-6 py-4 rounded-2xl font-semibold text-base transition-all"
                >
                  <MapPin className="w-4 h-4 text-mene-orange" />
                  <span>Lokasi & Jam Buka</span>
                </Link>
              </div>

              {/* Highlights Feature Bar */}
              <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-zinc-200/80 text-left">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-orange-100/70 text-mene-orange">
                    <Coffee className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-zinc-900">Biji Pilihan</span>
                    <span className="text-[11px] text-zinc-500">Espresso & Gula Aren</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-orange-100/70 text-mene-orange">
                    <UtensilsCrossed className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-zinc-900">Steak Mulai 22k</span>
                    <span className="text-[11px] text-zinc-500">Porsi Mengenyangkan</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-orange-100/70 text-mene-orange">
                    <Wifi className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-zinc-900">Free High Wi-Fi</span>
                    <span className="text-[11px] text-zinc-500">Colokan Banyak</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-orange-100/70 text-mene-orange">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-zinc-900">Scan QR Meja</span>
                    <span className="text-[11px] text-zinc-500">Menu Digital Praktis</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Visual Card with Animations */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Background decorative blob with pulse-glow animation */}
                <div className="absolute -inset-4 bg-gradient-to-tr from-mene-orange/30 via-amber-200/50 to-orange-100/40 rounded-3xl blur-2xl transform -rotate-2 animate-pulse-glow" />

                {/* Floating Top-Right Status Badge (Dynamic from Admin & Live Polling) */}
                <HeroStatusBadge initialSettings={settings} />

                {/* Main Card */}
                <div className="relative bg-white rounded-3xl p-4 sm:p-6 shadow-2xl border border-zinc-200/70 space-y-4 sm:space-y-6 transition-transform duration-500 hover:scale-[1.01] mb-6 sm:mb-0">
                  {/* Top Image Banner */}
                  <div className="relative h-60 sm:h-72 w-full rounded-2xl overflow-hidden shadow-inner bg-zinc-900 group">
                    <Image
                      src={settings.hero_image || DEFAULT_HERO_IMAGE}
                      alt={`Suasana Cafe ${settings.name || "Mene"}`}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                    <div className="absolute top-4 left-4">
                      <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 shadow-sm">
                        <div className="relative w-5 h-5">
                          <Image
                            src="/images/logo-icon.png"
                            alt="mene"
                            fill
                            className="object-contain"
                          />
                        </div>
                        <span className="text-xs font-bold text-zinc-900">{settings.name || "mene ngopi"} Official</span>
                      </div>
                    </div>

                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                        Signature Dine-in Experience
                      </span>
                      <h3 className="text-base sm:text-lg font-bold font-display leading-tight sm:leading-normal">
                        Kopi Susu MENE & Crispy Steak
                      </h3>
                      <p className="text-xs text-zinc-300 mt-0.5">
                        Menu paling favorit yang wajib dicoba saat mampir.
                      </p>
                    </div>
                  </div>

                  {/* QR Scan Quick Access Preview */}
                  <div className="bg-mene-cream/60 rounded-2xl p-3.5 sm:p-4 border border-mene-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="bg-mene-orange text-white p-2.5 sm:p-3 rounded-xl shadow-sm shrink-0">
                        <QrCode className="w-5 h-5 sm:w-6 sm:h-6" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[10px] sm:text-xs font-bold uppercase tracking-wider text-mene-orange">
                          Dine-In Customer
                        </span>
                        <h4 className="text-xs sm:text-sm font-bold text-zinc-900 leading-tight">
                          Scan Barcode di Meja Anda
                        </h4>
                        <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug">
                          Lihat foto menu & rincian harga lengkap
                        </p>
                      </div>
                    </div>

                    <Link
                      href="/menu"
                      className="w-full sm:w-auto justify-center bg-zinc-900 hover:bg-mene-orange text-white text-xs font-bold px-4 py-2.5 sm:py-2 rounded-xl transition-all shrink-0 flex items-center gap-1.5 shadow-2xs active:scale-98"
                    >
                      <span>Buka Menu</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Floating Bottom-Left Review Badge */}
                <div className="absolute -bottom-10 -left-2 sm:-left-5 bg-white/95 backdrop-blur-md rounded-2xl p-2.5 sm:p-3.5 px-3.5 sm:px-4 shadow-2xl border border-zinc-200/80 flex items-center gap-2.5 sm:gap-3 animate-float z-30">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center font-bold shadow-sm shrink-0">
                    <Star className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-zinc-900">
                      <span>4.9 / 5.0</span>
                      <span className="text-amber-500 text-[10px]">★★★★★</span>
                    </div>
                    <p className="text-[10px] sm:text-[11px] text-zinc-500 font-medium">Favorit Kopi & Steak</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* THE THREE PILLARS (COFFEE - STEAK - NOODLE) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-mene-orange">
            Kelezatan Lengkap Satu Tempat
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 font-display">
            Coffee, Steak & Noodle
          </h2>
          <p className="text-sm sm:text-base text-zinc-600">
            Tak perlu bingung memilih. Di Mene, nikmati kombinasi kuliner favorit tanpa kompromi rasa.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Pillar 1: Coffee */}
          <div className="bg-white rounded-3xl p-6 border border-zinc-200/80 hover:shadow-xl hover:-translate-y-1 transition-all group flex flex-col justify-between">
            <div className="space-y-4">
              <div className="relative h-48 rounded-2xl overflow-hidden bg-zinc-100">
                <Image
                  src="https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=800&auto=format&fit=crop"
                  alt="Kopi Mene"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
                  <Coffee className="w-3.5 h-3.5 text-mene-orange" />
                  <span>Artisan Coffee</span>
                </div>
              </div>
              <h3 className="text-xl font-bold text-zinc-900 font-display">
                Kopi & Minuman Segar
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Dari Kopi MENE gula aren yang gurih creamy, manual brew V60, espresso base, matcha latte, hingga aneka mocktail buah segar.
              </p>
            </div>
            <div className="pt-6 border-t border-zinc-100 mt-6">
              <Link
                href="/menu"
                className="text-xs font-bold text-mene-orange flex items-center gap-1 group-hover:underline"
              >
                <span>Lihat Pilihan Minuman</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Pillar 2: Steak */}
          <div className="bg-white rounded-3xl p-6 border border-zinc-200/80 hover:shadow-xl hover:-translate-y-1 transition-all group flex flex-col justify-between">
            <div className="space-y-4">
              <div className="relative h-48 rounded-2xl overflow-hidden bg-zinc-100">
                <Image
                  src="https://images.unsplash.com/photo-1600891964599-f61ba0e24092?q=80&w=800&auto=format&fit=crop"
                  alt="Steak Mene"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
                  <UtensilsCrossed className="w-3.5 h-3.5 text-mene-orange" />
                  <span>Crispy & Beef Steak</span>
                </div>
              </div>
              <h3 className="text-xl font-bold text-zinc-900 font-display">
                Steak Lezat Bersahabat
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Crispy Steak ayam renyah keemasan, Beef Steak empuk dengan saus mushroom gurih, hingga Big Bites platter untuk makan ramai-ramai.
              </p>
            </div>
            <div className="pt-6 border-t border-zinc-100 mt-6">
              <Link
                href="/menu"
                className="text-xs font-bold text-mene-orange flex items-center gap-1 group-hover:underline"
              >
                <span>Lihat Varian Steak</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Pillar 3: Noodle & Dimsum */}
          <div className="bg-white rounded-3xl p-6 border border-zinc-200/80 hover:shadow-xl hover:-translate-y-1 transition-all group flex flex-col justify-between">
            <div className="space-y-4">
              <div className="relative h-48 rounded-2xl overflow-hidden bg-zinc-100">
                <Image
                  src="https://images.unsplash.com/photo-1569718212165-3a8278d5f624?q=80&w=800&auto=format&fit=crop"
                  alt="Bakmie & Noodle"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
                  <Soup className="w-3.5 h-3.5 text-mene-orange" />
                  <span>Noodle & Dimsum</span>
                </div>
              </div>
              <h3 className="text-xl font-bold text-zinc-900 font-display">
                Bakmie & Aneka Dimsum
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Bakmie kuah kari kental yang menghangatkan, bakmie ayam panggang smokey, rice bowl taichan, serta aneka dimsum mentai lezat.
              </p>
            </div>
            <div className="pt-6 border-t border-zinc-100 mt-6">
              <Link
                href="/menu"
                className="text-xs font-bold text-mene-orange flex items-center gap-1 group-hover:underline"
              >
                <span>Lihat Varian Bakmie & Dimsum</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* MENE BAKEHOUSE SUB-BRAND SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[32px] sm:rounded-[40px] bg-gradient-to-br from-amber-50 via-orange-50/40 to-stone-50 border border-amber-200/80 p-8 sm:p-12 lg:p-16 shadow-lg">
          {/* Subtle background decoration */}
          <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-amber-200/30 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-80 h-80 bg-orange-200/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left: Brand Intro & Story */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-amber-300/80 text-amber-900 text-xs font-bold shadow-xs">
                <span className="text-sm">🥐</span>
                <span className="uppercase tracking-wider">Sub-Brand Spesial</span>
                <span className="text-amber-300">•</span>
                <span className="text-zinc-600 font-medium">Satu Lokasi, Stand Khusus</span>
              </div>

              <div className="space-y-3">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-900 font-display tracking-tight leading-tight">
                  MENE. <span className="text-amber-800">BAKEHOUSE</span>
                </h2>
                <p className="text-base sm:text-lg text-zinc-700 font-medium">
                  Artisan Pastry & Bakery — Dipanggang Hangat Setiap Hari di Gerai Mene
                </p>
                <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
                  Menikmati kopi kini makin sempurna dengan aneka viennoiserie dan pastry renyah khas <strong>Mene Bakehouse</strong>. Hadir di stand khusus dalam gerai Mene, kami menyajikan butter croissant autentik, cromboloni lumer, dan aneka artisan pastry yang dipanggang segar setiap pagi menggunakan bahan premium terbaik.
                </p>
              </div>

              {/* Feature Points */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                <div className="flex items-start gap-3 bg-white/90 p-3.5 rounded-2xl border border-amber-200/70 shadow-xs">
                  <span className="text-lg">🥐</span>
                  <div>
                    <h4 className="text-xs font-bold text-zinc-900">Fresh from the Oven</h4>
                    <p className="text-[11px] text-zinc-600 mt-0.5">Dipanggang segar setiap pagi dengan aroma buttery yang memikat.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 bg-white/90 p-3.5 rounded-2xl border border-amber-200/70 shadow-xs">
                  <span className="text-lg">🧈</span>
                  <div>
                    <h4 className="text-xs font-bold text-zinc-900">100% French Butter</h4>
                    <p className="text-[11px] text-zinc-600 mt-0.5">Tekstur berlapis renyah (flaky) di luar, lembut lumer di dalam.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 bg-white/90 p-3.5 rounded-2xl border border-amber-200/70 shadow-xs">
                  <span className="text-lg">☕</span>
                  <div>
                    <h4 className="text-xs font-bold text-zinc-900">Perfect Coffee Pairing</h4>
                    <p className="text-[11px] text-zinc-600 mt-0.5">Pasangan serasi untuk secangkir Latte, Americano, maupun Kopi MENE.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 bg-white/90 p-3.5 rounded-2xl border border-amber-200/70 shadow-xs">
                  <span className="text-lg">📍</span>
                  <div>
                    <h4 className="text-xs font-bold text-zinc-900">Satu Tempat, Berbeda Stand</h4>
                    <p className="text-[11px] text-zinc-600 mt-0.5">Berada di dalam outlet Mene. Pesan kopi di kasir, pastry di stand Bakehouse!</p>
                  </div>
                </div>
              </div>

              {/* CTAs */}
              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/menu?type=pastry"
                  className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-black text-white px-6 py-3.5 rounded-2xl font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95"
                >
                  <span>Lihat Menu Mene Bakehouse</span>
                  <ArrowRight className="w-4 h-4 text-amber-400" />
                </Link>
                <Link
                  href="/lokasi"
                  className="inline-flex items-center gap-2 bg-white hover:bg-amber-100/50 text-amber-950 border border-amber-300 px-5 py-3.5 rounded-2xl font-semibold text-xs sm:text-sm transition-all shadow-xs"
                >
                  <MapPin className="w-4 h-4 text-amber-600" />
                  <span>Kunjungi Stand di Outlet</span>
                </Link>
              </div>
            </div>

            {/* Right: Visual Brand Card */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-xl space-y-6">
                <div className="relative aspect-[16/9] w-full bg-white rounded-2xl overflow-hidden border border-amber-100 flex items-center justify-center p-6">
                  <Image
                    src="/images/mene-bakehouse.png"
                    alt="MENE BAKEHOUSE Logo"
                    fill
                    className="object-contain p-4"
                    priority
                  />
                </div>

                <div className="space-y-3 text-center">
                  <span className="inline-block text-[11px] font-bold tracking-widest uppercase text-amber-800 bg-amber-100/80 px-3 py-1 rounded-full">
                    Artisan Viennoiserie & Bakery
                  </span>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    Nikmati croissant hangat langsung dari oven kami saat Anda bekerja, santai, atau berkumpul bersama sahabat di Mene.
                  </p>
                </div>

                <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500">
                  <span className="flex items-center gap-1.5 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Tersedia Setiap Hari
                  </span>
                  <span className="font-semibold text-amber-900">Stand Khusus Pastry</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BEST SELLER MENU SHOWCASE */}
      <section className="bg-zinc-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-mene-orange">
                Menu Terfavorit
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold font-display mt-1">
                Best Seller di Meja Pelanggan
              </h2>
            </div>
            <Link
              href="/menu"
              className="inline-flex items-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white px-5 py-2.5 rounded-full text-sm font-bold transition-all shadow"
            >
              <span>Jelajahi Semua 60+ Menu</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {bestSellers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {bestSellers.map((item) => (
                <div
                  key={item.id}
                  className="bg-zinc-800/80 rounded-2xl overflow-hidden border border-zinc-700/60 hover:border-mene-orange/60 transition-all flex flex-col justify-between"
                >
                  <div className="relative aspect-[16/10] w-full bg-zinc-900">
                    <Image
                      src={item.image_url}
                      alt={item.name}
                      fill
                      className="object-cover"
                      loading="lazy"
                    />
                    <div className="absolute top-3 left-3 bg-amber-500 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow">
                      <Star className="w-3 h-3 fill-current" />
                      <span>Best Seller</span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-mene-orange tracking-wider">
                        {item.category_name}
                      </span>
                      <h3 className="text-lg font-bold text-white font-display mt-0.5">
                        {item.name}
                      </h3>
                      <p className="text-xs text-zinc-400 line-clamp-2 mt-1.5 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-zinc-700/60 flex items-center justify-between">
                      <span className="text-lg font-extrabold text-white font-display">
                        {formatRupiah(item.price)}
                      </span>
                      <Link
                        href="/menu"
                        className="text-xs font-semibold text-mene-orange hover:text-white transition-colors"
                      >
                        Lihat di Menu &rarr;
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-zinc-800/60 rounded-3xl p-10 text-center border border-zinc-700/60 space-y-3 max-w-lg mx-auto">
              <Coffee className="w-10 h-10 text-mene-orange mx-auto opacity-80" />
              <h3 className="text-lg font-bold text-white font-display">
                Menu Pilihan Sedang Disiapkan
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Daftar menu andalan kami sedang diperbarui. Anda dapat menjelajahi katalog menu lengkap atau menghubungi barista kami di outlet.
              </p>
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white px-5 py-2.5 rounded-full text-xs font-bold transition-all shadow"
              >
                <span>Buka Katalog Menu</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* HOW TO ORDER VIA BARCODE (DINE-IN GUIDE) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-mene-orange/10 via-amber-50 to-white rounded-3xl p-8 sm:p-12 border border-mene-orange/20">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-mene-orange">
              Cara Praktis Melihat Menu
            </span>
            <h2 className="text-3xl font-extrabold text-zinc-900 font-display">
              Scan Barcode di Meja, Pesan di Kasir
            </h2>
            <p className="text-sm text-zinc-600">
              Pengalaman bersantap yang lebih cepat dan nyaman dalam 3 langkah mudah.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-100 space-y-4 text-center">
              <div className="w-14 h-14 rounded-2xl bg-mene-orange/10 text-mene-orange flex items-center justify-center mx-auto text-xl font-extrabold font-display">
                1
              </div>
              <h3 className="text-base font-bold text-zinc-900">Scan Barcode Meja</h3>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Arahkan kamera smartphone Anda ke QR code yang terpasang di atas meja. Tidak perlu instalasi aplikasi apapun.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-100 space-y-4 text-center">
              <div className="w-14 h-14 rounded-2xl bg-mene-orange/10 text-mene-orange flex items-center justify-center mx-auto text-xl font-extrabold font-display">
                2
              </div>
              <h3 className="text-base font-bold text-zinc-900">Pilih Menu Favorit</h3>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Jelajahi foto, deskripsi, harga, dan ketersediaan menu secara lengkap langsung dari layar smartphone Anda.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-100 space-y-4 text-center">
              <div className="w-14 h-14 rounded-2xl bg-mene-orange/10 text-mene-orange flex items-center justify-center mx-auto text-xl font-extrabold font-display">
                3
              </div>
              <h3 className="text-base font-bold text-zinc-900">Antri & Pesan ke Kasir</h3>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Menuju ke kasir untuk menyebutkan menu pilihan Anda dan menyelesaikan pembayaran (QRIS, Tunai, atau Kartu).
              </p>
            </div>
          </div>

          <div className="text-center mt-10">
            <Link
              href="/menu"
              className="inline-flex items-center gap-2 bg-mene-dark hover:bg-black text-white px-7 py-3 rounded-full text-sm font-bold shadow transition-all"
            >
              <QrCode className="w-4 h-4 text-mene-orange" />
              <span>Buka Menu Digital Sekarang</span>
            </Link>
          </div>
        </div>
      </section>

      {/* SEO ARTICLES & BLOG (INSPIRATION: FORE COFFEE) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-mene-orange">
              Artikel & Cerita Kopi
            </span>
            <h2 className="text-3xl font-extrabold text-zinc-900 font-display mt-1">
              Seputar Kopi, Kuliner & Gaya Hidup
            </h2>
            <p className="text-sm text-zinc-600 mt-1">
              Panduan memilih kopi favorit, resep racikan, dan rekomendasi menu nongkrong asik.
            </p>
          </div>

          <Link
            href="/artikel"
            className="text-sm font-bold text-mene-orange flex items-center gap-1 hover:underline"
          >
            <span>Lihat Semua Artikel</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {latestArticles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {latestArticles.map((art) => (
              <article
                key={art.id}
                className="bg-white rounded-3xl overflow-hidden border border-zinc-200/80 hover:shadow-lg transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="relative aspect-[16/9] w-full bg-zinc-100 overflow-hidden">
                    <Image
                      src={art.cover_image}
                      alt={art.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md text-zinc-900 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                      {art.category}
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-2 text-xs text-zinc-500 mb-2">
                      <span>{art.reading_time_minutes} menit baca</span>
                      <span>•</span>
                      <span>{art.author}</span>
                    </div>
                    <h3 className="font-bold text-lg text-zinc-900 group-hover:text-mene-orange transition-colors font-display line-clamp-2">
                      {art.title}
                    </h3>
                    <p className="text-xs text-zinc-600 line-clamp-3 mt-2 leading-relaxed">
                      {art.excerpt}
                    </p>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  <Link
                    href={`/artikel/${art.slug}`}
                    className="text-xs font-bold text-mene-orange flex items-center gap-1 group-hover:underline"
                  >
                    <span>Baca Selengkapnya</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-10 text-center border border-dashed border-zinc-200 space-y-2 max-w-lg mx-auto">
            <BookOpen className="w-8 h-8 text-zinc-300 mx-auto" />
            <p className="text-sm font-bold text-zinc-700">
              Belum Ada Artikel yang Diterbitkan
            </p>
            <p className="text-xs text-zinc-500">
              Artikel edukasi kopi dan cerita menarik akan segera dipublikasikan di sini.
            </p>
          </div>
        )}
      </section>

      {/* FACILITIES & AMBIANCE */}
      <section className="bg-white border-y border-zinc-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-mene-orange">
              Fasilitas Lengkap
            </span>
            <h2 className="text-3xl font-extrabold text-zinc-900 font-display">
              Tempat Nyaman untuk Segala Agenda
            </h2>
            <p className="text-sm text-zinc-600">
              Mulai dari Work From Cafe (WFC), meeting santai, kencan, hingga kumpul keluarga besar.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="p-5 rounded-2xl bg-mene-cream/60 border border-mene-border text-center space-y-2">
              <div className="w-12 h-12 rounded-xl bg-orange-100 text-mene-orange flex items-center justify-center mx-auto">
                <Wifi className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-zinc-900">High-Speed Wi-Fi</h3>
              <p className="text-xs text-zinc-500">Koneksi stabil cocok untuk kerja & meeting virtual</p>
            </div>

            <div className="p-5 rounded-2xl bg-mene-cream/60 border border-mene-border text-center space-y-2">
              <div className="w-12 h-12 rounded-xl bg-orange-100 text-mene-orange flex items-center justify-center mx-auto">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-zinc-900">Banyak Colokan Listrik</h3>
              <p className="text-xs text-zinc-500">Stopkontak tersedia di hampir semua sudut meja</p>
            </div>

            <div className="p-5 rounded-2xl bg-mene-cream/60 border border-mene-border text-center space-y-2">
              <div className="w-12 h-12 rounded-xl bg-orange-100 text-mene-orange flex items-center justify-center mx-auto">
                <Coffee className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-zinc-900">Indoor AC & Outdoor</h3>
              <p className="text-xs text-zinc-500">Ruangan dingin bebas asap & area merokok yang asri</p>
            </div>

            <div className="p-5 rounded-2xl bg-mene-cream/60 border border-mene-border text-center space-y-2">
              <div className="w-12 h-12 rounded-xl bg-orange-100 text-mene-orange flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-zinc-900">Musholla & Parkir Luas</h3>
              <p className="text-xs text-zinc-500">Ibadah tenang dan area parkir mobil/motor leluasa</p>
            </div>
          </div>
        </div>
      </section>

      {/* KRITIK & SARAN SECTION */}
      <FeedbackSection initialFeedbacks={feedbacks} />

      {/* INSTAGRAM GALLERY (FORE COFFEE STYLE) */}
      <InstagramGallery />

      {/* CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-mene-dark text-white p-8 sm:p-14 overflow-hidden border border-zinc-800 shadow-2xl">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-mene-orange/20 blur-3xl" />
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-mene-orange">
              Siap Menikmati Hari Ini?
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold font-display leading-tight">
              Mampir ke Mene Ngopi Sekarang atau Jelajahi Menu Lengkapnya
            </h2>
            <p className="text-sm sm:text-base text-zinc-300">
              Temukan racikan kopi terbaik, aneka steak mengenyangkan, dan keramahan pelayanan kami.
            </p>
            <div className="pt-4 flex flex-wrap gap-4">
              <Link
                href="/menu"
                className="bg-mene-orange hover:bg-mene-orange-dark text-white px-8 py-3.5 rounded-2xl font-bold text-sm shadow-md transition-all active:scale-95 flex items-center gap-2"
              >
                <QrCode className="w-4 h-4" />
                <span>Buka Menu Digital</span>
              </Link>
              <Link
                href="/lokasi"
                className="bg-zinc-800 hover:bg-zinc-700 text-white px-6 py-3.5 rounded-2xl font-semibold text-sm transition-all"
              >
                Petunjuk Arah Google Maps
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
