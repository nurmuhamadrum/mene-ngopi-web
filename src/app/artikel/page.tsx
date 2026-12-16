import type { Metadata } from "next";
import Link from "next/link";
import BlurImage from "@/components/BlurImage";
import { BookOpen, Clock, ArrowRight, ChevronRight } from "lucide-react";
import { getArticles, getCafeSettings } from "@/lib/data/store";
import { formatDate } from "@/lib/utils";
import GsapScrollAnimator from "@/components/GsapScrollAnimator";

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
  const brandName = settings.name || "Mene Ngopi";

  return (
    <GsapScrollAnimator className="min-h-screen bg-canvas pb-24">
      {/* Page Header — Flat v0 Canvas */}
      <div className="border-b border-hairline pt-12 pb-10 sm:pt-16 sm:pb-12">
        <div
          data-gsap="heading"
          className="max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8 space-y-3"
        >
          <span className="v0-badge">{brandName} Journal</span>
          <h1 className="text-3xl sm:text-[48px] font-semibold text-ink tracking-[-0.05em] leading-[1.1]">
            Cerita Kopi, Steak &amp; Gaya Hidup
          </h1>
          <p className="text-base sm:text-lg text-ink-muted max-w-2xl leading-relaxed">
            Eksplorasi wawasan seputar dunia perkopian, rekomendasi hidangan hangat, dan tips nongkrong terinspirasi dari dapur dan bar {brandName}.
          </p>
        </div>
      </div>

      <div className="max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-12">
        {publishedArticles.length === 0 ? (
          <div className="v0-card p-12 text-center space-y-3 max-w-xl mx-auto">
            <BookOpen className="w-10 h-10 text-ink-muted/50 mx-auto" />
            <h2 className="text-lg font-semibold text-ink">
              Belum Ada Artikel yang Diterbitkan
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed max-w-sm mx-auto">
              Kisah seputar kopi, ulasan kuliner, dan tips menarik sedang disiapkan oleh tim redaksi kami.
            </p>
            <div className="pt-2">
              <Link href="/menu" className="v0-btn-pill-primary gap-1.5">
                <span>Lihat Katalog Menu</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Featured Article Card */}
            {featuredArticle && (
              <div data-gsap="fade-up" className="v0-card overflow-hidden">
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="lg:col-span-7 relative h-72 lg:h-auto min-h-[300px] bg-canvas border-b lg:border-b-0 lg:border-r border-hairline">
                    <BlurImage
                      src={featuredArticle.cover_image}
                      alt={featuredArticle.title}
                      fill
                      className="object-cover"
                      priority
                    />
                    <div className="absolute top-4 left-4 bg-primary text-on-primary font-ui text-[11px] font-medium px-2.5 py-1 rounded-full">
                      Artikel Pilihan
                    </div>
                  </div>

                  <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
                    <div className="space-y-3">
                      <div className="flex items-center flex-wrap gap-2 text-xs text-ink-muted">
                        <span className="v0-badge">{featuredArticle.category}</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {featuredArticle.reading_time_minutes} mnt baca
                        </span>
                        <span>·</span>
                        <span>{formatDate(featuredArticle.published_at)}</span>
                      </div>

                      <h2 className="text-2xl sm:text-[28px] font-semibold text-ink tracking-[-0.03em] leading-snug hover:text-ink-muted transition-colors">
                        <Link href={`/artikel/${featuredArticle.slug}`}>
                          {featuredArticle.title}
                        </Link>
                      </h2>

                      <p className="text-sm text-ink-muted leading-relaxed line-clamp-3">
                        {featuredArticle.excerpt}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-hairline flex items-center justify-between gap-3">
                      <span className="text-xs text-ink-muted">
                        Oleh {featuredArticle.author}
                      </span>
                      <Link
                        href={`/artikel/${featuredArticle.slug}`}
                        className="v0-btn-pill-primary gap-1.5"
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
                <div className="flex items-center justify-between border-b border-hairline pb-4">
                  <h2 className="text-xl sm:text-2xl font-semibold text-ink tracking-[-0.03em]">
                    Semua Artikel Terbaru
                  </h2>
                  <span className="font-mono text-xs text-ink-muted">
                    {publishedArticles.length} artikel
                  </span>
                </div>

                <div
                  data-gsap="stagger-group"
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  {regularArticles.map((art) => (
                    <article
                      key={art.id}
                      data-gsap="stagger-item"
                      className="v0-card overflow-hidden hover:border-input-border transition-colors flex flex-col justify-between group"
                    >
                      <div>
                        <div className="relative aspect-[16/10] w-full bg-canvas border-b border-hairline overflow-hidden">
                          <BlurImage
                            src={art.cover_image}
                            alt={art.title}
                            fill
                            className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
                            loading="lazy"
                          />
                          <div className="absolute top-3 left-3 bg-surface/95 border border-hairline text-ink font-ui text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                            {art.category}
                          </div>
                        </div>

                        <div className="p-5 space-y-2.5">
                          <div className="flex items-center gap-2 text-xs text-ink-muted">
                            <span>{art.reading_time_minutes} mnt baca</span>
                            <span>·</span>
                            <span>{formatDate(art.published_at)}</span>
                          </div>

                          <h3 className="font-semibold text-lg text-ink tracking-[-0.02em] line-clamp-2 group-hover:text-ink-muted transition-colors">
                            <Link href={`/artikel/${art.slug}`}>{art.title}</Link>
                          </h3>

                          <p className="text-xs sm:text-sm text-ink-muted line-clamp-3 leading-relaxed">
                            {art.excerpt}
                          </p>
                        </div>
                      </div>

                      <div className="px-5 py-3.5 border-t border-hairline flex items-center justify-between">
                        <span className="text-xs text-ink-muted">Oleh {art.author}</span>
                        <Link
                          href={`/artikel/${art.slug}`}
                          className="text-xs font-medium text-ink inline-flex items-center gap-0.5 hover:underline"
                        >
                          <span>Baca</span>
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

        {/* Menu Cross-Sell Panel */}
        <div
          data-gsap="fade-up"
          className="v0-card p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6"
        >
          <div className="space-y-1 text-center sm:text-left">
            <h2 className="text-lg sm:text-xl font-semibold text-ink tracking-[-0.02em]">
              Ingin langsung mencicipi menu yang dibahas?
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted">
              Buka katalog menu digital Mene sekarang untuk melihat harga dan ketersediaan stok.
            </p>
          </div>
          <Link href="/menu" className="v0-btn-pill-primary gap-1.5 whitespace-nowrap">
            <span>Lihat Menu Digital</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </GsapScrollAnimator>
  );
}
