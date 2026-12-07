import type { Metadata } from "next";
import Image from "next/image";
import BlurImage from "@/components/BlurImage";
import Link from "next/link";
import { Coffee, Utensils, Heart, Sparkles, Award, ArrowRight } from "lucide-react";
import { getCafeSettings } from "@/lib/data/store";
import { BrandName } from "@/components/BrandName";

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

  return (
    <div className="min-h-screen pb-24 space-y-16">
      {/* Header */}
      <div className="bg-mene-dark text-white pt-16 pb-20 border-b border-zinc-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mene-orange/10 text-mene-orange text-xs font-bold uppercase tracking-wider border border-mene-orange/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Cerita di Balik Rasa</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold font-display">
            Lebih Dekat dengan <BrandName variant="white" name={brandName} />
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 max-w-xl mx-auto leading-relaxed">
            Menghadirkan kehangatan obrolan lewat seduhan kopi berkualitas dan sajian comfort food yang memuaskan lidah.
          </p>
        </div>
      </div>

      {/* Main Story */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="relative aspect-square rounded-3xl overflow-hidden shadow-2xl bg-zinc-900 border border-zinc-200">
            <BlurImage
              src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=1000&auto=format&fit=crop"
              alt={`Barista Menyeduh Kopi ${brandName}`}
              fill
              className="object-cover"
            />
          </div>

          <div className="space-y-5">
            <span className="text-xs font-bold uppercase tracking-wider text-mene-orange">
              Visi & Komitmen
            </span>
            <h2 className="text-3xl font-extrabold text-zinc-900 font-display">
              Bukan Sekadar Kedai Kopi Biasa
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed">
              <strong>{brandName}</strong> lahir dari keinginan sederhana: menciptakan ruang santai di mana orang-orang bisa menikmati kopi artisan bermutu tinggi tanpa harus mengorbankan pilihan makanan berat yang mengenyangkan.
            </p>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Banyak coffee shop modern hanya menyajikan roti atau pastry ringan. Kami mendobrak kebiasaan tersebut dengan menggabungkan <strong>tiga pilar kenyamanan rasa: {tagline}</strong>.
            </p>

            <div className="pt-2 grid grid-cols-3 gap-2 sm:gap-3 text-center">
              <div className="p-2.5 sm:p-3.5 bg-white rounded-2xl border border-zinc-200/80 shadow-xs flex flex-col items-center justify-center min-h-[76px] sm:min-h-[88px]">
                <span className="block text-xl sm:text-2xl lg:text-3xl font-extrabold text-mene-orange font-display tracking-tight leading-none">
                  60+
                </span>
                <span className="text-[10px] sm:text-xs text-zinc-500 font-medium leading-snug mt-1.5 block">
                  Varian Menu
                </span>
              </div>
              <div className="p-2.5 sm:p-3.5 bg-white rounded-2xl border border-zinc-200/80 shadow-xs flex flex-col items-center justify-center min-h-[76px] sm:min-h-[88px]">
                <span className="block text-xl sm:text-2xl lg:text-3xl font-extrabold text-mene-orange font-display tracking-tight leading-none">
                  100%
                </span>
                <span className="text-[10px] sm:text-xs text-zinc-500 font-medium leading-snug mt-1.5 block">
                  Gula Aren Asli
                </span>
              </div>
              <div className="p-2.5 sm:p-3.5 bg-white rounded-2xl border border-zinc-200/80 shadow-xs flex flex-col items-center justify-center min-h-[76px] sm:min-h-[88px]">
                <span className="block text-xl sm:text-2xl lg:text-3xl font-extrabold text-mene-orange font-display tracking-tight leading-none">
                  22k
                </span>
                <span className="text-[10px] sm:text-xs text-zinc-500 font-medium leading-snug mt-1.5 block">
                  Steak Mulai Dari
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Mene Bakehouse Sub-Brand Section */}
        <div className="bg-gradient-to-br from-amber-50 via-orange-50/40 to-stone-50 rounded-3xl p-8 sm:p-12 border border-amber-200/80 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-5 flex justify-center">
              <div className="w-full max-w-sm bg-white rounded-2xl p-6 border border-amber-200 shadow-sm text-center space-y-4">
                <div className="relative aspect-[16/9] w-full bg-white rounded-xl overflow-hidden border border-amber-100 flex items-center justify-center p-4">
                  <Image
                    src="/images/mene-bakehouse.png"
                    alt="mene. BAKEHOUSE"
                    fill
                    className="object-contain p-2"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full inline-block">
                    Stand Khusus Pastry & Bakery
                  </span>
                  <p className="text-xs text-zinc-500">
                    Masih dalam satu gerai Mene — stand terpisah untuk pengalaman viennoiserie terbaik.
                  </p>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-200/60 px-3 py-1 rounded-full inline-flex items-center gap-1.5">
                <span>🥐</span>
                <span>Sub-Brand Baru Kami</span>
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 font-display">
                Mene Bakehouse: Sentuhan Artisan Viennoiserie
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Untuk melengkapi pengalaman kuliner Anda di MENE, kami menghadirkan sub-brand khusus: <strong>Mene Bakehouse</strong>. Berada dalam satu gerai yang sama dengan Mene, Mene Bakehouse berfokus pada aneka pastry artisanal, butter croissant, cromboloni, dan bakery lezat.
              </p>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Setiap adonan difermentasi dengan cermat dan dipanggang segar setiap pagi (*freshly baked*) menggunakan 100% French butter untuk memastikan lapisan yang renyah (*flaky*) dan aroma harum yang menggugah selera. Anda dapat langsung mengunjungi stand Mene Bakehouse di area gerai kami.
              </p>
              <div className="pt-2">
                <Link
                  href="/menu?type=pastry"
                  className="inline-flex items-center gap-2 text-xs font-bold text-amber-800 hover:text-amber-950 bg-white border border-amber-300 hover:bg-amber-100/60 px-4 py-2.5 rounded-xl shadow-xs transition-all"
                >
                  <span>Lihat Menu Mene Bakehouse</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Brand Values */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-zinc-200/80 space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h3 className="text-2xl font-bold text-zinc-900 font-display">
              Nilai Utama Kami
            </h3>
            <p className="text-xs sm:text-sm text-zinc-500">
              Prinsip yang kami pegang dalam setiap cangkir dan piring yang tersaji di meja Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-mene-cream/60 border border-mene-border space-y-3">
              <div className="w-10 h-10 rounded-xl bg-orange-100 text-mene-orange flex items-center justify-center">
                <Coffee className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-base text-zinc-900">Biji Kopi Pilihan</h4>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Biji kopi lokal Nusantara dipanggang dengan standar tinggi untuk menghasilkan espresso kental dengan rasa seimbang dan rendah asam.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-mene-cream/60 border border-mene-border space-y-3">
              <div className="w-10 h-10 rounded-xl bg-orange-100 text-mene-orange flex items-center justify-center">
                <Utensils className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-base text-zinc-900">Bahan Segar & Higienis</h4>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Daging steak dimarinasi dengan rempah pilihan, kuah kari bakmie dimasak perlahan (*slow-cooked*), dan disajikan panas ke meja Anda.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-mene-cream/60 border border-mene-border space-y-3">
              <div className="w-10 h-10 rounded-xl bg-orange-100 text-mene-orange flex items-center justify-center">
                <Heart className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-base text-zinc-900">Keramahan yang Hangat</h4>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Suasana nyaman seperti di rumah sendiri dengan staf yang selalu siap membantu menyajikan pengalaman terbaik.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center space-y-4 pt-4">
          <h3 className="text-2xl font-bold font-display text-zinc-900">
            Kunjungi Kami & Rasakan Sendiri Pengalamannya
          </h3>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/menu"
              className="bg-mene-orange hover:bg-mene-orange-dark text-white px-8 py-3.5 rounded-2xl font-bold text-sm shadow transition-all active:scale-95 flex items-center gap-2"
            >
              <span>Jelajahi Menu Digital</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/lokasi"
              className="bg-zinc-800 hover:bg-zinc-700 text-white px-6 py-3.5 rounded-2xl font-semibold text-sm transition-all"
            >
              Cek Lokasi Gerai
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

