"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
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
} from "lucide-react";
import {
  getMenuItems,
  getCategories,
  saveMenuItem,
  deleteMenuItem,
  toggleMenuItemAvailability,
} from "@/lib/data/store";
import { MenuItem, Category } from "@/lib/types";
import { formatRupiah } from "@/lib/utils";

export default function AdminMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "available" | "soldout">("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Partial<MenuItem> | null>(null);

  useEffect(() => {
    async function loadData() {
      const [mItems, mCats] = await Promise.all([getMenuItems(), getCategories()]);
      setItems(mItems);
      setCategories(mCats);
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
      return true;
    });
  }, [items, search, selectedCat, statusFilter]);

  const handleToggle = async (id: string, current: boolean) => {
    await toggleMenuItemAvailability(id, !current);
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, is_available: !current } : i))
    );
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Yakin ingin menghapus menu "${name}"?`)) {
      await deleteMenuItem(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    }
  };

  const handleOpenAdd = () => {
    setEditingItem({
      name: "",
      category_id: categories[0]?.id || "cat-sig",
      category_name: categories[0]?.name || "Signature",
      price: 20000,
      description: "",
      image_url: "https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=800&auto=format&fit=crop",
      is_available: true,
      is_bestseller: false,
      has_temperature_options: false,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: MenuItem) => {
    setEditingItem({ ...item });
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

    const saved = await saveMenuItem(itemToSave as any);

    if (editingItem.id) {
      setItems((prev) => prev.map((i) => (i.id === saved.id ? saved : i)));
    } else {
      setItems((prev) => [saved, ...prev]);
    }
    setIsModalOpen(false);
    setEditingItem(null);
  };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-white">
            Kelola Menu & Ketersediaan Stok
          </h1>
          <p className="text-xs text-zinc-400">
            Total {items.length} menu makanan, minuman, dan cemilan terdaftar.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="flex items-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow active:scale-95 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Menu Baru</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="relative w-full md:flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari menu berdasarkan nama..."
              className="w-full pl-10 pr-4 py-2 bg-zinc-900 border border-zinc-700/80 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-mene-orange"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            {/* Category Select */}
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="bg-zinc-900 border border-zinc-700/80 text-xs text-zinc-300 py-2 px-3 rounded-xl focus:outline-none focus:border-mene-orange"
            >
              <option value="all">Semua Kategori ({items.length})</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-zinc-900 border border-zinc-700/80 text-xs text-zinc-300 py-2 px-3 rounded-xl focus:outline-none focus:border-mene-orange"
            >
              <option value="all">Semua Status</option>
              <option value="available">Tersedia Saja</option>
              <option value="soldout">Habis Saja</option>
            </select>
          </div>
        </div>
      </div>

      {/* Menu Table */}
      <div className="bg-zinc-950 rounded-3xl border border-zinc-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-900 text-zinc-400 uppercase font-semibold">
              <tr>
                <th className="py-3.5 px-4">Foto</th>
                <th className="py-3.5 px-4">Nama Menu</th>
                <th className="py-3.5 px-4">Kategori</th>
                <th className="py-3.5 px-4">Harga</th>
                <th className="py-3.5 px-4">Status Stok</th>
                <th className="py-3.5 px-4 text-center">Best Seller</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-zinc-900/50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-zinc-800 border border-zinc-700 shrink-0">
                      <Image
                        src={item.image_url}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  </td>
                  <td className="py-3 px-4 font-bold text-white max-w-xs">
                    <div>{item.name}</div>
                    <p className="text-[11px] text-zinc-500 font-normal line-clamp-1 mt-0.5">
                      {item.description}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-zinc-400">{item.category_name}</td>
                  <td className="py-3 px-4 font-bold text-zinc-200 font-display">
                    {formatRupiah(item.price)}
                    {item.has_temperature_options && (
                      <span className="block text-[10px] text-zinc-500 font-normal">
                        Hot: {formatRupiah(item.price_hot || item.price)} / Ice:{" "}
                        {formatRupiah(item.price_ice || item.price)}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => handleToggle(item.id, item.is_available)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold transition-all ${
                        item.is_available
                          ? "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white"
                          : "bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white"
                      }`}
                    >
                      {item.is_available ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Tersedia</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>Habis</span>
                        </>
                      )}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-center">
                    {item.is_bestseller ? (
                      <span className="inline-flex items-center gap-1 bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-bold text-[10px]">
                        <Star className="w-3 h-3 fill-current" />
                        <span>Ya</span>
                      </span>
                    ) : (
                      <span className="text-zinc-600">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(item)}
                        className="p-2 rounded-lg bg-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-700 transition-colors"
                        title="Edit Menu"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id, item.name)}
                        className="p-2 rounded-lg bg-zinc-800 text-zinc-400 hover:text-red-400 hover:bg-zinc-700 transition-colors"
                        title="Hapus Menu"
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

      {/* Modal Add / Edit Menu */}
      {isModalOpen && editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-zinc-950 border border-zinc-800 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
              <h3 className="font-bold text-white text-base font-display">
                {editingItem.id ? "Edit Menu" : "Tambah Menu Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
              <div>
                <label className="block text-zinc-400 font-semibold mb-1">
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
                  className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 font-semibold mb-1">
                    Kategori *
                  </label>
                  <select
                    value={editingItem.category_id || categories[0]?.id}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, category_id: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-400 font-semibold mb-1">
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
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-400 font-semibold mb-1">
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
                  className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
                />
              </div>

              <div>
                <label className="block text-zinc-400 font-semibold mb-1">
                  URL Gambar (Foto Menu)
                </label>
                <input
                  type="url"
                  value={editingItem.image_url || ""}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, image_url: e.target.value })
                  }
                  placeholder="https://..."
                  className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
                />
              </div>

              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingItem.is_available !== false}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        is_available: e.target.checked,
                      })
                    }
                    className="rounded text-mene-orange focus:ring-mene-orange"
                  />
                  <span className="text-zinc-300 font-medium">Stok Tersedia</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!editingItem.is_bestseller}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        is_bestseller: e.target.checked,
                      })
                    }
                    className="rounded text-mene-orange focus:ring-mene-orange"
                  />
                  <span className="text-zinc-300 font-medium">Best Seller</span>
                </label>
              </div>

              <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-900"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white font-bold px-5 py-2.5 rounded-xl shadow"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

