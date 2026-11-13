"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  Search,
  QrCode,
  Flame,
  Snowflake,
  Star,
  Coffee,
  UtensilsCrossed,
  Filter,
  SlidersHorizontal,
  ChevronRight,
  Info,
} from "lucide-react";
import MenuCard from "@/components/MenuCard";
import MenuItemModal from "@/components/MenuItemModal";
import CartDrawer from "@/components/CartDrawer";
import { MenuItem, Category, OrderItem } from "@/lib/types";
import { getCategories, getMenuItems } from "@/lib/data/store";

function MenuContent() {
  const searchParams = useSearchParams();
  const tableParam = searchParams.get("table");

  const [tableNumber, setTableNumber] = useState<string | null>(tableParam);
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | "beverage" | "food" | "bestseller">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);
  const [cartItems, setCartItems] = useState<OrderItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Sync table from URL if changed
  useEffect(() => {
    if (tableParam) {
      setTableNumber(tableParam);
    }
  }, [tableParam]);

  // Load data
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [cats, items] = await Promise.all([getCategories(), getMenuItems()]);
        setCategories(cats);
        setMenuItems(items);
      } catch (err) {
        console.error("Error loading menu data:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  // Filtered menu items
  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      // Search query filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesDesc = item.description.toLowerCase().includes(query);
        const matchesCategory = item.category_name?.toLowerCase().includes(query);
        if (!matchesName && !matchesDesc && !matchesCategory) return false;
      }

      // Quick type filter
      if (typeFilter === "bestseller" && !item.is_bestseller) return false;
      if (typeFilter === "beverage") {
        const cat = categories.find((c) => c.id === item.category_id);
        if (cat && cat.type !== "beverage") return false;
      }
      if (typeFilter === "food") {
        const cat = categories.find((c) => c.id === item.category_id);
        if (cat && cat.type !== "food" && cat.type !== "dessert") return false;
      }

      // Category tab filter
      if (selectedCategory !== "all" && item.category_id !== selectedCategory) {
        return false;
      }

      return true;
    });
  }, [menuItems, categories, searchQuery, selectedCategory, typeFilter]);

  // Cart operations
  const handleAddToCart = (orderItem: OrderItem) => {
    setCartItems((prev) => {
      // Check if identical item (same id, temp, addons, notes) exists
      const existingIdx = prev.findIndex(
        (i) =>
          i.menuItem.id === orderItem.menuItem.id &&
          i.temperature === orderItem.temperature &&
          i.notes === orderItem.notes &&
          JSON.stringify(i.addons) === JSON.stringify(orderItem.addons)
      );

      if (existingIdx > -1) {
        const updated = [...prev];
        const existing = updated[existingIdx];
        const newQty = existing.quantity + orderItem.quantity;
        const unitPrice = existing.subtotal / existing.quantity;
        updated[existingIdx] = {
          ...existing,
          quantity: newQty,
          subtotal: unitPrice * newQty,
        };
        return updated;
      } else {
        return [...prev, orderItem];
      }
    });
  };

  const handleUpdateQuantity = (id: string, qty: number) => {
    if (qty <= 0) {
      setCartItems((prev) => prev.filter((i) => i.id !== id));
    } else {
      setCartItems((prev) =>
        prev.map((i) => {
          if (i.id === id) {
            const unitPrice = i.subtotal / i.quantity;
            return {
              ...i,
              quantity: qty,
              subtotal: unitPrice * qty,
            };
          }
          return i;
        })
      );
    }
  };

  const handleRemoveItem = (id: string) => {
    setCartItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  return (
    <div className="min-h-screen pb-32">
      {/* Top Banner with Table Identification */}
      <div className="bg-mene-dark text-white pt-8 pb-10 border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs uppercase font-extrabold tracking-wider text-mene-orange bg-mene-orange/10 px-3 py-1 rounded-full border border-mene-orange/30">
                  Digital Menu & Order Slip
                </span>
                {tableNumber && (
                  <span className="text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3 py-1 rounded-full flex items-center gap-1">
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Terhubung ke Meja #{tableNumber}</span>
                  </span>
                )}
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold font-display">
                Katalog Menu Mene Ngopi
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-xl">
                Pilih menu favorit Anda, sesuaikan varian temperatur & topping, lalu tunjukkan draft pesanan ke kasir.
              </p>
            </div>

            {/* Table Number Pill Selector */}
            <div className="bg-zinc-800/80 border border-zinc-700/80 rounded-2xl p-3 flex items-center gap-3">
              <QrCode className="w-5 h-5 text-mene-orange shrink-0" />
              <div>
                <span className="block text-[10px] text-zinc-400 uppercase font-semibold">
                  Nomor Meja Anda
                </span>
                <span className="text-sm font-bold text-white">
                  {tableNumber ? `Meja ${tableNumber}` : "Dine-in / Belum diatur"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const num = prompt("Masukkan nomor meja Anda (contoh: 07):", tableNumber || "");
                  if (num !== null) setTableNumber(num.trim() || null);
                }}
                className="text-xs bg-mene-orange hover:bg-mene-orange-dark text-white font-bold px-3 py-1.5 rounded-xl transition-colors"
              >
                {tableNumber ? "Ubah" : "Set Meja"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Search & Filter Bar */}
      <div className="sticky top-20 z-30 bg-mene-cream/95 backdrop-blur-md border-b border-zinc-200/80 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          {/* Search Input & Quick Filter Chips */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative w-full sm:flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kopi, steak, bakmie, dimsum, dessert..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-zinc-300/80 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-mene-orange/40 focus:border-mene-orange shadow-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400 hover:text-zinc-600"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Quick Segment Filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
              <button
                type="button"
                onClick={() => {
                  setTypeFilter("all");
                  setSelectedCategory("all");
                }}
                className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  typeFilter === "all" && selectedCategory === "all"
                    ? "bg-zinc-900 text-white"
                    : "bg-white text-zinc-700 hover:bg-zinc-100 border border-zinc-200"
                }`}
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => setTypeFilter("bestseller")}
                className={`flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  typeFilter === "bestseller"
                    ? "bg-amber-500 text-white"
                    : "bg-white text-zinc-700 hover:bg-zinc-100 border border-zinc-200"
                }`}
              >
                <Star className="w-3 h-3 fill-current" />
                <span>Best Seller</span>
              </button>
              <button
                type="button"
                onClick={() => setTypeFilter("beverage")}
                className={`flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  typeFilter === "beverage"
                    ? "bg-mene-orange text-white"
                    : "bg-white text-zinc-700 hover:bg-zinc-100 border border-zinc-200"
                }`}
              >
                <Coffee className="w-3 h-3" />
                <span>Minuman</span>
              </button>
              <button
                type="button"
                onClick={() => setTypeFilter("food")}
                className={`flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  typeFilter === "food"
                    ? "bg-mene-orange text-white"
                    : "bg-white text-zinc-700 hover:bg-zinc-100 border border-zinc-200"
                }`}
              >
                <UtensilsCrossed className="w-3 h-3" />
                <span>Makanan</span>
              </button>
            </div>
          </div>

          {/* Category Tabs Carousel */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setTypeFilter("all");
              }}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === "all"
                  ? "bg-mene-orange text-white shadow-sm"
                  : "bg-white/80 text-zinc-600 hover:bg-white border border-zinc-200/80"
              }`}
            >
              Semua Kategori ({menuItems.length})
            </button>
            {categories.map((cat) => {
              const count = menuItems.filter((i) => i.category_id === cat.id).length;
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setTypeFilter("all");
                  }}
                  className={`px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    isSelected
                      ? "bg-mene-orange text-white shadow-sm"
                      : "bg-white/80 text-zinc-600 hover:bg-white border border-zinc-200/80"
                  }`}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Menu Cards Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Results Info */}
        <div className="flex items-center justify-between text-xs text-zinc-500 mb-6">
          <span>Menampilkan {filteredItems.length} menu</span>
          <span className="flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Ketersediaan Menu Real-Time</span>
          </span>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-4 border border-zinc-200/60 animate-pulse space-y-3"
              >
                <div className="aspect-[4/3] bg-zinc-200 rounded-xl" />
                <div className="h-4 bg-zinc-200 rounded w-3/4" />
                <div className="h-3 bg-zinc-200 rounded w-1/2" />
                <div className="h-4 bg-zinc-200 rounded w-1/3 pt-2" />
              </div>
            ))}
          </div>
        ) : filteredItems.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredItems.map((item) => (
              <MenuCard key={item.id} item={item} onSelect={(i) => setActiveItem(i)} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-zinc-200/80 p-8 space-y-3">
            <Coffee className="w-12 h-12 text-zinc-300 mx-auto" />
            <h3 className="text-lg font-bold text-zinc-800">Menu tidak ditemukan</h3>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto">
              Coba kata kunci lain atau pilih kategori &ldquo;Semua Kategori&rdquo; untuk melihat menu lengkap.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
                setTypeFilter("all");
              }}
              className="mt-2 text-xs font-bold text-mene-orange hover:underline"
            >
              Reset Filter Pencarian
            </button>
          </div>
        )}
      </div>

      {/* Item Customizer Modal */}
      <MenuItemModal
        item={activeItem}
        onClose={() => setActiveItem(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Floating Order Tray / Cart Slip */}
      <CartDrawer
        items={cartItems}
        tableNumber={tableNumber}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onChangeTable={(tbl) => setTableNumber(tbl)}
      />
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-mene-cream text-zinc-500">
          <div className="text-center space-y-2">
            <div className="w-10 h-10 border-4 border-mene-orange border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-semibold">Memuat Menu Digital Mene...</p>
          </div>
        </div>
      }
    >
      <MenuContent />
    </Suspense>
  );
}

