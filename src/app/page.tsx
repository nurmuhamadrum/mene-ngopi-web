import Link from "next/link";
import Image from "next/image";
import BlurImage from "@/components/BlurImage";
import { ChevronRight, ArrowUpRight } from "lucide-react";
import { getMenuItems, getCafeSettings, getInstagramPosts } from "@/lib/data/store";
import { formatRupiah } from "@/lib/utils";
import InstagramGallery from "@/components/InstagramGallery";
import VindesCoffeeHero, { HeroCollagePhoto } from "@/components/VindesCoffeeHero";
import GsapScrollAnimator from "@/components/GsapScrollAnimator";
import { DEFAULT_HERO_IMAGE } from "@/lib/image-upload";
import { buildHomeJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const [menuItems, settings, instagramPosts] = await Promise.all([
    getMenuItems(),
    getCafeSettings(),
    getInstagramPosts(),
  ]);

  const heroImageSrc =
    settings.hero_image && !settings.hero_image.includes("images.unsplash.com")
      ? settings.hero_image
      : DEFAULT_HERO_IMAGE;

  const validMenuItems = menuItems.filter(
    (item) => item.image_url && !item.image_url.includes("images.unsplash.com")
  );

  const bestSellers = validMenuItems
    .filter((item) => item.is_bestseller)
    .slice(0, 6);

  const collagePhotos: HeroCollagePhoto[] = [];
  const usedSrcs = new Set<string>();

  const pushPhoto = (src: string | undefined, label: string, href: string) => {
    if (!src || src.includes("images.unsplash.com") || usedSrcs.has(src)) return;
    if (collagePhotos.length >= 4) return;
    usedSrcs.add(src);
    collagePhotos.push({ src, label, href });
  };

  for (const item of bestSellers) {
    const isBakehouse =
      item.category_id === "cat-bakehouse" ||
      item.category_name?.toLowerCase().includes("bakehouse") ||
      item.category_name?.toLowerCase().includes("pastry");
    pushPhoto(
      item.image_url,
      item.name,
      isBakehouse ? "/menu?type=pastry" : "/menu"
    );
  }

  for (const post of instagramPosts) {
    if (post.is_active === false) continue;
    pushPhoto(post.image_url, post.tag?.replace(/^#/, "") || "MENE NGOPI", "/menu");
  }

  for (const item of validMenuItems) {
    pushPhoto(item.image_url, item.name, "/menu");
  }

  const homeJsonLd = buildHomeJsonLd(settings);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />

      <GsapScrollAnimator className="bg-canvas">
        {/* 1. HERO — Vindes-Inspired Monochrome Parallax + GSAP Scroll Scrub + Motion Springs */}
        <VindesCoffeeHero
          initialSettings={settings}
          backdropImage={heroImageSrc}
          collagePhotos={collagePhotos}
        />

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
              className="flex overflow-x-auto snap-x snap-mandatory gap-4 px-5 scroll-px-5 -mx-4 sm:mx-0 sm:px-0 sm:scroll-px-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-6 no-scrollbar pb-2"
            >
              {bestSellers.map((item) => (
                <Link
                  key={item.id}
                  href="/menu"
                  data-gsap="stagger-item"
                  className="group shrink-0 w-[72vw] max-w-[280px] sm:w-auto sm:max-w-none snap-start flex flex-col space-y-3"
                >
                  <div className="relative aspect-[16/10] w-full bg-surface rounded-md overflow-hidden ring-1 ring-black/[0.08]">
                    {item.image_url ? (
                      <BlurImage
                        src={item.image_url}
                        alt={item.name}
                        fill
                        sizes="(max-width: 640px) 72vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-ink-muted text-xs">
                        {item.name}
                      </div>
                    )}
                  </div>

                  <div className="flex items-start justify-between gap-3 px-0.5">
                    <div className="min-w-0 space-y-0.5">
                      <h3 className="font-ui text-sm sm:text-[15px] font-medium text-ink truncate">
                        {item.name}
                      </h3>
                      <p className="text-xs text-ink-muted truncate">
                        {item.category_name || "Menu Pilihan"}
                      </p>
                    </div>
                    <span className="font-mono text-xs sm:text-sm text-ink shrink-0 pt-0.5">
                      {formatRupiah(item.price)}
                    </span>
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
        <section className="py-14 sm:py-20">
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
