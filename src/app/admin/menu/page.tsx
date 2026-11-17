"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import BlurImage from "@/components/BlurImage";
import Link from "next/link";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Star,
  Coffee,
  X,
  Save,
  Flame,
  Snowflake,
  Loader2,
  ChevronDown,
  RefreshCw,
  FolderTree,
  Sparkles,
  Zap,
} from "lucide-react";
import ConfirmModal from "@/components/ConfirmModal";
import { toast } from "@/components/Toast";
import { ImageUpload } from "@/components/ImageUpload";
import { DEFAULT_MENU_IMAGE } from "@/lib/image-upload";
import {
  getMenuItems,
  getCategories,
  saveMenuItem,
  deleteMenuItem,
  toggleMenuItemAvailability,
  toggleMenuItemRecommended,
  toggleMenuItemNew,
  syncMenuItemsToSupabase,
} from "@/lib/data/store";
import { MenuItem, Category } from "@/lib/types";
import { formatRupiah } from "@/lib/utils";

export default function AdminMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "available" | "soldout" | "recommended" | "bestseller" | "new"
  >("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Partial<MenuItem> | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [togglingRecId, setTogglingRecId] = useState<string | null>(null);
  const [togglingNewId, setTogglingNewId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSyncToSupabase = async () => {
    setIsSyncing(true);
    try {
      const res = await syncMenuItemsToSupabase();
      if (res.success) {
        toast.success(
          `Berhasil menyinkronkan ${res.count} menu ke database Supabase!`,
          "Sinkronisasi Berhasil"
        );
        const [refreshedItems, refreshedCats] = await Promise.all([
          getMenuItems(),
          getCategories(),
        ]);
        setItems(refreshedItems);
        setCategories(refreshedCats);
      } else {
        toast.error(res.error || "Gagal menyinkronkan menu.", "Gagal Sinkron");
      }
    } catch (err: any) {
      toast.error(err?.message || "Terjadi kesalahan koneksi.", "Gagal");
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [mItems, mCats] = await Promise.all([getMenuItems(), getCategories()]);
        setItems(mItems);
        setCategories(mCats);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        if (!item.name.toLowerCase().includes(q) && !item.category_name?.toLowerCase().includes(q)) {
          return false;
        }
      }
      if (selectedCat !== "all" && item.category_id !== selectedCat) return false;
      if (statusFilter === "available" && !item.is_available) return false;
      if (statusFilter === "soldout" && item.is_available) return false;
      if (statusFilter === "recommended" && !item.is_recommended) return false;
      if (statusFilter === "bestseller" && !item.is_bestseller) return false;
      if (statusFilter === "new" && !item.is_new) return false;
      return true;
    });
  }, [items, search, selectedCat, statusFilter]);

  const handleToggle = async (id: string, current: boolean) => {
    setTogglingId(id);
    try {
      await toggleMenuItemAvailability(id, !current);
      setItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, is_available: !current } : i))
      );
      toast.success(
        !current
          ? "Status menu diubah menjadi Tersedia."
          : "Status menu diubah menjadi Habis (Sold Out).",
        "Stok Diperbarui"
      );
    } catch (err) {
      console.error("Gagal mengubah status ketersediaan:", err);
      toast.error("Gagal mengubah status ketersediaan menu.", "Gagal");
    } finally {
      setTogglingId(null);
    }
  };

  const handleToggleRecommended = async (id: string, current: boolean) => {
    setTogglingRecId(id);
    try {
      await toggleMenuItemRecommended(id, !current);
      setItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, is_recommended: !current } : i))
      );
      toast.success(
        !current
          ? "Menu ditambahkan ke daftar Rekomendasi."
          : "Menu dihapus dari daftar Rekomendasi.",
        "Rekomendasi Diperbarui"
      );
    } catch (err) {
      console.error("Gagal mengubah status rekomendasi:", err);
      toast.error("Gagal mengubah status rekomendasi menu.", "Gagal");
    } finally {
      setTogglingRecId(null);
    }
  };

  const handleToggleNew = async (id: string, current: boolean) => {
    setTogglingNewId(id);
    try {
      await toggleMenuItemNew(id, !current);
      setItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, is_new: !current } : i))
      );
      toast.success(
        !current
          ? "Menu ditandai sebagai Menu Baru (New)."
          : "Flagging Menu Baru (New) dihapus.",
        "Status Diperbarui"
      );
    } catch (err) {
      console.error("Gagal mengubah status menu baru:", err);
      toast.error("Gagal mengubah status menu baru.", "Gagal");
    } finally {
      setTogglingNewId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteMenuItem(deleteTarget.id);
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      toast.success(`Menu "${deleteTarget.name}" berhasil dihapus.`, "Menu Dihapus");
      setDeleteTarget(null);
    } catch (err) {
      console.error("Gagal menghapus menu:", err);
      toast.error("Gagal menghapus menu. Silakan coba lagi.", "Gagal");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingItem({
      name: "",
      category_id: categories[0]?.id || "cat-sig",
      category_name: categories[0]?.name || "Signature",
      price: 20000,
      price_hot: undefined,
      price_ice: undefined,
      description: "",
      image_url: DEFAULT_MENU_IMAGE,
      is_available: true,
      is_bestseller: false,
      is_recommended: false,
      is_new: false,
      has_temperature_options: false,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: MenuItem) => {
    setEditingItem({
      ...item,
      is_recommended: !!item.is_recommended,
      is_new: !!item.is_new,
      has_temperature_options: !!item.has_temperature_options,
      price_hot: item.price_hot ?? undefined,
      price_ice: item.price_ice ?? undefined,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editingItem.name || !editingItem.price) return;

    const cat = categories.find((c) => c.id === editingItem.category_id);
    const itemToSave = {
      ...editingItem,
      category_name: cat ? cat.name : editingItem.category_name,
    };

    setIsSaving(true);
    try {
      const saved = await saveMenuItem(itemToSave as any);

      if (editingItem.id) {
        setItems((prev) => prev.map((i) => (i.id === saved.id ? saved : i)));
        toast.success(`Menu "${saved.name}" berhasil diperbarui.`, "Menu Disimpan");
      } else {
        setItems((prev) => [saved, ...prev]);
        toast.success(`Menu baru "${saved.name}" berhasil ditambahkan.`, "Menu Ditambahkan");
      }
      setIsModalOpen(false);
      setEditingItem(null);
    } catch (err: any) {
      console.error("Gagal menyimpan menu:", err);
      toast.error(err?.message || "Gagal menyimpan data menu. Silakan coba lagi.", "Gagal");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-display text-zinc-900">
            Kelola Menu & Ketersediaan Stok
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Total {items.length} menu makanan, minuman, dan cemilan terdaftar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <Link
            href="/admin/kategori"
            className="flex items-center justify-center gap-1.5 bg-white hover:bg-zinc-50 text-zinc-700 px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-zinc-200 shadow-2xs transition-all"
            title="Kelola Kategori Menu"
          >
            <FolderTree className="w-3.5 h-3.5 text-mene-orange" />
            <span>Kelola Kategori</span>
          </Link>

          <button
            type="button"
            disabled={isSyncing}
            onClick={handleSyncToSupabase}
            className="flex items-center justify-center gap-2 bg-zinc-100 hover:bg-orange-50 hover:text-mene-orange text-zinc-700 px-4 py-2.5 rounded-xl text-xs font-semibold border border-zinc-200 transition-all cursor-pointer disabled:opacity-50"
            title="Upload atau sinkronkan menu dan kategori ke database Supabase"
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
            <span>Tambah Menu Baru</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-zinc-200/80 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="relative w-full md:flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari menu berdasarkan nama..."
              className="w-full pl-10 pr-4 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-mene-orange"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 w-full md:w-auto md:flex md:items-center">
            {/* Category Select */}
            <div className="relative">
              <select
                value={selectedCat}
                onChange={(e) => setSelectedCat(e.target.value)}
                className="w-full md:w-auto appearance-none bg-zinc-50 border border-zinc-300 text-xs text-zinc-800 py-2 pl-3.5 pr-8 rounded-xl focus:outline-none focus:border-mene-orange font-medium cursor-pointer"
              >
                <option value="all">Semua Kategori ({items.length})</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Status Filter */}
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="w-full md:w-auto appearance-none bg-zinc-50 border border-zinc-300 text-xs text-zinc-800 py-2 pl-3.5 pr-8 rounded-xl focus:outline-none focus:border-mene-orange font-medium cursor-pointer"
              >
                <option value="all">Semua Status</option>
                <option value="available">Tersedia Saja</option>
                <option value="soldout">Habis Saja</option>
                <option value="new">Menu Baru (New) Saja</option>
                <option value="recommended">Rekomendasi Saja</option>
                <option value="bestseller">Best Seller Saja</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Menu Table */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-zinc-200/80 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[640px]">
            <thead className="bg-zinc-50 text-zinc-600 uppercase font-bold border-b border-zinc-200">
              <tr>
                <th className="py-3.5 px-4">Foto</th>
                <th className="py-3.5 px-4">Nama Menu</th>
                <th className="py-3.5 px-4">Kategori</th>
                <th className="py-3.5 px-4">Harga</th>
                <th className="py-3.5 px-4">Status Stok</th>
                <th className="py-3.5 px-4 text-center">New</th>
                <th className="py-3.5 px-4 text-center">Best Seller</th>
                <th className="py-3.5 px-4 text-center">Rekomendasi</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                Array.from({ length: 6 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-3 px-4">
                      <div className="w-12 h-12 rounded-xl bg-zinc-200" />
                    </td>
                    <td className="py-3 px-4 space-y-2">
                      <div className="h-4 bg-zinc-200 rounded w-36" />
                      <div className="h-3 bg-zinc-100 rounded w-48" />
                    </td>
                    <td className="py-3 px-4">
                      <div className="h-4 bg-zinc-200 rounded w-20" />
                    </td>
                    <td className="py-3 px-4">
                      <div className="h-4 bg-zinc-200 rounded w-16" />
                    </td>
                    <td className="py-3 px-4">
                      <div className="h-6 bg-zinc-200 rounded-full w-24" />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="h-4 bg-zinc-100 rounded w-8 mx-auto" />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="h-4 bg-zinc-100 rounded w-8 mx-auto" />
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="h-4 bg-zinc-100 rounded w-8 mx-auto" />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-8 h-8 rounded-lg bg-zinc-200" />
                        <div className="w-8 h-8 rounded-lg bg-zinc-200" />
                      </div>
                    </td>
                  </tr>
                ))
              ) : filteredItems.length > 0 ? (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-zinc-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200 shrink-0">
                        <BlurImage
                          src={item.image_url || DEFAULT_MENU_IMAGE}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 font-bold text-zinc-900 max-w-xs">
                      <div>{item.name}</div>
                      <p className="text-[11px] text-zinc-500 font-normal line-clamp-1 mt-0.5">
                        {item.description}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-zinc-600 font-medium">
                      <span>{item.category_name}</span>
                      {(item.category_id === "cat-bakehouse" ||
                        item.category_name?.toLowerCase().includes("bakehouse") ||
                        item.category_name?.toLowerCase().includes("pastry")) && (
                        <span className="block mt-0.5 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60 w-fit">
                          🥐 Stand Bakehouse
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-bold text-zinc-800 font-display">
                      {formatRupiah(item.price)}
                      {item.has_temperature_options && (
                        <span className="flex items-center gap-1.5 mt-0.5 text-[10px] font-normal text-zinc-500">
                          {item.price_hot !== null && item.price_hot !== undefined && (
                            <span className="inline-flex items-center gap-0.5 text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200/60 font-medium">
                              <Flame className="w-2.5 h-2.5 text-amber-500" />
                              <span>{formatRupiah(item.price_hot || item.price)}</span>
                            </span>
                          )}
                          {item.price_ice !== null && item.price_ice !== undefined && (
                            <span className="inline-flex items-center gap-0.5 text-sky-700 bg-sky-50 px-1.5 py-0.2 rounded border border-sky-200/60 font-medium">
                              <Snowflake className="w-2.5 h-2.5 text-sky-500" />
                              <span>{formatRupiah(item.price_ice || item.price)}</span>
                            </span>
                          )}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        disabled={togglingId === item.id}
                        onClick={() => handleToggle(item.id, item.is_available)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold transition-all border ${
                          togglingId === item.id
                            ? "opacity-60 cursor-not-allowed bg-zinc-100 text-zinc-500 border-zinc-200"
                            : item.is_available
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 active:scale-95"
                            : "bg-red-50 text-red-700 border-red-200 hover:bg-red-100 active:scale-95"
                        }`}
                      >
                        {togglingId === item.id ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-zinc-500" />
                            <span>Menyimpan...</span>
                          </>
                        ) : item.is_available ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Tersedia</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-3.5 h-3.5 text-red-600" />
                            <span>Habis</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        disabled={togglingNewId === item.id}
                        onClick={() => handleToggleNew(item.id, !!item.is_new)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all border cursor-pointer active:scale-95 ${
                          item.is_new
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                            : "bg-zinc-50 text-zinc-400 border-zinc-200 hover:text-zinc-700 hover:bg-zinc-100"
                        }`}
                        title={
                          item.is_new
                            ? "Klik untuk menghapus status Menu Baru"
                            : "Klik untuk menandai sebagai Menu Baru (New)"
                        }
                      >
                        {togglingNewId === item.id ? (
                          <Loader2 className="w-3 h-3 animate-spin text-emerald-600" />
                        ) : (
                          <Zap
                            className={`w-3 h-3 ${
                              item.is_new ? "text-emerald-600 fill-current" : "text-zinc-400"
                            }`}
                          />
                        )}
                        <span>{item.is_new ? "Ya" : "Tidak"}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {item.is_bestseller ? (
                        <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold text-[10px]">
                          <Star className="w-3 h-3 fill-current text-amber-600" />
                          <span>Ya</span>
                        </span>
                      ) : (
                        <span className="text-zinc-400">-</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        disabled={togglingRecId === item.id}
                        onClick={() => handleToggleRecommended(item.id, !!item.is_recommended)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all border cursor-pointer active:scale-95 ${
                          item.is_recommended
                            ? "bg-orange-50 text-mene-orange border-orange-200 hover:bg-orange-100"
                            : "bg-zinc-50 text-zinc-400 border-zinc-200 hover:text-zinc-700 hover:bg-zinc-100"
                        }`}
                        title={
                          item.is_recommended
                            ? "Klik untuk membatalkan rekomendasi"
                            : "Klik untuk jadikan menu rekomendasi"
                        }
                      >
                        {togglingRecId === item.id ? (
                          <Loader2 className="w-3 h-3 animate-spin text-mene-orange" />
                        ) : (
                          <Sparkles
                            className={`w-3 h-3 ${
                              item.is_recommended ? "text-mene-orange fill-current" : "text-zinc-400"
                            }`}
                          />
                        )}
                        <span>{item.is_recommended ? "Ya" : "Tidak"}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(item)}
                          className="p-2 rounded-lg bg-zinc-100 text-zinc-700 hover:text-mene-orange hover:bg-zinc-200 transition-colors border border-zinc-200"
                          title="Edit Menu"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget({ id: item.id, name: item.name })}
                          className="p-2 rounded-lg bg-zinc-100 text-zinc-500 hover:text-red-600 hover:bg-red-50 transition-colors border border-zinc-200"
                          title="Hapus Menu"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-14 text-zinc-500">
                    <Coffee className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                    <p className="font-semibold text-zinc-700">Belum Ada Menu di Database</p>
                    <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
                      Daftar menu masih kosong. Klik tombol &ldquo;Tambah Menu Baru&rdquo; di atas untuk mulai memasukkan menu.
                    </p>
                  </td>
                </tr>
              ) : (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-zinc-400">
                    Tidak ada menu yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add / Edit Menu */}
      {isModalOpen && editingItem && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-white border border-zinc-200 w-full max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
            <div className="p-4 sm:p-5 border-b border-zinc-200 flex items-center justify-between bg-zinc-50 shrink-0">
              <h3 className="font-bold text-zinc-900 text-sm sm:text-base font-display">
                {editingItem.id ? "Edit Menu" : "Tambah Menu Baru"}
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
                  Nama Menu *
                </label>
                <input
                  type="text"
                  required
                  value={editingItem.name || ""}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, name: e.target.value })
                  }
                  placeholder="Contoh: MENE UP LEVEL"
                  className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-700 font-semibold mb-1">
                    Kategori *
                  </label>
                  <div className="relative">
                    <select
                      value={editingItem.category_id || categories[0]?.id}
                      onChange={(e) =>
                        setEditingItem({ ...editingItem, category_id: e.target.value })
                      }
                      className="w-full appearance-none px-3.5 py-2 pr-9 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange font-medium cursor-pointer"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-700 font-semibold mb-1">
                    Harga Utama (Rp) *
                  </label>
                  <input
                    type="number"
                    required
                    value={editingItem.price || ""}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        price: Number(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
                  />
                </div>
              </div>

              {/* SECTION: Pilihan Suhu (Hot & Ice) */}
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-zinc-800 font-bold text-xs">
                    <Flame className="w-4 h-4 text-amber-500" />
                    <Snowflake className="w-4 h-4 text-sky-500" />
                    <span>Opsi Varian Suhu (Hot & Ice)</span>
                  </div>

                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!editingItem.has_temperature_options}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setEditingItem({
                          ...editingItem,
                          has_temperature_options: checked,
                          price_hot: checked ? (editingItem.price_hot ?? editingItem.price) : undefined,
                          price_ice: checked ? (editingItem.price_ice ?? editingItem.price) : undefined,
                        });
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-zinc-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-mene-orange"></div>
                    <span className="ml-2 text-xs font-semibold text-zinc-700">
                      {editingItem.has_temperature_options ? "Aktif" : "Nonaktif"}
                    </span>
                  </label>
                </div>

                {editingItem.has_temperature_options ? (
                  <div className="space-y-3 pt-2 border-t border-zinc-200/70">
                    <p className="text-[11px] text-zinc-500">
                      Atur harga khusus untuk varian Panas (Hot) dan Dingin (Ice).
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Hot Price */}
                      <div className="bg-white p-3 rounded-xl border border-amber-200 shadow-2xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                            <Flame className="w-3.5 h-3.5 text-amber-500" />
                            <span>Harga Hot (Panas)</span>
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingItem({
                                ...editingItem,
                                price_hot: editingItem.price,
                              })
                            }
                            className="text-[10px] text-amber-700 hover:underline cursor-pointer"
                          >
                            Set {formatRupiah(editingItem.price || 0)}
                          </button>
                        </div>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-zinc-400 font-medium">Rp</span>
                          <input
                            type="number"
                            value={editingItem.price_hot ?? ""}
                            onChange={(e) =>
                              setEditingItem({
                                ...editingItem,
                                price_hot: e.target.value === "" ? undefined : Number(e.target.value),
                              })
                            }
                            placeholder={String(editingItem.price || 20000)}
                            className="w-full pl-8 pr-3 py-1.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-amber-500"
                          />
                        </div>
                      </div>

                      {/* Ice Price */}
                      <div className="bg-white p-3 rounded-xl border border-sky-200 shadow-2xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-1.5 text-xs font-bold text-sky-900">
                            <Snowflake className="w-3.5 h-3.5 text-sky-500" />
                            <span>Harga Ice (Dingin)</span>
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setEditingItem({
                                ...editingItem,
                                price_ice: editingItem.price,
                              })
                            }
                            className="text-[10px] text-sky-700 hover:underline cursor-pointer"
                          >
                            Set {formatRupiah(editingItem.price || 0)}
                          </button>
                        </div>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-zinc-400 font-medium">Rp</span>
                          <input
                            type="number"
                            value={editingItem.price_ice ?? ""}
                            onChange={(e) =>
                              setEditingItem({
                                ...editingItem,
                                price_ice: e.target.value === "" ? undefined : Number(e.target.value),
                              })
                            }
                            placeholder={String(editingItem.price || 20000)}
                            className="w-full pl-8 pr-3 py-1.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-sky-500"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-zinc-400">
                    Aktifkan jika menu minuman ini dapat dipesan dalam versi Panas (Hot) atau Dingin (Ice).
                  </p>
                )}
              </div>

              <div>
                <label className="block text-zinc-700 font-semibold mb-1">
                  Deskripsi Menu
                </label>
                <textarea
                  rows={2}
                  value={editingItem.description || ""}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      description: e.target.value,
                    })
                  }
                  placeholder="Penjelasan bahan, rasa, dan keunikan menu..."
                  className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
                />
              </div>

              <ImageUpload
                label="Foto Menu"
                value={editingItem.image_url || ""}
                onChange={(url) =>
                  setEditingItem({ ...editingItem, image_url: url })
                }
                defaultImage={DEFAULT_MENU_IMAGE}
                folder="menu"
                aspectRatio="square"
                onNotify={(type, msg) => {
                  if (type === "success") toast.success(msg);
                  else if (type === "error") toast.error(msg);
                  else toast.info(msg);
                }}
              />

              {/* Status & Flagging Options */}
              <div className="space-y-2 pt-1">
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider">
                  Status & Label Menu
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {/* Stok Tersedia */}
                  <label
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                      editingItem.is_available !== false
                        ? "bg-emerald-50/70 border-emerald-300 ring-1 ring-emerald-300/50 shadow-2xs"
                        : "bg-zinc-50 border-zinc-200 hover:bg-zinc-100"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          editingItem.is_available !== false
                            ? "bg-emerald-600 text-white"
                            : "bg-zinc-200 text-zinc-500"
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="block text-xs font-bold text-zinc-900 leading-tight">
                          Stok Tersedia
                        </span>
                        <span className="block text-[11px] text-zinc-500 leading-tight mt-0.5">
                          Menu dapat dipesan pelanggan
                        </span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={editingItem.is_available !== false}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          is_available: e.target.checked,
                        })
                      }
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                    />
                  </label>

                  {/* Menu Baru */}
                  <label
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                      editingItem.is_new
                        ? "bg-emerald-50/70 border-emerald-300 ring-1 ring-emerald-300/50 shadow-2xs"
                        : "bg-zinc-50 border-zinc-200 hover:bg-zinc-100"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          editingItem.is_new
                            ? "bg-emerald-600 text-white"
                            : "bg-zinc-200 text-zinc-500"
                        }`}
                      >
                        <Zap className="w-4 h-4 fill-current" />
                      </div>
                      <div>
                        <span className="block text-xs font-bold text-zinc-900 leading-tight">
                          Menu Baru (NEW)
                        </span>
                        <span className="block text-[11px] text-zinc-500 leading-tight mt-0.5">
                          Tampilkan badge NEW hijau
                        </span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={!!editingItem.is_new}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          is_new: e.target.checked,
                        })
                      }
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                    />
                  </label>

                  {/* Best Seller */}
                  <label
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                      editingItem.is_bestseller
                        ? "bg-amber-50/70 border-amber-300 ring-1 ring-amber-300/50 shadow-2xs"
                        : "bg-zinc-50 border-zinc-200 hover:bg-zinc-100"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          editingItem.is_bestseller
                            ? "bg-amber-500 text-white"
                            : "bg-zinc-200 text-zinc-500"
                        }`}
                      >
                        <Star className="w-4 h-4 fill-current" />
                      </div>
                      <div>
                        <span className="block text-xs font-bold text-zinc-900 leading-tight">
                          Best Seller
                        </span>
                        <span className="block text-[11px] text-zinc-500 leading-tight mt-0.5">
                          Tampilkan label favorit
                        </span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={!!editingItem.is_bestseller}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          is_bestseller: e.target.checked,
                        })
                      }
                      className="rounded text-amber-500 focus:ring-amber-400 w-4 h-4 cursor-pointer"
                    />
                  </label>

                  {/* Rekomendasi */}
                  <label
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                      editingItem.is_recommended
                        ? "bg-orange-50/70 border-orange-300 ring-1 ring-orange-300/50 shadow-2xs"
                        : "bg-zinc-50 border-zinc-200 hover:bg-zinc-100"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          editingItem.is_recommended
                            ? "bg-mene-orange text-white"
                            : "bg-zinc-200 text-zinc-500"
                        }`}
                      >
                        <Sparkles className="w-4 h-4 fill-current" />
                      </div>
                      <div>
                        <span className="block text-xs font-bold text-zinc-900 leading-tight">
                          Menu Rekomendasi
                        </span>
                        <span className="block text-[11px] text-zinc-500 leading-tight mt-0.5">
                          Sorot sebagai pilihan barista
                        </span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={!!editingItem.is_recommended}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          is_recommended: e.target.checked,
                        })
                      }
                      className="rounded text-mene-orange focus:ring-mene-orange w-4 h-4 cursor-pointer"
                    />
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-zinc-600 hover:bg-zinc-100 font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white font-bold px-5 py-2.5 rounded-xl shadow active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{isSaving ? "Menyimpan..." : "Simpan Perubahan"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Hapus Menu Makanan / Minuman"
        message={`Apakah Anda yakin ingin menghapus menu "${deleteTarget?.name}"? Tindakan ini akan menghapusnya dari katalog menu dan tidak dapat dikembalikan.`}
        confirmLabel="Ya, Hapus Menu"
        cancelLabel="Batal"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
