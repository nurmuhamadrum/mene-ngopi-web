import Link from "next/link";
import Image from "next/image";
import BlurImage from "@/components/BlurImage";
import { ChevronRight, ArrowUpRight } from "lucide-react";
import { getMenuItems, getCafeSettings } from "@/lib/data/store";
import { formatRupiah } from "@/lib/utils";
import InstagramGallery from "@/components/InstagramGallery";
import MeneSplashHero from "@/components/MeneSplashHero";
import GsapScrollAnimator from "@/components/GsapScrollAnimator";
import { DEFAULT_HERO_IMAGE } from "@/lib/image-upload";
import { buildHomeJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const [menuItems, settings] = await Promise.all([
    getMenuItems(),
    getCafeSettings(),
  ]);

  const heroImageSrc =
    settings.hero_image && !settings.hero_image.includes("images.unsplash.com")
      ? settings.hero_image
      : DEFAULT_HERO_IMAGE;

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

      <GsapScrollAnimator className="bg-canvas">
        {/* 1. HERO — Split-Tone Coffee Splash Hero with Mene Cup */}
        <MeneSplashHero initialSettings={settings} />

        {/* 2. BEST SELLER — GSAP Scroll Heading & Staggered Grid */}
        <section className="py-14 sm:py-20">
          <div className="max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div
              data-gsap="heading"
              className="flex items-end justify-between gap-4"
            >
              <div className="space-y-1">
                <h2 className="text-2xl sm:text-[32px] font-semibold text-ink tracking-[-0.04em] leading-tight">
                  Menu pilihan hari ini
                </h2>
                <p className="text-sm sm:text-base text-ink-muted">
                  Sajian kopi, steak, dan bakmie yang paling sering dipesan di meja.
                </p>
              </div>
              <Link
                href="/menu"
                className="v0-btn-ghost shrink-0 gap-0.5 hidden sm:inline-flex"
              >
                <span>Lihat semua</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div
              data-gsap="stagger-group"
              className="flex overflow-x-auto snap-x snap-mandatory gap-4 px-5 scroll-px-5 -mx-4 sm:mx-0 sm:px-0 sm:scroll-px-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-6 no-scrollbar pt-1 pb-4"
            >
              {bestSellers.map((item) => (
                <Link
                  key={item.id}
                  href="/menu"
                  data-gsap="stagger-item"
                  className="group shrink-0 w-[74vw] max-w-[286px] sm:w-auto sm:max-w-none snap-start flex flex-col rounded-xl overflow-hidden bg-[#FFFDF9] border border-[#D5CEC2] shadow-[0_10px_28px_-16px_rgba(38,35,32,0.24)] hover:-translate-y-1 hover:border-[#262320]/45 hover:shadow-[0_20px_36px_-18px_rgba(38,35,32,0.34)] transition-all duration-300"
                >
                  <div className="relative aspect-[16/10] w-full bg-[#EFEAE0] overflow-hidden border-b border-[#DED8CE]">
                    {item.image_url ? (
                      <BlurImage
                        src={item.image_url}
                        alt={item.name}
                        fill
                        sizes="(max-width: 640px) 74vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-ink-muted text-xs">
                        {item.name}
                      </div>
                    )}
                    <div
                      className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/15 to-transparent pointer-events-none"
                      aria-hidden="true"
                    />
                    <span className="absolute top-3 left-3 z-10 inline-flex items-center px-2.5 py-1 rounded-full bg-[#262320]/85 backdrop-blur-sm text-[#FAF8F5] font-ui text-[10px] font-semibold tracking-[0.12em] uppercase">
                      {item.category_name || "Pilihan"}
                    </span>
                  </div>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5">
                    <div className="space-y-1">
                      <h3 className="font-display text-[15px] sm:text-base font-semibold text-[#262320] leading-snug line-clamp-1 group-hover:text-primary-hover transition-colors">
                        {item.name}
                      </h3>
                      <p className="text-xs text-ink-muted leading-relaxed line-clamp-2">
                        {item.description || "Menu favorit pelanggan di Mene Ngopi & Mene Bakehouse."}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#EFEAE0] flex items-center justify-between gap-2">
                      <span className="font-mono text-sm sm:text-[15px] font-semibold text-[#262320]">
                        {formatRupiah(item.price)}
                      </span>
                      <span className="w-8 h-8 rounded-full bg-[#EFEAE0] group-hover:bg-[#262320] text-[#262320] group-hover:text-[#FAF8F5] inline-flex items-center justify-center transition-colors shrink-0">
                        <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            <div
              data-gsap="fade-up"
              className="flex items-center justify-between sm:justify-center pt-1"
            >
              <p className="sm:hidden text-xs text-ink-muted">
                Geser untuk melihat menu lainnya
              </p>
              <Link href="/menu" className="v0-btn-browse">
                Lihat Semua Menu
              </Link>
            </div>
          </div>
        </section>

        {/* 3. FEATURE GRID — GSAP Staggered Cards & Scrubbed Media Parallax */}
        <section className="py-14 sm:py-20">
          <div className="max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8">
            <div
              data-gsap="stagger-group"
              className="grid grid-cols-1 lg:grid-cols-12 gap-5"
            >
              {/* Statement Feature Card */}
              <div
                data-gsap="stagger-item"
                className="lg:col-span-5 v0-card p-8 flex flex-col justify-between gap-8"
              >
                <div className="space-y-4">
                  <span className="v0-badge">
                    {settings.tagline || "Coffee / Steak / Noodle"}
                  </span>
                  <h2 className="text-3xl sm:text-[40px] font-semibold text-ink tracking-[-0.05em] leading-[1.08]">
                    Kopi. Steak. Bakehouse.
                  </h2>
                  <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                    Satu tempat untuk jeda ngopi, makan siang hangat, atau kerja santai dengan suasana tenang dan menu lengkap.
                  </p>
                </div>

                <div className="relative aspect-[16/10] w-full rounded-md overflow-hidden ring-1 ring-black/[0.08] bg-canvas">
                  <div data-gsap="parallax-media" className="absolute inset-0">
                    <BlurImage
                      src={heroImageSrc}
                      alt={`Suasana dan sajian ${settings.name || "Mene Ngopi"}`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Mene Bakehouse Feature Card */}
              <div
                data-gsap="stagger-item"
                className="lg:col-span-7 v0-card p-6 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <span className="v0-badge">Mene Bakehouse</span>
                    <span className="font-mono text-xs text-ink-muted">
                      Freshly Baked Daily
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-2xl sm:text-[30px] font-semibold text-ink tracking-[-0.04em] leading-tight">
                      Pastry &amp; viennoiserie hangat di dalam gerai Mene.
                    </h2>
                    <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-xl">
                      Croissant berlapis renyah, cromboloni, dan aneka roti panggang segar setiap pagi di stand khusus Mene Bakehouse — pas menemani racikan espresso harian.
                    </p>
                  </div>
                </div>

                <div
                  data-gsap="line"
                  className="h-px bg-hairline w-full"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  <div className="sm:col-span-5 relative aspect-[16/9] w-full rounded-md bg-canvas ring-1 ring-black/[0.08] overflow-hidden p-4">
                    <Image
                      src="/images/mene-bakehouse.png"
                      alt="Mene Bakehouse — Artisan Pastry & Bakery"
                      fill
                      className="object-contain p-3"
                    />
                  </div>
                  <div className="sm:col-span-7 flex flex-wrap items-center gap-2.5 sm:justify-end">
                    <Link href="/menu?type=pastry" className="v0-btn-pill-primary gap-1.5">
                      <span>Lihat Menu Bakehouse</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>
                    <Link href="/tentang" className="v0-btn-pill-outline">
                      Tentang Kami
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. INSTAGRAM GALLERY */}
        <section className="py-16 sm:py-24">
          <InstagramGallery />
        </section>

        {/* 5. CLOSING CTA BLOCK */}
        <section className="py-16 sm:py-24">
          <div className="max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8">
            <div
              data-gsap="line"
              className="h-px bg-hairline w-full mb-16 sm:mb-20"
              aria-hidden="true"
            />
            <div data-gsap="fade-up" className="text-center space-y-6">
              <div className="space-y-3 max-w-2xl mx-auto">
                <h2 className="text-3xl sm:text-[48px] font-semibold text-ink tracking-[-0.05em] leading-[1.1]">
                  Mampir ke Mene hari ini.
                </h2>
                <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
                  Pilih menu langsung dari layar ponsel lalu tunjukkan ke kasir, atau lihat petunjuk arah menuju outlet kami di Ciledug, Cirebon.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <Link href="/menu" className="v0-btn-pill-large">
                  Buka Menu Digital
                </Link>
                <Link
                  href="/lokasi"
                  className="v0-btn-pill-outline h-12 px-5 text-base"
                >
                  Lokasi &amp; Jam Buka
                </Link>
              </div>
            </div>
          </div>
        </section>
      </GsapScrollAnimator>
    </>
  );
}
