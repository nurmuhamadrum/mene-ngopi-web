import type { Metadata } from "next";
import Link from "next/link";
import BlurImage from "@/components/BlurImage";
import { BookOpen, Clock, Calendar, ArrowRight, Sparkles, Tag, ChevronRight } from "lucide-react";
import { getArticles, getCafeSettings } from "@/lib/data/store";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Artikel & Cerita Kopi",
  description:
    "Kumpulan artikel, tips barista, panduan kopi gula aren Mene Ngopi (menengopi), ulasan pastry Mene Bakehouse (menebakehouse), hingga rekomendasi steak dan bakmie.",
  alternates: {
    canonical: "/artikel",
  },
};

export default async function ArticlesPage() {
  const [articles, settings] = await Promise.all([getArticles(), getCafeSettings()]);
  const publishedArticles = articles.filter((a) => a.status === "published" || !a.status);
  const featuredArticle = publishedArticles[0];
  const regularArticles = publishedArticles.slice(1);
  const brandName = settings.name || "Mene";

  return (
    <div className="min-h-screen pb-24">
      {/* Page Header */}
      <div className="bg-mene-dark text-white pt-12 pb-16 border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-mene-orange/10 border border-mene-orange/20 text-mene-orange text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{brandName} Journal & Lifestyle</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold font-display tracking-tight">
            Cerita Kopi, Steak & Gaya Hidup
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
            Eksplorasi wawasan seputar dunia perkopian, rekomendasi hidangan lezat, dan ragam tips nongkrong seru terinspirasi dari dapur dan bar {brandName}.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 space-y-12">
        {publishedArticles.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-zinc-200/80 shadow-sm space-y-3 max-w-xl mx-auto">
            <BookOpen className="w-12 h-12 text-zinc-300 mx-auto" />
            <h3 className="text-lg font-bold text-zinc-900 font-display">
              Belum Ada Artikel yang Diterbitkan
            </h3>
            <p className="text-xs text-zinc-500 leading-relaxed max-w-sm mx-auto">
              Kisah seputar kopi, ulasan kuliner, dan tips menarik sedang disiapkan oleh tim redaksi kami. Silakan kembali lagi nanti!
            </p>
            <div className="pt-2">
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white px-5 py-2.5 rounded-full text-xs font-bold transition-all shadow-sm"
              >
                <span>Lihat Katalog Menu</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Featured Article Card */}
            {featuredArticle && (
              <div className="bg-white rounded-3xl overflow-hidden shadow-xl border border-zinc-200/80 hover:border-mene-orange/40 transition-all">
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="lg:col-span-7 relative h-72 lg:h-auto min-h-[300px] bg-zinc-900">
                    <BlurImage
                      src={featuredArticle.cover_image}
                      alt={featuredArticle.title}
                      fill
                      className="object-cover"
                      priority
                    />
                    <div className="absolute top-4 left-4 bg-mene-orange text-white text-xs font-bold px-3 py-1 rounded-full shadow">
                      Artikel Pilihan
                    </div>
                  </div>

                  <div className="lg:col-span-5 p-8 lg:p-12 flex flex-col justify-between space-y-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 text-xs text-zinc-500 font-medium">
                        <span className="text-mene-orange font-bold uppercase">
                          {featuredArticle.category}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {featuredArticle.reading_time_minutes} mnt baca
                        </span>
                        <span>•</span>
                        <span>{formatDate(featuredArticle.published_at)}</span>
                      </div>

                      <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 font-display leading-snug hover:text-mene-orange transition-colors">
                        <Link href={`/artikel/${featuredArticle.slug}`}>
                          {featuredArticle.title}
                        </Link>
                      </h2>

                      <p className="text-sm text-zinc-600 leading-relaxed line-clamp-3">
                        {featuredArticle.excerpt}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-zinc-100 flex items-center justify-between">
                      <span className="text-xs text-zinc-500 font-medium">
                        Oleh {featuredArticle.author}
                      </span>
                      <Link
                        href={`/artikel/${featuredArticle.slug}`}
                        className="inline-flex items-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white px-5 py-2.5 rounded-full text-xs font-bold transition-all shadow-sm"
                      >
                        <span>Baca Artikel</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Regular Articles Grid */}
            {regularArticles.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-zinc-200/80 pb-4">
                  <h3 className="text-xl font-bold text-zinc-900 font-display">
                    Semua Artikel Terbaru
                  </h3>
                  <span className="text-xs text-zinc-500 font-medium">
                    {publishedArticles.length} artikel terbit
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {regularArticles.map((art) => (
                    <article
                      key={art.id}
                      className="bg-white rounded-3xl overflow-hidden border border-zinc-200/80 hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between group"
                    >
                      <div>
                        <div className="relative aspect-[16/10] w-full bg-zinc-100 overflow-hidden">
                          <BlurImage
                            src={art.cover_image}
                            alt={art.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                          <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                            {art.category}
                          </div>
                        </div>

                        <div className="p-6 space-y-3">
                          <div className="flex items-center gap-2 text-xs text-zinc-400">
                            <span>{art.reading_time_minutes} menit baca</span>
                            <span>•</span>
                            <span>{formatDate(art.published_at)}</span>
                          </div>

                          <h4 className="font-bold text-lg text-zinc-900 group-hover:text-mene-orange transition-colors font-display line-clamp-2">
                            <Link href={`/artikel/${art.slug}`}>{art.title}</Link>
                          </h4>

                          <p className="text-xs text-zinc-600 line-clamp-3 leading-relaxed">
                            {art.excerpt}
                          </p>
                        </div>
                      </div>

                      <div className="p-6 pt-0 border-t border-zinc-100 mt-4 flex items-center justify-between">
                        <span className="text-[11px] text-zinc-400">Oleh {art.author}</span>
                        <Link
                          href={`/artikel/${art.slug}`}
                          className="text-xs font-bold text-mene-orange flex items-center gap-1 group-hover:underline"
                        >
                          <span>Selengkapnya</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* SEO Internal Linking / Menu Cross-Sell Widget */}
        <div className="rounded-3xl bg-amber-500/10 border border-amber-500/20 p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <h4 className="text-lg font-bold text-zinc-900 font-display">
              Ingin langsung mencicipi menu yang dibahas di artikel?
            </h4>
            <p className="text-xs text-zinc-600">
              Buka katalog menu digital Mene sekarang untuk melihat harga dan ketersediaan stok secara real-time.
            </p>
          </div>
          <Link
            href="/menu"
            className="bg-mene-orange hover:bg-mene-orange-dark text-white px-6 py-3 rounded-full text-xs font-bold whitespace-nowrap shadow transition-all active:scale-95"
          >
            Lihat Menu Digital &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
