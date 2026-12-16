import type { Metadata } from "next";
import Image from "next/image";
import BlurImage from "@/components/BlurImage";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCafeSettings } from "@/lib/data/store";
import { BrandName } from "@/components/BrandName";
import GsapScrollAnimator from "@/components/GsapScrollAnimator";
import { DEFAULT_HERO_IMAGE } from "@/lib/image-upload";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description:
    "Cerita di balik Mene Ngopi (menengopi) dan sub-brand pastry Mene Bakehouse (menebakehouse): racikan kopi artisan, steak lezat, bakmie kenyal, dan viennoiserie hangat di Ciledug, Cirebon.",
  alternates: {
    canonical: "/tentang",
  },
};

export default async function AboutPage() {
  const settings = await getCafeSettings();
  const brandName = settings.name || "mene.";
  const tagline = settings.tagline || "Coffee / Steak / Noodle";
  const storyImageSrc =
    settings.hero_image && !settings.hero_image.includes("images.unsplash.com")
      ? settings.hero_image
      : DEFAULT_HERO_IMAGE;

  return (
    <GsapScrollAnimator className="min-h-screen bg-canvas">
      {/* 1. Header — Flat v0 Canvas */}
      <section className="border-b border-hairline pt-12 pb-12 sm:pt-16 sm:pb-16">
        <div
          data-gsap="heading"
          className="max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4"
        >
          <span className="v0-badge">Cerita di Balik Rasa</span>
          <h1 className="text-3xl sm:text-[52px] font-semibold text-ink tracking-[-0.05em] leading-[1.08] max-w-3xl">
            Lebih dekat dengan{" "}
            <span className="inline-flex align-middle">
              <BrandName name={brandName} imageClassName="h-7 sm:h-10" />
            </span>
          </h1>
          <p className="text-base sm:text-lg text-ink-muted max-w-2xl leading-relaxed">
            Menghadirkan kehangatan obrolan lewat seduhan kopi berkualitas dan sajian comfort food yang memuaskan lidah di Ciledug, Cirebon.
          </p>
        </div>
      </section>

      {/* 2. Main Story & Hairline Metrics Grid */}
      <section className="py-14 sm:py-20">
        <div className="max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="md:col-span-6">
              <div className="relative aspect-[4/3] w-full rounded-lg overflow-hidden bg-surface ring-1 ring-black/[0.08]">
                <div data-gsap="parallax-media" className="absolute inset-0">
                  <BlurImage
                    src={storyImageSrc}
                    alt={`Suasana dan sajian ${brandName}`}
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            </div>

            <div data-gsap="fade-up" className="md:col-span-6 space-y-4">
              <span className="v0-badge">Visi &amp; Komitmen</span>
              <h2 className="text-2xl sm:text-[32px] font-semibold text-ink tracking-[-0.04em] leading-tight">
                Bukan sekadar kedai kopi biasa.
              </h2>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                {brandName} lahir dari keinginan sederhana: menciptakan ruang santai di mana orang-orang bisa menikmati kopi bermutu tinggi tanpa harus mengorbankan pilihan makanan berat yang mengenyangkan.
              </p>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                Banyak coffee shop modern hanya menyajikan camilan ringan. Kami menggabungkan tiga pilar kenyamanan rasa dalam satu tempat: {tagline}.
              </p>
            </div>
          </div>

          {/* v0 Hairline-Ruled Metrics Grid with GSAP Counters */}
          <div
            data-gsap="stagger-group"
            className="grid grid-cols-1 sm:grid-cols-3 border border-hairline rounded-xxs divide-y sm:divide-y-0 sm:divide-x divide-hairline bg-surface"
          >
            <div data-gsap="stagger-item" className="p-6 sm:p-8 space-y-1">
              <span
                data-gsap="counter"
                data-target="60"
                data-suffix="+"
                className="block text-3xl sm:text-[44px] font-medium text-ink tracking-[-0.05em] leading-none"
              >
                60+
              </span>
              <span className="text-sm text-ink-muted block pt-2">
                Varian menu kopi, steak, bakmie &amp; pastry
              </span>
            </div>
            <div data-gsap="stagger-item" className="p-6 sm:p-8 space-y-1">
              <span
                data-gsap="counter"
                data-target="100"
                data-suffix="%"
                className="block text-3xl sm:text-[44px] font-medium text-ink tracking-[-0.05em] leading-none"
              >
                100%
              </span>
              <span className="text-sm text-ink-muted block pt-2">
                Gula aren asli &amp; racikan espresso harian
              </span>
            </div>
            <div data-gsap="stagger-item" className="p-6 sm:p-8 space-y-1">
              <span
                data-gsap="counter"
                data-target="22"
                data-suffix="k"
                className="block text-3xl sm:text-[44px] font-medium text-ink tracking-[-0.05em] leading-none"
              >
                22k
              </span>
              <span className="text-sm text-ink-muted block pt-2">
                Hidangan steak hangat mulai dari Rp22.000
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Mene Bakehouse Feature Card */}
      <section className="py-10 sm:py-16">
        <div className="max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8">
          <div
            data-gsap="fade-up"
            className="v0-card p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center"
          >
            <div className="md:col-span-5">
              <div className="rounded-lg bg-canvas border border-hairline p-6 text-center space-y-4">
                <div className="relative aspect-[16/9] w-full bg-surface rounded-md overflow-hidden border border-hairline">
                  <Image
                    src="/images/mene-bakehouse.png"
                    alt="Mene Bakehouse"
                    fill
                    className="object-contain p-3"
                  />
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Stand khusus pastry &amp; bakery di dalam satu gerai Mene Ngopi.
                </p>
              </div>
            </div>

            <div className="md:col-span-7 space-y-4">
              <span className="v0-badge">Sub-Brand Artisan</span>
              <h2 className="text-2xl sm:text-[32px] font-semibold text-ink tracking-[-0.04em] leading-tight">
                Mene Bakehouse: Sentuhan Artisan Viennoiserie
              </h2>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                Untuk melengkapi pengalaman kuliner Anda di Mene Ngopi, kami menghadirkan Mene Bakehouse — berfokus pada butter croissant, cromboloni, dan aneka roti panggang segar setiap pagi.
              </p>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                Setiap adonan difermentasi dengan cermat dan dipanggang hangat agar menghasilkan tekstur renyah dan aroma butter yang pas menemani kopi Anda.
              </p>
              <div className="pt-1">
                <Link href="/menu?type=pastry" className="v0-btn-pill-primary gap-1.5">
                  <span>Lihat Menu Mene Bakehouse</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Brand Values — v0 Capability Columns (Hairline top rules) */}
      <section className="py-14 sm:py-20">
        <div className="max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div data-gsap="heading" className="max-w-xl space-y-2">
            <h2 className="text-2xl sm:text-[32px] font-semibold text-ink tracking-[-0.04em]">
              Nilai utama kami
            </h2>
            <p className="text-sm sm:text-base text-ink-muted">
              Prinsip yang kami pegang dalam setiap cangkir dan piring yang tersaji di meja Anda.
            </p>
          </div>

          <div
            data-gsap="stagger-group"
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            <div
              data-gsap="stagger-item"
              className="border-t border-hairline pt-6 space-y-2"
            >
              <h3 className="text-lg font-semibold text-ink tracking-[-0.02em]">
                Biji Kopi Pilihan
              </h3>
              <p className="text-sm text-ink-muted leading-relaxed">
                Biji kopi lokal Nusantara dipanggang dengan standar tinggi untuk menghasilkan espresso dengan rasa seimbang dan rendah asam.
              </p>
            </div>

            <div
              data-gsap="stagger-item"
              className="border-t border-hairline pt-6 space-y-2"
            >
              <h3 className="text-lg font-semibold text-ink tracking-[-0.02em]">
                Bahan Segar &amp; Higienis
              </h3>
              <p className="text-sm text-ink-muted leading-relaxed">
                Daging steak dimarinasi dengan rempah pilihan, kuah kari bakmie dimasak perlahan, dan disajikan panas ke meja Anda.
              </p>
            </div>

            <div
              data-gsap="stagger-item"
              className="border-t border-hairline pt-6 space-y-2"
            >
              <h3 className="text-lg font-semibold text-ink tracking-[-0.02em]">
                Keramahan yang Hangat
              </h3>
              <p className="text-sm text-ink-muted leading-relaxed">
                Suasana nyaman seperti di rumah sendiri dengan staf yang selalu siap membantu menyajikan pengalaman terbaik.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Closing CTA */}
      <section className="py-16 sm:py-24 border-t border-hairline">
        <div
          data-gsap="fade-up"
          className="max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6"
        >
          <h2 className="text-3xl sm:text-[44px] font-semibold text-ink tracking-[-0.05em] leading-tight">
            Kunjungi kami &amp; rasakan pengalamannya.
          </h2>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/menu" className="v0-btn-pill-large">
              Jelajahi Menu Digital
            </Link>
            <Link href="/lokasi" className="v0-btn-pill-outline h-12 px-5 text-base">
              Cek Lokasi Gerai
            </Link>
          </div>
        </div>
      </section>
    </GsapScrollAnimator>
  );
}
