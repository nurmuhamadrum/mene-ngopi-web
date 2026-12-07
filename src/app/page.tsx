import Link from "next/link";
import Image from "next/image";
import BlurImage from "@/components/BlurImage";
import { QrCode, MapPin, ArrowRight, ArrowUpRight } from "lucide-react";
import { getMenuItems, getCafeSettings } from "@/lib/data/store";
import { formatRupiah } from "@/lib/utils";
import InstagramGallery from "@/components/InstagramGallery";
import HeroStatusBadge from "@/components/HeroStatusBadge";
import { DEFAULT_HERO_IMAGE } from "@/lib/image-upload";
import { buildHomeJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const [menuItems, settings] = await Promise.all([
    getMenuItems(),
    getCafeSettings(),
  ]);

  // Avoid Unsplash stock fallback on hero if DB still has legacy stock URL
  const heroImageSrc =
    settings.hero_image && !settings.hero_image.includes("images.unsplash.com")
      ? settings.hero_image
      : DEFAULT_HERO_IMAGE;

  // Pick top 6 best seller items (avoiding stock Unsplash URLs)
  const bestSellers = menuItems
    .filter(
      (item) =>
        item.is_bestseller &&
        (!item.image_url || !item.image_url.includes("images.unsplash.com"))
    )
    .slice(0, 6);

  const homeJsonLd = buildHomeJsonLd(settings);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />

      <div>
        {/* 1. HERO SECTION — Clean Editorial Grid on Warm Cream (No Orbs, No Pills, No Fake Stars) */}
        <section className="relative bg-mene-cream border-b border-zinc-900/10 pt-10 pb-14 lg:pt-16 lg:pb-20">
          <div className="pointer-events-none absolute inset-0 bg-mene-hero-grid" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Column */}
              <div className="lg:col-span-7 space-y-6">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-mene-orange">
                    {settings.tagline || "Coffee / Steak / Noodle"}
                  </p>
                  <span className="hidden sm:inline text-zinc-300">|</span>
                  <HeroStatusBadge initialSettings={settings} />
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold text-zinc-900 font-display tracking-tight leading-[1.08]">
                  Kopi pilihan, steak hangat, dan bakmie dalam satu ruang santai.
                </h1>

                <p className="text-base text-zinc-600 max-w-xl leading-relaxed">
                  Di <span className="text-zinc-900 font-medium">Mene Ngopi</span> (menengopi), nikmati racikan kopi gula aren, steak ayam &amp; sapi, bakmie kuah kari, serta roti panggang segar dari{" "}
                  <span className="text-zinc-900 font-medium">Mene Bakehouse</span>.
                </p>

                <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <Link
                    href="/menu"
                    className="inline-flex items-center justify-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white px-6 py-3.5 rounded-xl font-medium text-sm transition-colors"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>Buka Menu Digital</span>
                  </Link>

                  <Link
                    href="/lokasi"
                    className="inline-flex items-center justify-center gap-2 bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-300 px-6 py-3.5 rounded-xl font-medium text-sm transition-colors"
                  >
                    <MapPin className="w-4 h-4 text-mene-orange" />
                    <span>Lokasi &amp; Jam Buka</span>
                  </Link>
                </div>

                {/* Quiet Editorial Meta Row (No Icon Card Grid) */}
                <div className="pt-5 border-t border-zinc-900/10 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-500">
                  <span>100% Gula Aren</span>
                  <span className="text-zinc-300">/</span>
                  <span>Steak Mulai Rp 22.000</span>
                  <span className="text-zinc-300">/</span>
                  <span>Wi-Fi &amp; Colokan</span>
                  <span className="text-zinc-300">/</span>
                  <span>Indoor AC &amp; Outdoor</span>
                </div>
              </div>

              {/* Right Column: Clean Grounded Photo Frame */}
              <div className="lg:col-span-5">
                <div className="bg-white rounded-2xl p-3 border border-zinc-900/10 shadow-sm space-y-3">
                  <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-zinc-100">
                    <BlurImage
                      src={heroImageSrc}
                      alt={`Outlet ${settings.name || "Mene Ngopi"}`}
                      fill
                      className="object-cover"
                      priority
                    />
                  </div>

                  <div className="px-2 pb-1 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-zinc-900 truncate">
                        Menu Digital Meja — {settings.name || "mene."}
                      </p>
                      <p className="text-xs text-zinc-500 truncate">
                        Scan QR di meja untuk cek harga &amp; ketersediaan
                      </p>
                    </div>
                    <Link
                      href="/menu"
                      className="inline-flex items-center gap-1 text-xs font-medium text-mene-orange hover:underline shrink-0"
                    >
                      <span>Menu</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. MENE BAKEHOUSE — Warm Linen with Subtle Paper Dot Texture */}
        <section className="bg-[#F2EAE0] bg-mene-dots border-b border-zinc-900/10 py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-2xl border border-zinc-900/10 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-amber-800">
                  Sub-Brand Pastry — Satu Lokasi
                </p>

                <h2 className="text-2xl sm:text-3xl font-semibold text-zinc-900 font-display tracking-tight">
                  Mene Bakehouse
                </h2>

                <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-xl">
                  Stand khusus pastry di dalam gerai Mene Ngopi. <span className="text-zinc-900 font-medium">Mene Bakehouse</span> (menebakehouse) memanggang butter croissant, pain au chocolat, dan cromboloni segar setiap pagi.
                </p>

                <div className="pt-1 flex flex-wrap items-center gap-4">
                  <Link
                    href="/menu?type=pastry"
                    className="inline-flex items-center gap-2 bg-mene-dark hover:bg-mene-orange text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-colors"
                  >
                    <span>Lihat Menu Bakehouse</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <span className="text-xs text-zinc-500">
                    100% French butter • Dipanggang tiap pagi
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-xl bg-[#FAF7F2] border border-zinc-200/80 p-6 space-y-4">
                  <div className="relative aspect-[16/9] w-full">
                    <Image
                      src="/images/mene-bakehouse.png"
                      alt="Mene Bakehouse"
                      fill
                      className="object-contain p-3"
                    />
                  </div>
                  <div className="pt-3 border-t border-zinc-200/80 flex items-center justify-between text-xs text-zinc-500">
                    <span>Tersedia setiap hari</span>
                    <span className="text-zinc-800 font-medium">Stand Khusus Pastry</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. BEST SELLER MENU SHOWCASE — Deep Espresso + Subtle Hairline Grid (No Orbs) */}
        <section className="bg-mene-dark bg-mene-dark-mesh text-white py-12 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 border-b border-zinc-800 pb-4 sm:pb-6">
              <div className="space-y-1.5">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-mene-orange">
                  Menu Pilihan
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold font-display tracking-tight">
                  Favorit di Meja Pelanggan
                </h2>
              </div>
              <Link
                href="/menu"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300 hover:text-mene-orange transition-colors"
              >
                <span>Lihat semua menu</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {bestSellers.length > 0 ? (
              <div className="space-y-3 sm:space-y-0">
                <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-2 -mx-4 px-5 scroll-px-5 no-scrollbar sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-6 sm:overflow-visible sm:mx-0 sm:px-0 sm:scroll-px-0 sm:pb-0">
                  {bestSellers.map((item) => (
                    <Link
                      key={item.id}
                      href="/menu"
                      className="group w-[68vw] max-w-[240px] shrink-0 snap-start sm:w-auto sm:max-w-none bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800 hover:border-zinc-600 transition-colors flex flex-col justify-between"
                    >
                      <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full bg-zinc-800 overflow-hidden">
                        <BlurImage
                          src={item.image_url}
                          alt={item.name}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                      </div>

                      <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between space-y-2.5 sm:space-y-4">
                        <div>
                          <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-zinc-400 truncate">
                            {item.category_name}
                          </p>
                          <h3 className="text-sm sm:text-base font-medium text-white font-display mt-0.5 sm:mt-1 line-clamp-1 group-hover:text-mene-orange transition-colors">
                            {item.name}
                          </h3>
                          {item.description && (
                            <p className="hidden sm:block text-xs text-zinc-400 sm:line-clamp-2 mt-1.5 leading-relaxed">
                              {item.description}
                            </p>
                          )}
                        </div>

                        <div className="pt-2.5 sm:pt-3 border-t border-zinc-800 flex items-center justify-between text-xs sm:text-sm">
                          <span className="font-medium text-white">
                            {formatRupiah(item.price)}
                          </span>
                          <span className="text-xs text-zinc-400 group-hover:text-white transition-colors">
                            Detail &rarr;
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
                <p className="sm:hidden text-xs text-zinc-500">
                  Geser ke samping untuk melihat menu favorit lainnya &rarr;
                </p>
              </div>
            ) : (
              <div className="rounded-2xl p-8 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-base font-medium text-white">
                    Katalog menu digital tersedia lengkap di halaman menu
                  </p>
                  <p className="text-xs text-zinc-400">
                    Cek pilihan kopi, steak, bakmie, dan pastry Mene Bakehouse terbaru.
                  </p>
                </div>
                <Link
                  href="/menu"
                  className="inline-flex items-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors shrink-0"
                >
                  <span>Buka Katalog Menu</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* 4. INSTAGRAM GALLERY — Clean Warm Paper Surface with Subtle Dots */}
        <div className="bg-white bg-mene-dots border-b border-zinc-900/10 py-10 sm:py-12">
          <InstagramGallery />
        </div>

        {/* 5. CLOSING CTA — Grounded Editorial Band on Warm Cream */}
        <section className="relative bg-mene-cream py-14 sm:py-16">
          <div className="pointer-events-none absolute inset-0 bg-mene-hero-grid opacity-55" />
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl bg-white border border-zinc-900/10 p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="max-w-xl space-y-2">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-mene-orange">
                  Kunjungi Outlet
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-zinc-900 font-display tracking-tight">
                  Mampir ke Mene Ngopi &amp; Mene Bakehouse hari ini
                </h2>
                <p className="text-sm text-zinc-600">
                  {settings.address || "Jl. Pangeran Walangsungsang No.25, Ciledug, Cirebon"}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/menu"
                  className="inline-flex items-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white px-6 py-3 rounded-xl font-medium text-sm transition-colors"
                >
                  <QrCode className="w-4 h-4" />
                  <span>Buka Menu Digital</span>
                </Link>
                <Link
                  href="/lokasi"
                  className="inline-flex items-center gap-2 bg-mene-cream hover:bg-[#EFE7DC] text-zinc-900 border border-zinc-300 px-6 py-3 rounded-xl font-medium text-sm transition-colors"
                >
                  <MapPin className="w-4 h-4 text-mene-orange" />
                  <span>Petunjuk Arah</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
