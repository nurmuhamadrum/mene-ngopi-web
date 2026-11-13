"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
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
} from "lucide-react";
import { getArticles, saveArticle, deleteArticle } from "@/lib/data/store";
import { Article } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Partial<Article> | null>(null);

  useEffect(() => {
    async function load() {
      const arts = await getArticles();
      setArticles(arts);
    }
    load();
  }, []);

  const handleOpenAdd = () => {
    setEditingArticle({
      title: "",
      slug: "",
      category: "Coffee Guide",
      author: "Mene Editorial",
      cover_image: "https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=1200&auto=format&fit=crop",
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

  const handleDelete = async (id: string, title: string) => {
    if (confirm(`Hapus artikel "${title}"?`)) {
      await deleteArticle(id);
      setArticles((prev) => prev.filter((a) => a.id !== id));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle || !editingArticle.title || !editingArticle.content) return;

    const saved = await saveArticle(editingArticle as any);
    if (editingArticle.id) {
      setArticles((prev) => prev.map((a) => (a.id === saved.id ? saved : a)));
    } else {
      setArticles((prev) => [saved, ...prev]);
    }

    setIsModalOpen(false);
    setEditingArticle(null);
  };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-white">
            Kelola Artikel & SEO Blog
          </h1>
          <p className="text-xs text-zinc-400">
            Tulis dan publikasikan artikel edukasi kopi, rekomendasi makanan, dan kata kunci SEO.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="flex items-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow active:scale-95 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tulis Artikel Baru</span>
        </button>
      </div>

      {/* Articles List Table */}
      <div className="bg-zinc-950 rounded-3xl border border-zinc-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-900 text-zinc-400 uppercase font-semibold">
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
            <tbody className="divide-y divide-zinc-800/60">
              {articles.map((art) => (
                <tr key={art.id} className="hover:bg-zinc-900/50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="relative w-16 h-10 rounded-lg overflow-hidden bg-zinc-800 border border-zinc-700 shrink-0">
                      <Image
                        src={art.cover_image}
                        alt={art.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                  </td>
                  <td className="py-3 px-4 font-bold text-white max-w-sm">
                    <div className="line-clamp-1">{art.title}</div>
                    <p className="text-[11px] text-zinc-500 font-normal line-clamp-1 mt-0.5">
                      {art.excerpt}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-zinc-400">{art.category}</td>
                  <td className="py-3 px-4 text-zinc-400">
                    {art.reading_time_minutes} mnt
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                        art.status === "published"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-amber-500/10 text-amber-300"
                      }`}
                    >
                      {art.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-zinc-400">
                    {formatDate(art.published_at)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/artikel/${art.slug}`}
                        target="_blank"
                        className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
                        title="Lihat Halaman Artikel"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(art)}
                        className="p-2 rounded-lg bg-zinc-800 text-zinc-300 hover:text-white transition-colors"
                        title="Edit Artikel"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(art.id, art.title)}
                        className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:text-red-400 transition-colors"
                        title="Hapus"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editor Modal */}
      {isModalOpen && editingArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-zinc-950 border border-zinc-800 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
              <h3 className="font-bold text-white text-base font-display">
                {editingArticle.id ? "Edit Artikel" : "Tulis Artikel Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 overflow-y-auto text-xs flex-1">
              <div>
                <label className="block text-zinc-400 font-semibold mb-1">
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
                  className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 font-semibold mb-1">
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
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 font-semibold mb-1">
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
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-400 font-semibold mb-1">
                  URL Cover Gambar
                </label>
                <input
                  type="url"
                  value={editingArticle.cover_image || ""}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      cover_image: e.target.value,
                    })
                  }
                  placeholder="https://..."
                  className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
                />
              </div>

              <div>
                <label className="block text-zinc-400 font-semibold mb-1">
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
                  className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
                />
              </div>

              <div>
                <label className="block text-zinc-400 font-semibold mb-1">
                  Isi Konten Artikel (Markdown Format) *
                </label>
                <textarea
                  rows={8}
                  required
                  value={editingArticle.content || ""}
                  onChange={(e) =>
                    setEditingArticle({
                      ...editingArticle,
                      content: e.target.value,
                    })
                  }
                  placeholder="Tulis artikel di sini. Gunakan ### untuk Sub-heading, 1. untuk daftar list..."
                  className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange font-mono text-[11px]"
                />
              </div>

              <div className="p-4 bg-zinc-900 rounded-2xl border border-zinc-800 space-y-3">
                <span className="text-[11px] font-bold uppercase text-mene-orange block">
                  Optimasi SEO Google
                </span>
                <div>
                  <label className="block text-zinc-400 font-medium mb-1">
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
                    className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 font-medium mb-1">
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
                    className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-800 rounded-lg text-white"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-zinc-400 hover:text-white"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white font-bold px-5 py-2.5 rounded-xl shadow"
                >
                  <Save className="w-4 h-4" />
                  <span>Publikasikan Artikel</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

