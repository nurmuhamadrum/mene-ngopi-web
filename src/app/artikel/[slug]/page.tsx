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
  Bookmark,
  Coffee,
  CheckCircle2,
  ChevronRight,
  MessageCircle,
} from "lucide-react";
import { getArticleBySlug, getArticles, getMenuItems, getCafeSettings } from "@/lib/data/store";
import { formatDate } from "@/lib/utils";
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
  const [article, settings] = await Promise.all([
    getArticleBySlug(params.slug),
    getCafeSettings(),
  ]);
  const brand = settings.name || "mene.";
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

  // Structured Data Schema for Google Rich Results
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
    <div className="min-h-screen pb-24">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb Header */}
      <div className="bg-white border-b border-zinc-200/80 py-4">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-xs text-zinc-500">
            <Link href="/" className="hover:text-mene-orange">
              Beranda
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/artikel" className="hover:text-mene-orange">
              Artikel
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-zinc-800 font-semibold truncate max-w-xs sm:max-w-md">
              {article.title}
            </span>
          </nav>
        </div>
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Article Meta Header */}
        <div className="space-y-4">
          <span className="inline-block px-3 py-1 rounded-full bg-mene-orange/10 text-mene-orange text-xs font-bold uppercase tracking-wider">
            {article.category}
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-900 font-display leading-[1.2]">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500 pt-2 border-b border-zinc-200 pb-6">
            <div className="flex items-center gap-1.5 font-medium text-zinc-800">
              <User className="w-4 h-4 text-mene-orange" />
              <span>{article.author}</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-zinc-400" />
              <span>{formatDate(article.published_at)}</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-zinc-400" />
              <span>{article.reading_time_minutes} menit baca</span>
            </div>
          </div>
        </div>

        {/* Cover Image */}
        <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden shadow-lg bg-zinc-900">
          <BlurImage
            src={article.cover_image}
            alt={article.title}
            fill
            className="object-cover"
            priority
          />
        </div>

        {/* Excerpt Lead */}
        <div className="p-6 rounded-2xl bg-amber-500/10 border-l-4 border-mene-orange text-zinc-800 text-base sm:text-lg leading-relaxed font-medium">
          {article.excerpt}
        </div>

        {/* Article Body Content */}
        <div
          className="article-content prose prose-zinc lg:prose-lg max-w-none text-zinc-700 leading-relaxed font-sans
            prose-headings:font-display prose-headings:font-bold prose-headings:text-zinc-900
            prose-h2:text-2xl sm:prose-h2:text-3xl prose-h2:mt-8 prose-h2:mb-4
            prose-h3:text-xl sm:prose-h3:text-2xl prose-h3:mt-6 prose-h3:mb-3
            prose-p:text-base sm:prose-p:text-lg prose-p:leading-relaxed prose-p:mb-4
            prose-ul:list-disc prose-ul:pl-6 prose-ul:my-4 prose-ul:space-y-1.5
            prose-ol:list-decimal prose-ol:pl-6 prose-ol:my-4 prose-ol:space-y-1.5
            prose-li:text-base sm:prose-li:text-lg
            prose-blockquote:border-l-4 prose-blockquote:border-mene-orange prose-blockquote:bg-orange-50/50 prose-blockquote:py-2.5 prose-blockquote:px-5 prose-blockquote:rounded-r-2xl prose-blockquote:italic prose-blockquote:text-zinc-800
            prose-a:text-mene-orange prose-a:font-semibold hover:prose-a:underline
            prose-hr:my-8 prose-hr:border-zinc-200"
          dangerouslySetInnerHTML={{ __html: markdownToHtml(article.content) }}
        />

        {/* Article Tags */}
        <div className="pt-6 border-t border-zinc-200">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 block mb-3">
            Topik Terkait
          </span>
          <div className="flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="bg-zinc-100 hover:bg-zinc-200 text-zinc-700 px-3 py-1 rounded-full text-xs font-medium transition-colors"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Cross-Sell Related Menu Widget */}
        <div className="bg-zinc-900 text-white rounded-3xl p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-mene-orange text-white p-2.5 rounded-xl">
                <Coffee className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-mene-orange">
                  Rekomendasi Menu
                </span>
                <h3 className="text-lg font-bold font-display">
                  Coba Menu Terfavorit di Mene Hari Ini
                </h3>
              </div>
            </div>
            <Link
              href="/menu"
              className="hidden sm:inline-flex text-xs font-bold text-mene-orange hover:text-white transition-colors"
            >
              Lihat Menu Lengkap &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {signatureItems.map((item) => (
              <div
                key={item.id}
                className="bg-zinc-800 rounded-2xl p-4 border border-zinc-700/60 flex flex-col justify-between"
              >
                <div className="relative aspect-video rounded-xl overflow-hidden mb-3 bg-zinc-700">
                  <BlurImage
                    src={item.image_url}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">{item.name}</h4>
                  <p className="text-xs text-zinc-400 line-clamp-1 mt-0.5">
                    {item.description}
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-zinc-700 flex items-center justify-between">
                  <span className="text-sm font-bold text-mene-orange font-display">
                    {item.price.toLocaleString("id-ID")}
                  </span>
                  <Link
                    href={`/menu`}
                    className="text-xs bg-zinc-700 hover:bg-mene-orange text-white px-2.5 py-1 rounded-lg font-semibold transition-colors"
                  >
                    Pesan
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Social Share & Back */}
        <div className="pt-6 border-t border-zinc-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link
            href="/artikel"
            className="text-xs font-bold text-zinc-600 hover:text-mene-orange flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Semua Artikel</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400 font-medium">Bagikan:</span>
            <a
              href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                `${article.title} - Baca di: ${SITE_URL}/artikel/${article.slug}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-full bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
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
              className="p-2 rounded-full bg-zinc-100 text-zinc-700 hover:bg-zinc-200 transition-colors"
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
          <h3 className="text-xl font-bold text-zinc-900 font-display">
            Baca Juga Artikel Lainnya
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {otherArticles.map((art) => (
              <Link
                key={art.id}
                href={`/artikel/${art.slug}`}
                className="group bg-white rounded-2xl overflow-hidden border border-zinc-200/80 p-4 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-video rounded-xl overflow-hidden mb-3 bg-zinc-100">
                    <BlurImage
                      src={art.cover_image}
                      alt={art.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <h4 className="font-bold text-sm text-zinc-900 group-hover:text-mene-orange transition-colors line-clamp-2">
                    {art.title}
                  </h4>
                </div>
                <div className="mt-3 text-[11px] text-zinc-400">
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

