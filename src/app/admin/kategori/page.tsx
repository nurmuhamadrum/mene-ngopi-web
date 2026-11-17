"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  FolderTree,
  Plus,
  Search,
  Edit2,
  Trash2,
  RefreshCw,
  Loader2,
  ChevronDown,
  Layers,
  UtensilsCrossed,
  Coffee,
  Sparkles,
  ArrowRight,
  Save,
  X,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import ConfirmModal from "@/components/ConfirmModal";
import { toast } from "@/components/Toast";
import {
  getCategories,
  getMenuItems,
  saveCategory,
  deleteCategory,
  syncCategoriesToSupabase,
} from "@/lib/data/store";
import { Category, CategoryType, MenuItem } from "@/lib/types";

export default function AdminKategoriPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | CategoryType>("all");
  const [loading, setLoading] = useState(true);

  // Modal form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Delete modal states
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load data
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [cats, items] = await Promise.all([getCategories(), getMenuItems()]);
        setCategories(cats);
        setMenuItems(items);
      } catch (err) {
        console.error("Gagal memuat data kategori:", err);
        toast.error("Gagal memuat data kategori.", "Error");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Filtered categories
  const filteredCategories = useMemo(() => {
    return categories.filter((cat) => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesName = cat.name.toLowerCase().includes(q);
        const matchesSlug = cat.slug.toLowerCase().includes(q);
        if (!matchesName && !matchesSlug) return false;
      }
      if (typeFilter !== "all" && cat.type !== typeFilter) return false;
      return true;
    });
  }, [categories, search, typeFilter]);

  // Count items per category
  const getItemCount = (catId: string) => {
    return menuItems.filter((i) => i.category_id === catId).length;
  };

  // Sync to Supabase
  const handleSyncToSupabase = async () => {
    setIsSyncing(true);
    try {
      const res = await syncCategoriesToSupabase();
      if (res.success) {
        toast.success(
          `Berhasil menyinkronkan ${res.count} kategori ke database Supabase!`,
          "Sinkronisasi Berhasil"
        );
        const refreshed = await getCategories();
        setCategories(refreshed);
      } else {
        toast.error(res.error || "Gagal menyinkronkan kategori.", "Gagal Sinkron");
      }
    } catch (err: any) {
      toast.error(err?.message || "Terjadi kesalahan koneksi.", "Gagal");
    } finally {
      setIsSyncing(false);
    }
  };

  // Open modal create
  const handleOpenAdd = () => {
    const nextOrder =
      categories.length > 0
        ? Math.max(...categories.map((c) => c.sort_order || 0)) + 1
        : 1;

    setEditingCategory({
      name: "",
      slug: "",
      type: "beverage",
      sort_order: nextOrder,
    });
    setIsModalOpen(true);
  };

  // Open modal edit
  const handleOpenEdit = (category: Category) => {
    setEditingCategory({ ...category });
    setIsModalOpen(true);
  };

  // Save category (create or update)
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || !editingCategory.name?.trim()) {
      toast.error("Nama kategori wajib diisi.", "Validasi");
      return;
    }

    setIsSaving(true);
    try {
      const saved = await saveCategory(editingCategory as any);
      if (editingCategory.id) {
        setCategories((prev) =>
          prev.map((c) => (c.id === saved.id ? saved : c)).sort((a, b) => a.sort_order - b.sort_order)
        );
        toast.success(`Kategori "${saved.name}" berhasil diperbarui.`, "Kategori Disimpan");
      } else {
        setCategories((prev) =>
          [...prev, saved].sort((a, b) => a.sort_order - b.sort_order)
        );
        toast.success(`Kategori "${saved.name}" berhasil ditambahkan.`, "Kategori Baru");
      }
      setIsModalOpen(false);
      setEditingCategory(null);
    } catch (err: any) {
      console.error("Gagal menyimpan kategori:", err);
      toast.error(err?.message || "Gagal menyimpan kategori. Silakan coba lagi.", "Gagal");
    } finally {
      setIsSaving(false);
    }
  };

  // Delete category
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteCategory(deleteTarget.id);
      setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      toast.success(`Kategori "${deleteTarget.name}" berhasil dihapus.`, "Kategori Dihapus");
      setDeleteTarget(null);
    } catch (err: any) {
      console.error("Gagal menghapus kategori:", err);
      toast.error(err?.message || "Gagal menghapus kategori. Silakan coba lagi.", "Gagal");
    } finally {
      setIsDeleting(false);
    }
  };

  // Type label helper
  const getTypeBadge = (type: CategoryType) => {
    switch (type) {
      case "beverage":
        return {
          label: "Minuman (Beverage)",
          icon: Coffee,
          color: "bg-sky-50 text-sky-700 border-sky-200",
        };
      case "food":
        return {
          label: "Makanan (Food)",
          icon: UtensilsCrossed,
          color: "bg-orange-50 text-orange-700 border-orange-200",
        };
      case "pastry":
        return {
          label: "Pastry / Bakery",
          icon: Sparkles,
          color: "bg-amber-50 text-amber-800 border-amber-200",
        };
      case "dessert":
        return {
          label: "Dessert",
          icon: Sparkles,
          color: "bg-pink-50 text-pink-700 border-pink-200",
        };
      case "additional":
        return {
          label: "Additional / Topping",
          icon: Layers,
          color: "bg-zinc-100 text-zinc-700 border-zinc-200",
        };
      default:
        return {
          label: type,
          icon: FolderTree,
          color: "bg-zinc-100 text-zinc-700 border-zinc-200",
        };
    }
  };

  const beverageCount = categories.filter((c) => c.type === "beverage").length;
  const foodCount = categories.filter((c) => c.type === "food" || c.type === "pastry" || c.type === "dessert").length;

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold font-display text-zinc-900">
              Kelola Kategori Menu
            </h1>
            <span className="bg-mene-orange/10 text-mene-orange border border-mene-orange/20 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full">
              {categories.length} Kategori
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Atur kelompok kategori makanan, minuman, pastry, dan urutan posisinya di katalog menu pelanggan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <Link
            href="/admin/menu"
            className="flex items-center justify-center gap-1.5 bg-white hover:bg-zinc-50 text-zinc-700 px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-zinc-200 shadow-2xs transition-all"
          >
            <span>Katalog Menu</span>
            <ArrowRight className="w-3.5 h-3.5 text-zinc-400" />
          </Link>

          <button
            type="button"
            disabled={isSyncing}
            onClick={handleSyncToSupabase}
            className="flex items-center justify-center gap-2 bg-zinc-100 hover:bg-orange-50 hover:text-mene-orange text-zinc-700 px-4 py-2.5 rounded-xl text-xs font-semibold border border-zinc-200 transition-all cursor-pointer disabled:opacity-50"
            title="Upload atau sinkronkan kategori ke database Supabase"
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
            <span>Tambah Kategori Baru</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-zinc-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider block">
              Total Kategori
            </span>
            <span className="text-2xl font-black text-zinc-900 font-display mt-0.5 block">
              {categories.length}
            </span>
            <span className="text-[10px] text-zinc-400">Terdaftar di sistem</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-orange-50 text-mene-orange flex items-center justify-center">
            <FolderTree className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-zinc-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider block">
              Minuman (Beverage)
            </span>
            <span className="text-2xl font-black text-sky-600 font-display mt-0.5 block">
              {beverageCount}
            </span>
            <span className="text-[10px] text-zinc-400">Coffee, Non-Coffee, dsb.</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-500 flex items-center justify-center">
            <Coffee className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-zinc-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider block">
              Makanan & Pastry
            </span>
            <span className="text-2xl font-black text-amber-600 font-display mt-0.5 block">
              {foodCount}
            </span>
            <span className="text-[10px] text-zinc-400">Steak, Bakmie, Bakehouse, dsb.</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-zinc-200/80 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="relative w-full md:flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kategori berdasarkan nama atau slug..."
              className="w-full pl-10 pr-4 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-mene-orange"
            />
          </div>

          <div className="w-full md:w-auto relative">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="w-full md:w-auto appearance-none bg-zinc-50 border border-zinc-300 text-xs text-zinc-800 py-2 pl-3.5 pr-8 rounded-xl focus:outline-none focus:border-mene-orange font-medium cursor-pointer"
            >
              <option value="all">Semua Tipe Kategori ({categories.length})</option>
              <option value="beverage">Minuman (Beverage)</option>
              <option value="food">Makanan (Food)</option>
              <option value="pastry">Pastry / Bakehouse</option>
              <option value="dessert">Dessert</option>
              <option value="additional">Additional / Topping</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Categories Table */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-zinc-200/80 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[640px]">
            <thead className="bg-zinc-50 text-zinc-600 uppercase font-bold border-b border-zinc-200">
              <tr>
                <th className="py-3.5 px-4 w-16 text-center">Urutan</th>
                <th className="py-3.5 px-4">Nama Kategori</th>
                <th className="py-3.5 px-4">Slug URL</th>
                <th className="py-3.5 px-4">Tipe Menu</th>
                <th className="py-3.5 px-4 text-center">Jumlah Menu</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-zinc-400">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-mene-orange" />
                    <span className="text-xs">Memuat data kategori...</span>
                  </td>
                </tr>
              ) : filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-zinc-500">
                    <FolderTree className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                    <span className="font-semibold block">Tidak ada kategori yang sesuai</span>
                    <span className="text-[11px] text-zinc-400">
                      Coba ubah kata kunci pencarian atau tambah kategori baru.
                    </span>
                  </td>
                </tr>
              ) : (
                filteredCategories.map((cat) => {
                  const badge = getTypeBadge(cat.type);
                  const Icon = badge.icon;
                  const count = getItemCount(cat.id);

                  return (
                    <tr key={cat.id} className="hover:bg-zinc-50/80 transition-colors">
                      <td className="py-3.5 px-4 text-center font-bold text-zinc-500 font-display">
                        <span className="inline-block w-7 h-7 rounded-lg bg-zinc-100 leading-7 text-xs font-bold text-zinc-700">
                          {cat.sort_order ?? "-"}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-zinc-900 text-xs sm:text-sm">
                            {cat.name}
                          </span>
                          {cat.id === "cat-bakehouse" && (
                            <span className="text-[10px] bg-amber-100 text-amber-900 border border-amber-300/80 font-bold px-1.5 py-0.2 rounded">
                              🥐 Sub-Brand
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-zinc-400 font-mono">ID: {cat.id}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        <code className="text-[11px] bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded font-mono">
                          {cat.slug}
                        </code>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${badge.color}`}
                        >
                          <Icon className="w-3 h-3" />
                          <span>{badge.label}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <Link
                          href={`/admin/menu`}
                          className="inline-flex items-center gap-1 font-bold text-xs bg-zinc-100 hover:bg-orange-50 hover:text-mene-orange text-zinc-700 px-2.5 py-1 rounded-lg transition-colors"
                          title="Lihat menu dalam kategori ini"
                        >
                          <span>{count} menu</span>
                        </Link>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(cat)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
                            title="Edit Kategori"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(cat)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                            title="Hapus Kategori"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Category Modal */}
      {isModalOpen && editingCategory && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-zinc-100 animate-scale-up">
            <div className="p-5 border-b border-zinc-200 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-zinc-900 font-display">
                  {editingCategory.id ? "Edit Kategori Menu" : "Tambah Kategori Baru"}
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Isi data kategori untuk mengelompokkan menu pada katalog online.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-400 hover:text-zinc-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-zinc-700 font-semibold mb-1">
                  Nama Kategori *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Misal: Coffee, Artisan Steak, Mene Bakehouse..."
                  value={editingCategory.name || ""}
                  onChange={(e) => {
                    const newName = e.target.value;
                    const autoSlug = newName
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/^-|-$/g, "");
                    setEditingCategory({
                      ...editingCategory,
                      name: newName,
                      slug: editingCategory.id ? editingCategory.slug : autoSlug,
                    });
                  }}
                  className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange font-medium"
                />
              </div>

              <div>
                <label className="block text-zinc-700 font-semibold mb-1">
                  Slug URL (Identifier Unik) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="misal: coffee, steak, bakehouse"
                  value={editingCategory.slug || ""}
                  onChange={(e) =>
                    setEditingCategory({
                      ...editingCategory,
                      slug: e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9-]+/g, "-"),
                    })
                  }
                  className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange font-mono text-[11px]"
                />
                <span className="text-[10px] text-zinc-400 mt-1 block">
                  Digunakan untuk URL filter (contoh: <code>/menu?category=...</code>). Hanya huruf kecil, angka, dan tanda hubung (-).
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-700 font-semibold mb-1">
                    Tipe Kategori *
                  </label>
                  <div className="relative">
                    <select
                      value={editingCategory.type || "beverage"}
                      onChange={(e) =>
                        setEditingCategory({
                          ...editingCategory,
                          type: e.target.value as CategoryType,
                        })
                      }
                      className="w-full appearance-none px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange cursor-pointer"
                    >
                      <option value="beverage">Minuman (Beverage)</option>
                      <option value="food">Makanan (Food)</option>
                      <option value="pastry">Pastry / Bakehouse</option>
                      <option value="dessert">Dessert</option>
                      <option value="additional">Additional / Topping</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-700 font-semibold mb-1">
                    Urutan Tampilan
                  </label>
                  <input
                    type="number"
                    value={editingCategory.sort_order ?? 1}
                    onChange={(e) =>
                      setEditingCategory({
                        ...editingCategory,
                        sort_order: Number(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
                  />
                  <span className="text-[10px] text-zinc-400 mt-1 block">
                    Semakin kecil angka, semakin awal muncul di tab menu.
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-zinc-600 hover:bg-zinc-100 font-medium cursor-pointer"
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
                  <span>{isSaving ? "Menyimpan..." : "Simpan Kategori"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Hapus Kategori Menu"
        message={
          deleteTarget
            ? `Apakah Anda yakin ingin menghapus kategori "${deleteTarget.name}"? ${
                getItemCount(deleteTarget.id) > 0
                  ? `Perhatian: Ada ${getItemCount(
                      deleteTarget.id
                    )} menu yang terdaftar di kategori ini. Menu tersebut akan tetap ada namun kategori terkait akan dikosongkan.`
                  : "Kategori ini tidak memiliki menu terkait dan aman untuk dihapus."
              }`
            : ""
        }
        confirmLabel="Ya, Hapus Kategori"
        cancelLabel="Batal"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
