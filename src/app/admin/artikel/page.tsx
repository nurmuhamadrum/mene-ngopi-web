"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import BlurImage from "@/components/BlurImage";
import Link from "next/link";
import {
  Plus,
  BookOpen,
  Edit2,
  Trash2,
  ExternalLink,
  Save,
  X,
  Sparkles,
  RefreshCw,
  Loader2,
} from "lucide-react";
import { getArticles, saveArticle, deleteArticle, syncArticlesToSupabase } from "@/lib/data/store";
import { Article } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import ConfirmModal from "@/components/ConfirmModal";
import { toast } from "@/components/Toast";
import { ImageUpload } from "@/components/ImageUpload";
import { DEFAULT_ARTICLE_IMAGE } from "@/lib/image-upload";
import { WysiwygEditor } from "@/components/WysiwygEditor";

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Partial<Article> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSyncToSupabase = async () => {
    setIsSyncing(true);
    try {
      const res = await syncArticlesToSupabase();
      if (res.success) {
        toast.success(
          `Berhasil menyinkronkan ${res.count} artikel ke database Supabase!`,
          "Sinkronisasi Berhasil"
        );
        const refreshed = await getArticles();
        setArticles(refreshed);
      } else {
        toast.error(res.error || "Gagal menyinkronkan artikel.", "Gagal Sinkron");
      }
    } catch (err: any) {
      toast.error(err?.message || "Terjadi kesalahan koneksi.", "Gagal");
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const arts = await getArticles();
        setArticles(arts);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleOpenAdd = () => {
    setEditingArticle({
      title: "",
      slug: "",
      category: "Coffee Guide",
      author: "Mene Editorial",
      cover_image: DEFAULT_ARTICLE_IMAGE,
      excerpt: "",
      content: "",
      tags: ["Kopi", "Steak", "Mene"],
      status: "published",
      meta_title: "",
      meta_description: "",
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (article: Article) => {
    setEditingArticle({ ...article });
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteArticle(deleteTarget.id);
      setArticles((prev) => prev.filter((a) => a.id !== deleteTarget.id));
      toast.success(`Artikel "${deleteTarget.title}" berhasil dihapus.`, "Artikel Dihapus");
      setDeleteTarget(null);
    } catch (err) {
      console.error("Gagal menghapus artikel:", err);
      toast.error("Gagal menghapus artikel. Silakan coba lagi.", "Gagal");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle || !editingArticle.title || !editingArticle.content) return;

    try {
      const saved = await saveArticle(editingArticle as any);
      if (editingArticle.id) {
        setArticles((prev) => prev.map((a) => (a.id === saved.id ? saved : a)));
        toast.success(`Artikel "${saved.title}" berhasil diperbarui.`, "Artikel Disimpan");
      } else {
        setArticles((prev) => [saved, ...prev]);
        toast.success(`Artikel baru "${saved.title}" berhasil diterbitkan.`, "Artikel Diterbitkan");
      }

      setIsModalOpen(false);
      setEditingArticle(null);
    } catch (err) {
      console.error("Gagal menyimpan artikel:", err);
      toast.error("Gagal menyimpan artikel. Silakan coba lagi.", "Gagal");
    }
  };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-display text-zinc-900">
            Kelola Artikel Blog
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Tulis dan publikasikan artikel edukasi kopi, rekomendasi makanan, dan target kata kunci Google.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            disabled={isSyncing}
            onClick={handleSyncToSupabase}
            className="flex items-center justify-center gap-2 bg-zinc-100 hover:bg-orange-50 hover:text-mene-orange text-zinc-700 px-4 py-2.5 rounded-xl text-xs font-semibold border border-zinc-200 transition-all cursor-pointer disabled:opacity-50"
            title="Upload atau sinkronkan artikel ke database Supabase"
          >
            {isSyncing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            <span>{isSyncing ? "Menyinkronkan..." : "Sinkronkan ke Supabase"}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="flex items-center justify-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Tulis Artikel Baru</span>
          </button>
        </div>
      </div>

      {/* Articles List Table */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-zinc-200/80 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[640px]">
            <thead className="bg-zinc-50 text-zinc-600 uppercase font-bold border-b border-zinc-200">
              <tr>
                <th className="py-3.5 px-4">Cover</th>
                <th className="py-3.5 px-4">Judul Artikel</th>
                <th className="py-3.5 px-4">Kategori</th>
                <th className="py-3.5 px-4">Waktu Baca</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Tanggal Rilis</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-3 px-4">
                      <div className="w-16 h-10 rounded-lg bg-zinc-200" />
                    </td>
                    <td className="py-3 px-4 space-y-2">
                      <div className="h-4 bg-zinc-200 rounded w-48" />
                      <div className="h-3 bg-zinc-100 rounded w-64" />
                    </td>
                    <td className="py-3 px-4">
                      <div className="h-4 bg-zinc-200 rounded w-20" />
                    </td>
                    <td className="py-3 px-4">
                      <div className="h-4 bg-zinc-200 rounded w-12" />
                    </td>
                    <td className="py-3 px-4">
                      <div className="h-5 bg-zinc-200 rounded-full w-20" />
                    </td>
                    <td className="py-3 px-4">
                      <div className="h-4 bg-zinc-200 rounded w-24" />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-8 h-8 rounded-lg bg-zinc-200" />
                        <div className="w-8 h-8 rounded-lg bg-zinc-200" />
                        <div className="w-8 h-8 rounded-lg bg-zinc-200" />
                      </div>
                    </td>
                  </tr>
                ))
              ) : articles.length > 0 ? (
                articles.map((art) => (
                  <tr key={art.id} className="hover:bg-zinc-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="relative w-16 h-10 rounded-lg overflow-hidden bg-zinc-100 border border-zinc-200 shrink-0">
                        <BlurImage
                          src={art.cover_image || DEFAULT_ARTICLE_IMAGE}
                          alt={art.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 font-bold text-zinc-900 max-w-sm">
                      <div className="line-clamp-1">{art.title}</div>
                      <p className="text-[11px] text-zinc-500 font-normal line-clamp-1 mt-0.5">
                        {art.excerpt}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-zinc-600 font-medium">{art.category}</td>
                    <td className="py-3 px-4 text-zinc-500">
                      {art.reading_time_minutes} mnt
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                          art.status === "published"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {art.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-zinc-500">
                      {formatDate(art.published_at)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/artikel/${art.slug}`}
                          target="_blank"
                          className="p-2 rounded-lg bg-zinc-100 text-zinc-600 hover:text-mene-orange hover:bg-zinc-200 transition-colors border border-zinc-200"
                          title="Lihat Halaman Artikel"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(art)}
                          className="p-2 rounded-lg bg-zinc-100 text-zinc-700 hover:text-mene-orange hover:bg-zinc-200 transition-colors border border-zinc-200"
                          title="Edit Artikel"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ id: art.id, title: art.title })}
                          className="p-2 rounded-lg bg-zinc-100 text-zinc-500 hover:text-red-600 hover:bg-red-50 transition-colors border border-zinc-200"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="text-center py-14 text-zinc-500">
                    <BookOpen className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                    <p className="font-semibold text-zinc-700">Belum Ada Artikel di Database</p>
                    <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
                      Daftar artikel blog masih kosong. Klik tombol &ldquo;Tulis Artikel Baru&rdquo; di atas untuk mempublikasikan artikel edukasi atau promo.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editor Modal */}
      {isModalOpen && editingArticle && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-zinc-200 w-full max-w-2xl rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
            <div className="p-4 sm:p-5 border-b border-zinc-200 flex items-center justify-between bg-zinc-50 shrink-0">
              <h3 className="font-bold text-zinc-900 text-sm sm:text-base font-display">
                {editingArticle.id ? "Edit Artikel" : "Tulis Artikel Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-700 p-1.5 rounded-full hover:bg-zinc-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-4 sm:p-6 space-y-4 overflow-y-auto text-xs flex-1">
              <div>
                <label className="block text-zinc-700 font-semibold mb-1">
                  Judul Artikel *
                </label>
                <input
                  type="text"
                  required
                  value={editingArticle.title || ""}
                  onChange={(e) =>
                    setEditingArticle({ ...editingArticle, title: e.target.value })
                  }
                  placeholder="Contoh: Mengenal Karakter Rasa Kopi Gula Aren Mene"
                  className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-700 font-semibold mb-1">
                    Kategori Artikel
                  </label>
                  <input
                    type="text"
                    value={editingArticle.category || ""}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        category: e.target.value,
                      })
                    }
                    placeholder="Contoh: Coffee Guide / Kuliner"
                    className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
                  />
                </div>

                <div>
                  <label className="block text-zinc-700 font-semibold mb-1">
                    Penulis
                  </label>
                  <input
                    type="text"
                    value={editingArticle.author || ""}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        author: e.target.value,
                      })
                    }
                    placeholder="Barista Mene"
                    className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
                  />
                </div>
              </div>

              <ImageUpload
                label="Cover Artikel (Header & Thumbnail)"
                value={editingArticle.cover_image || ""}
                onChange={(url) =>
                  setEditingArticle({ ...editingArticle, cover_image: url })
                }
                defaultImage={DEFAULT_ARTICLE_IMAGE}
                folder="articles"
                aspectRatio="video"
                onNotify={(type, msg) => {
                  if (type === "success") toast.success(msg);
                  else if (type === "error") toast.error(msg);
                  else toast.info(msg);
                }}
              />

              <div>
                <label className="block text-zinc-700 font-semibold mb-1">
                  Ringkasan / Excerpt (Muncul di Google & Kartu Artikel)
                </label>
                <textarea
                  rows={2}
                  value={editingArticle.excerpt || ""}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      excerpt: e.target.value,
                    })
                  }
                  placeholder="Ringkasan 1-2 kalimat pengantar artikel..."
                  className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
                />
              </div>

              <div>
                <label className="block text-zinc-700 font-semibold mb-1">
                  Isi Konten Artikel (Editor WYSIWYG) *
                </label>
                <WysiwygEditor
                  value={editingArticle.content || ""}
                  onChange={(html) =>
                    setEditingArticle({
                      ...editingArticle,
                      content: html,
                    })
                  }
                  placeholder="Tulis artikel lengkap di sini. Gunakan toolbar di atas untuk format judul, tebal, miring, list, dan link..."
                />
              </div>

              <div className="p-4 bg-orange-50/60 rounded-2xl border border-orange-200/80 space-y-3">
                <span className="text-[11px] font-bold uppercase text-mene-orange block">
                  Optimasi Google SEO
                </span>
                <div>
                  <label className="block text-zinc-700 font-medium mb-1">
                    Meta Title
                  </label>
                  <input
                    type="text"
                    value={editingArticle.meta_title || ""}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        meta_title: e.target.value,
                      })
                    }
                    placeholder="Judul yang tampil di halaman hasil pencarian Google"
                    className="w-full px-3 py-1.5 bg-white border border-zinc-300 rounded-lg text-zinc-900"
                  />
                </div>
                <div>
                  <label className="block text-zinc-700 font-medium mb-1">
                    Meta Description
                  </label>
                  <input
                    type="text"
                    value={editingArticle.meta_description || ""}
                    onChange={(e) =>
                      setEditingArticle({
                        ...editingArticle,
                        meta_description: e.target.value,
                      })
                    }
                    placeholder="Deskripsi singkat yang tampil di Google (maks 160 karakter)"
                    className="w-full px-3 py-1.5 bg-white border border-zinc-300 rounded-lg text-zinc-900"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-zinc-600 hover:bg-zinc-100 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white font-bold px-5 py-2.5 rounded-xl shadow active:scale-95 transition-all"
                >
                  <Save className="w-4 h-4" />
                  <span>Publikasikan Artikel</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Hapus Artikel SEO"
        message={`Apakah Anda yakin ingin menghapus artikel "${deleteTarget?.title}"? Tindakan ini akan menghapus artikel dari website publik dan tidak dapat dikembalikan.`}
        confirmLabel="Ya, Hapus Artikel"
        cancelLabel="Batal"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
