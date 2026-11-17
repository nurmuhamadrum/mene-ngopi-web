"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import BlurImage from "@/components/BlurImage";
import {
  Plus,
  Instagram,
  Edit2,
  Trash2,
  ExternalLink,
  Save,
  X,
  Heart,
  MessageCircle,
  Eye,
  EyeOff,
  Sparkles,
  Link as LinkIcon,
} from "lucide-react";
import {
  getInstagramPosts,
  saveInstagramPost,
  deleteInstagramPost,
  toggleInstagramPostActive,
  getCafeSettings,
} from "@/lib/data/store";
import { InstagramPost, CafeSettings } from "@/lib/types";
import ConfirmModal from "@/components/ConfirmModal";
import { toast } from "@/components/Toast";
import { ImageUpload } from "@/components/ImageUpload";
import Link from "next/link";

const DEFAULT_POST_IMAGE =
  "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?q=80&w=800&auto=format&fit=crop";

export default function AdminGalleryPage() {
  const [posts, setPosts] = useState<InstagramPost[]>([]);
  const [settings, setSettings] = useState<Partial<CafeSettings>>({});
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Partial<InstagramPost> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<InstagramPost | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  async function loadData() {
    setLoading(true);
    try {
      const [postList, cafeSet] = await Promise.all([
        getInstagramPosts(),
        getCafeSettings(),
      ]);
      setPosts(postList);
      if (cafeSet) setSettings(cafeSet);
    } catch (err) {
      console.error("Gagal memuat galeri:", err);
      toast.error("Gagal memuat data galeri Instagram.", "Error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();

    const handleUpdate = () => loadData();
    window.addEventListener("mene_instagram_updated", handleUpdate);
    return () => window.removeEventListener("mene_instagram_updated", handleUpdate);
  }, []);

  const profileUrl = settings.instagram || "https://instagram.com/mene.ngopi";
  const accountHandle = (() => {
    const parts = profileUrl.replace(/\/+$/, "").split("/");
    const handle = parts[parts.length - 1];
    return handle ? (handle.startsWith("@") ? handle : `@${handle}`) : "@mene.ngopi";
  })();

  const handleOpenAdd = () => {
    setEditingPost({
      image_url: DEFAULT_POST_IMAGE,
      caption: "",
      tag: "#MeneNgopi",
      likes: Math.floor(Math.random() * 200) + 150,
      comments: Math.floor(Math.random() * 20) + 10,
      post_url: profileUrl,
      sort_order: posts.length + 1,
      is_active: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (post: InstagramPost) => {
    setEditingPost({ ...post });
    setIsModalOpen(true);
  };

  const handleToggleActive = async (id: string, current: boolean) => {
    const nextState = !current;
    try {
      await toggleInstagramPostActive(id, nextState);
      setPosts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, is_active: nextState } : p))
      );
      toast.success(
        nextState
          ? "Postingan kini ditampilkan di website."
          : "Postingan disembunyikan dari website.",
        nextState ? "Postingan Aktif" : "Postingan Nonaktif"
      );
    } catch (err) {
      console.error("Gagal mengubah status aktif:", err);
      toast.error("Gagal memperbarui status postingan.", "Gagal");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteInstagramPost(deleteTarget.id);
      setPosts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      toast.success("Foto postingan Instagram berhasil dihapus.", "Postingan Dihapus");
      setDeleteTarget(null);
    } catch (err) {
      console.error("Gagal menghapus postingan:", err);
      toast.error("Gagal menghapus postingan. Silakan coba lagi.", "Gagal");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost || !editingPost.image_url) {
      toast.error("Harap sertakan foto postingan Instagram.", "Foto Diperlukan");
      return;
    }

    setIsSaving(true);
    try {
      const saved = await saveInstagramPost({
        ...editingPost,
        caption: editingPost.caption || "",
        image_url: editingPost.image_url,
        likes: Number(editingPost.likes) || 0,
        comments: Number(editingPost.comments) || 0,
        sort_order: Number(editingPost.sort_order) || 1,
        is_active: editingPost.is_active ?? true,
      });

      if (editingPost.id) {
        setPosts((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
        toast.success("Postingan Instagram berhasil diperbarui.", "Berhasil Disimpan");
      } else {
        setPosts((prev) => [saved, ...prev]);
        toast.success("Foto baru berhasil ditambahkan ke galeri.", "Berhasil Ditambahkan");
      }

      setIsModalOpen(false);
      setEditingPost(null);
    } catch (err) {
      console.error("Gagal menyimpan postingan:", err);
      toast.error("Gagal menyimpan postingan. Silakan coba lagi.", "Gagal");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold font-display text-zinc-900">
              Kelola Galeri Instagram
            </h1>
            <span className="bg-pink-100 text-pink-700 text-xs font-bold px-2.5 py-0.5 rounded-full border border-pink-200">
              {posts.length} Foto
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Kelola foto feed, ulasan, momen pelanggan, dan tautan Instagram yang tampil di beranda website.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-700 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-2xs"
          >
            <Instagram className="w-3.5 h-3.5 text-pink-600" />
            <span>Lihat Profil {accountHandle}</span>
            <ExternalLink className="w-3 h-3 text-zinc-400" />
          </a>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 bg-gradient-to-r from-pink-600 to-orange-500 hover:from-pink-700 hover:to-orange-600 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Tambah Foto Instagram</span>
          </button>
        </div>
      </div>

      {/* Account Info Pill */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-pink-50/70 via-purple-50/50 to-orange-50/70 border border-pink-200/60 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-pink-600 to-orange-500 text-white flex items-center justify-center shadow-sm shrink-0">
            <Instagram className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm text-zinc-900">{accountHandle}</span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                Terhubung
              </span>
            </div>
            <p className="text-xs text-zinc-500">
              Pengunjung website dapat mengklik setiap foto untuk langsung membuka postingan di aplikasi Instagram.
            </p>
          </div>
        </div>

        <Link
          href="/admin/pengaturan"
          className="text-xs font-bold text-pink-700 hover:text-pink-800 hover:underline shrink-0 flex items-center gap-1"
        >
          <span>Ubah URL Profil di Pengaturan</span>
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>

      {/* Posts Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-zinc-200 p-4 space-y-3 animate-pulse"
            >
              <div className="aspect-square bg-zinc-100 rounded-xl w-full" />
              <div className="h-4 bg-zinc-100 rounded w-3/4" />
              <div className="h-3 bg-zinc-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-zinc-200 space-y-3 max-w-md mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-pink-100 text-pink-600 flex items-center justify-center mx-auto">
            <Instagram className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-base text-zinc-900">Belum Ada Foto Galeri</h3>
          <p className="text-xs text-zinc-500 leading-relaxed">
            Tambahkan foto kopi, steak, suasana cafe, atau repost postingan pelanggan agar beranda tampil lebih hidup.
          </p>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 bg-mene-orange text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Foto Sekarang</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {posts.map((post) => (
            <div
              key={post.id}
              className={`bg-white rounded-2xl border transition-all duration-300 flex flex-col overflow-hidden shadow-2xs hover:shadow-md ${
                post.is_active === false
                  ? "border-zinc-200/60 opacity-60 bg-zinc-50/50"
                  : "border-zinc-200/90 hover:border-pink-300"
              }`}
            >
              {/* Media Preview Box */}
              <div className="relative aspect-square w-full bg-zinc-900 overflow-hidden group">
                <BlurImage
                  src={post.image_url}
                  alt={post.caption || "Instagram Feed"}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Status Badge */}
                <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs backdrop-blur-md ${
                      post.is_active === false
                        ? "bg-zinc-800/80 text-zinc-300 border border-zinc-600"
                        : "bg-emerald-600/90 text-white"
                    }`}
                  >
                    {post.is_active === false ? "Disembunyikan" : "Tampil di Web"}
                  </span>
                  {post.sort_order !== undefined && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-black/50 text-white/90 backdrop-blur-md">
                      #{post.sort_order}
                    </span>
                  )}
                </div>

                {/* Tag Badge */}
                {post.tag && (
                  <div className="absolute bottom-3 left-3 z-10">
                    <span className="text-[10px] font-bold text-amber-300 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-md">
                      {post.tag}
                    </span>
                  </div>
                )}

                {/* Quick External Link */}
                <a
                  href={post.post_url || profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/50 hover:bg-pink-600 text-white flex items-center justify-center transition-colors shadow-sm backdrop-blur-md"
                  title="Buka Postingan di Instagram"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Info Body */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <p className="text-xs text-zinc-700 font-medium line-clamp-2 leading-relaxed min-h-[2rem]">
                    {post.caption || <span className="text-zinc-400 italic">Tidak ada caption</span>}
                  </p>

                  <div className="flex items-center gap-3 text-xs text-zinc-500 pt-1">
                    <span className="flex items-center gap-1 font-semibold text-rose-600">
                      <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                      {post.likes || 0}
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-zinc-600">
                      <MessageCircle className="w-3.5 h-3.5" />
                      {post.comments || 0}
                    </span>
                  </div>
                </div>

                {/* Action Bar */}
                <div className="pt-2 border-t border-zinc-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(post.id, post.is_active ?? true)}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      post.is_active === false
                        ? "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                        : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    }`}
                    title={post.is_active === false ? "Aktifkan di web" : "Sembunyikan dari web"}
                  >
                    {post.is_active === false ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Nonaktif</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Aktif</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(post)}
                      className="p-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 transition-colors"
                      title="Edit Postingan"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(post)}
                      className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors"
                      title="Hapus Foto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Add / Edit */}
      {isModalOpen && editingPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-zinc-200 overflow-hidden my-8">
            <div className="flex items-center justify-between p-5 sm:p-6 border-b border-zinc-100 bg-zinc-50/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center">
                  <Instagram className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-base sm:text-lg text-zinc-900 font-display">
                  {editingPost.id ? "Edit Foto Instagram" : "Tambah Foto Instagram Baru"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingPost(null);
                }}
                className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* Photo Upload */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-zinc-700">
                  Foto Postingan <span className="text-red-500">*</span>
                </label>
                <ImageUpload
                  value={editingPost.image_url || ""}
                  onChange={(url) => setEditingPost({ ...editingPost, image_url: url })}
                  folder="gallery"
                  aspectRatio="square"
                  defaultImage={DEFAULT_POST_IMAGE}
                />
                <p className="text-[11px] text-zinc-400">
                  Gunakan foto aspek rasio 1:1 (persegi) untuk hasil terbaik.
                </p>
              </div>

              {/* Caption */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-zinc-700">
                  Caption / Pesan Singkat
                </label>
                <textarea
                  rows={3}
                  value={editingPost.caption || ""}
                  onChange={(e) => setEditingPost({ ...editingPost, caption: e.target.value })}
                  placeholder="Contoh: Segarnya Kopi Susu MENE Gula Aren untuk mengawali harimu!..."
                  className="w-full text-xs p-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500"
                />
              </div>

              {/* Tag & Order */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-zinc-700">
                    Hashtag / Label
                  </label>
                  <input
                    type="text"
                    value={editingPost.tag || ""}
                    onChange={(e) => setEditingPost({ ...editingPost, tag: e.target.value })}
                    placeholder="#KopiMene #EsKopiSusu"
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-zinc-700">
                    Urutan Tampilan
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editingPost.sort_order ?? 1}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, sort_order: parseInt(e.target.value) || 1 })
                    }
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500"
                  />
                </div>
              </div>

              {/* Post URL */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-zinc-700">
                  Tautan Postingan Instagram (URL)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-400">
                    <LinkIcon className="w-3.5 h-3.5" />
                  </div>
                  <input
                    type="url"
                    value={editingPost.post_url || ""}
                    onChange={(e) => setEditingPost({ ...editingPost, post_url: e.target.value })}
                    placeholder={profileUrl}
                    className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500 font-mono"
                  />
                </div>
                <p className="text-[11px] text-zinc-400">
                  Bila dikosongkan, tombol akan mengarahkan ke halaman profil Instagram utama.
                </p>
              </div>

              {/* Likes & Comments Counters */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-zinc-700">
                    Jumlah Likes ❤️
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingPost.likes ?? 0}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, likes: parseInt(e.target.value) || 0 })
                    }
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-zinc-700">
                    Jumlah Komentar 💬
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingPost.comments ?? 0}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, comments: parseInt(e.target.value) || 0 })
                    }
                    className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-pink-500/30 focus:border-pink-500"
                  />
                </div>
              </div>

              {/* Active Toggle */}
              <div className="pt-2">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={editingPost.is_active ?? true}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, is_active: e.target.checked })
                    }
                    className="w-4 h-4 rounded text-pink-600 focus:ring-pink-500 border-zinc-300"
                  />
                  <span className="text-xs font-bold text-zinc-800">
                    Tampilkan postingan ini di galeri beranda website
                  </span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-zinc-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingPost(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-600 hover:bg-zinc-100 transition-colors"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-1.5 bg-gradient-to-r from-pink-600 to-orange-500 hover:from-pink-700 hover:to-orange-600 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95 disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSaving ? "Menyimpan..." : "Simpan Postingan"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Hapus Foto Instagram?"
        message={`Apakah Anda yakin ingin menghapus foto "${deleteTarget?.caption?.slice(0, 40) || deleteTarget?.tag || "Instagram Post"}" dari galeri?`}
        confirmText="Ya, Hapus Foto"
        cancelText="Batal"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
