import { notFound } from "next/navigation";
import BlurImage from "@/components/BlurImage";
import Link from "next/link";
import { Metadata } from "next";
import {
  Clock,
  Calendar,
  User,
  ArrowLeft,
  Share2,
  ChevronRight,
  MessageCircle,
  ArrowRight,
} from "lucide-react";
import { getArticleBySlug, getArticles, getMenuItems, getCafeSettings } from "@/lib/data/store";
import { formatDate, formatRupiah } from "@/lib/utils";
import { markdownToHtml } from "@/lib/markdown";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface ArticlePageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const [article] = await Promise.all([
    getArticleBySlug(params.slug),
    getCafeSettings(),
  ]);
  if (!article) {
    return {
      title: "Artikel Tidak Ditemukan",
    };
  }

  return {
    title: article.meta_title || article.title,
    description: article.meta_description || article.excerpt,
    keywords: article.tags,
    alternates: {
      canonical: `/artikel/${article.slug}`,
    },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: "article",
      publishedTime: article.published_at,
      authors: [article.author],
      images: [
        {
          url: article.cover_image,
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
      images: [article.cover_image],
    },
  };
}

export default async function SingleArticlePage({ params }: ArticlePageProps) {
  const [article, settings] = await Promise.all([
    getArticleBySlug(params.slug),
    getCafeSettings(),
  ]);
  if (!article) {
    notFound();
  }

  const allArticles = await getArticles();
  const otherArticles = allArticles
    .filter((a) => a.id !== article.id && a.status === "published")
    .slice(0, 3);

  const menuItems = await getMenuItems();
  const signatureItems = menuItems.filter((i) => i.is_bestseller).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    image: [article.cover_image],
    datePublished: article.published_at,
    author: {
      "@type": "Person",
      name: article.author,
    },
    publisher: {
      "@type": "Organization",
      name: `${settings?.name || "mene."} ${settings?.tagline || "Coffee / Steak / Noodle"}`,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/images/logo.jpg`,
      },
    },
  };

  return (
    <div className="min-h-screen bg-canvas pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <div className="border-b border-hairline py-3.5 bg-canvas">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-1.5 text-xs text-ink-muted">
            <Link href="/" className="hover:text-ink transition-colors">
              Beranda
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/artikel" className="hover:text-ink transition-colors">
              Artikel
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-ink font-medium truncate max-w-xs sm:max-w-md">
              {article.title}
            </span>
          </nav>
        </div>
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        {/* Article Meta Header */}
        <div className="space-y-4">
          <span className="v0-badge">{article.category}</span>
          <h1 className="text-3xl sm:text-[42px] font-semibold text-ink leading-[1.15] tracking-[-0.04em]">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted pt-2 border-b border-hairline pb-6">
            <div className="flex items-center gap-1.5 font-medium text-ink">
              <User className="w-3.5 h-3.5" />
              <span>{article.author}</span>
            </div>
            <span>·</span>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>{formatDate(article.published_at)}</span>
            </div>
            <span>·</span>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>{article.reading_time_minutes} menit baca</span>
            </div>
          </div>
        </div>

        {/* Cover Image */}
        <div className="relative aspect-[16/9] w-full rounded-lg overflow-hidden bg-surface ring-1 ring-black/[0.08]">
          <BlurImage
            src={article.cover_image}
            alt={article.title}
            fill
            className="object-cover"
            priority
          />
        </div>

        {/* Excerpt Lead */}
        <div className="p-5 sm:p-6 rounded-r-lg bg-surface border border-hairline border-l-2 border-l-primary text-ink text-base sm:text-lg leading-relaxed">
          {article.excerpt}
        </div>

        {/* Article Body Content */}
        <div className="v0-card p-6 sm:p-10">
          <div
            className="article-content max-w-none"
            dangerouslySetInnerHTML={{ __html: markdownToHtml(article.content) }}
          />
        </div>

        {/* Tags */}
        {article.tags.length > 0 && (
          <div className="pt-4 border-t border-hairline">
            <span className="text-xs font-medium text-ink-muted block mb-3">
              Topik Terkait
            </span>
            <div className="flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-surface border border-hairline text-ink-muted font-mono px-3 py-1 rounded-full text-xs"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Cross-Sell Related Menu Widget */}
        <div className="v0-card p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="v0-badge">Rekomendasi Menu</span>
              <h2 className="text-lg sm:text-xl font-semibold text-ink tracking-[-0.02em]">
                Coba menu terfavorit di Mene hari ini
              </h2>
            </div>
            <Link
              href="/menu"
              className="v0-btn-ghost hidden sm:inline-flex gap-1"
            >
              <span>Lihat menu</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {signatureItems.map((item) => (
              <div
                key={item.id}
                className="bg-canvas rounded-lg p-3.5 border border-hairline flex flex-col justify-between"
              >
                <div className="relative aspect-video rounded-md overflow-hidden mb-3 bg-surface ring-1 ring-black/[0.08]">
                  <BlurImage
                    src={item.image_url}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-medium text-ink text-sm">{item.name}</h3>
                  <p className="text-xs text-ink-muted line-clamp-1 mt-0.5">
                    {item.description}
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-hairline flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-ink">
                    {formatRupiah(item.price)}
                  </span>
                  <Link
                    href="/menu"
                    className="h-7 px-3 rounded-full bg-primary text-on-primary font-ui text-[11px] font-medium inline-flex items-center hover:bg-primary-hover transition-colors"
                  >
                    Pesan
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Share & Back */}
        <div className="pt-6 border-t border-hairline flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link
            href="/artikel"
            className="text-xs sm:text-sm font-medium text-ink hover:text-ink-muted transition-colors inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Semua Artikel</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="text-xs text-ink-muted">Bagikan:</span>
            <a
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                `${article.title} - Baca di: ${SITE_URL}/artikel/${article.slug}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="w-8 h-8 rounded-full bg-surface border border-hairline text-ink hover:bg-surface-muted flex items-center justify-center transition-colors"
              title="Bagikan ke WhatsApp"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                article.title
              )}&url=${encodeURIComponent(
                `${SITE_URL}/artikel/${article.slug}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="w-8 h-8 rounded-full bg-surface border border-hairline text-ink hover:bg-surface-muted flex items-center justify-center transition-colors"
              title="Bagikan ke Twitter / X"
            >
              <Share2 className="w-4 h-4" />
            </a>
          </div>
        </div>
      </article>

      {/* Related Other Articles */}
      {otherArticles.length > 0 && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 space-y-6">
          <h2 className="text-xl font-semibold text-ink tracking-[-0.03em]">
            Baca juga artikel lainnya
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {otherArticles.map((art) => (
              <Link
                key={art.id}
                href={`/artikel/${art.slug}`}
                className="group v0-card overflow-hidden p-3.5 hover:border-input-border transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-video rounded-md overflow-hidden mb-3 bg-canvas ring-1 ring-black/[0.08]">
                    <BlurImage
                      src={art.cover_image}
                      alt={art.title}
                      fill
                      className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <h3 className="font-medium text-sm text-ink group-hover:text-ink-muted transition-colors line-clamp-2">
                    {art.title}
                  </h3>
                </div>
                <div className="mt-3 text-[11px] text-ink-muted">
                  {formatDate(art.published_at)}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
