"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import Image from "next/image";
import BlurImage from "@/components/BlurImage";
import { useSearchParams } from "next/navigation";
import {
  Search,
  QrCode,
  Flame,
  Snowflake,
  Star,
  Coffee,
  UtensilsCrossed,
  Utensils,
  Info,
  Sparkles,
  Zap,
} from "lucide-react";
import MenuCard from "@/components/MenuCard";
import MenuItemModal from "@/components/MenuItemModal";
import { MenuItem, Category, CafeSettings } from "@/lib/types";
import { getCategories, getMenuItems, getCafeSettings } from "@/lib/data/store";

function MenuContent() {
  const searchParams = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [settings, setSettings] = useState<CafeSettings | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | "beverage" | "food" | "pastry" | "bestseller" | "recommended" | "new">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      const el = document.getElementById("kategori-section");
      if (el) {
        // Offset 80px agar tepat berada di bawah sticky navbar
        const navbarHeight = 80;
        const elementPosition = el.getBoundingClientRect().top + window.scrollY;
        const offsetPosition = Math.max(0, elementPosition - navbarHeight);
        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });
      } else {
        window.scrollTo({
          top: 360,
          behavior: "smooth",
        });
      }
    }
  };

  // Sync initial filter from URL params (e.g. ?type=pastry or ?category=cat-bakehouse)
  useEffect(() => {
    const typeParam = searchParams.get("type");
    const catParam = searchParams.get("category");
    if (typeParam === "pastry" || catParam === "bakehouse" || catParam === "cat-bakehouse") {
      setTypeFilter("pastry");
    } else if (typeParam === "beverage") {
      setTypeFilter("beverage");
    } else if (typeParam === "food") {
      setTypeFilter("food");
    } else if (typeParam === "bestseller") {
      setTypeFilter("bestseller");
    } else if (typeParam === "recommended") {
      setTypeFilter("recommended");
    } else if (typeParam === "new") {
      setTypeFilter("new");
    } else if (catParam) {
      setSelectedCategory(catParam);
    }
  }, [searchParams]);

  // Load menu & category data
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [cats, items, cafeData] = await Promise.all([
          getCategories(),
          getMenuItems(),
          getCafeSettings(),
        ]);
        setCategories(cats);
        setMenuItems(items);
        setSettings(cafeData);
      } catch (err) {
        console.error("Error loading menu data:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();

    const handleUpdate = (e?: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent?.detail) {
        setSettings(customEvent.detail);
      } else {
        getCafeSettings().then(setSettings);
      }
    };
    window.addEventListener("mene_settings_updated", handleUpdate);
    return () => window.removeEventListener("mene_settings_updated", handleUpdate);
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
      if (typeFilter === "recommended" && !item.is_recommended) return false;
      if (typeFilter === "new" && !item.is_new) return false;
      if (typeFilter === "beverage") {
        const cat = categories.find((c) => c.id === item.category_id);
        if (cat && cat.type !== "beverage") return false;
      }
      if (typeFilter === "food") {
        const cat = categories.find((c) => c.id === item.category_id);
        if (cat && cat.type !== "food" && cat.type !== "dessert") return false;
      }
      if (typeFilter === "pastry") {
        const cat = categories.find((c) => c.id === item.category_id);
        const isPastry =
          item.category_id === "cat-bakehouse" ||
          cat?.type === "pastry" ||
          item.category_name?.toLowerCase().includes("bakehouse") ||
          item.category_name?.toLowerCase().includes("pastry");
        if (!isPastry) return false;
      }

      // Category tab filter
      if (selectedCategory !== "all" && item.category_id !== selectedCategory) {
        return false;
      }

      return true;
    });
  }, [menuItems, categories, searchQuery, selectedCategory, typeFilter]);

  return (
    <div className="min-h-screen pb-24">
      {/* Top Banner with Cashier Notice */}
      <div className="bg-mene-dark text-white pt-8 pb-10 border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mene-orange/10 border border-mene-orange/30 text-mene-orange text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Buku Menu Digital Meja</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold font-display">
                Katalog Menu {settings?.name || "Mene Ngopi"}
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 max-w-xl">
                {settings?.description ||
                  "Jelajahi racikan kopi spesial, aneka hidangan steak lezat, bakmie kenyal, dan cemilan asik langsung dari layar smartphone Anda."}
              </p>
            </div>

            {/* Cashier Notice Box */}
            <div className="bg-zinc-800/90 border border-amber-500/30 rounded-2xl p-4 flex items-center gap-3.5 max-w-md shadow-lg">
              <div className="p-2.5 rounded-xl bg-mene-orange/20 text-mene-orange shrink-0">
                <Utensils className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-amber-300 block uppercase tracking-wide">
                  Pemesanan di Kasir
                </span>
                <p className="text-[11px] text-zinc-300 leading-relaxed mt-0.5">
                  Silakan tentukan menu pilihan Anda di sini, lalu lakukan pemesanan dan pembayaran langsung ke kasir kami.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Anchor for Category Section scroll target */}
      <div id="kategori-section" />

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
                placeholder="Cari menu kopi, steak, bakmie, dimsum, dessert..."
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
            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none no-scrollbar">
              <button
                type="button"
                onClick={() => {
                  setTypeFilter("all");
                  setSelectedCategory("all");
                  scrollToTop();
                }}
                className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${typeFilter === "all" && selectedCategory === "all"
                  ? "bg-zinc-900 text-white"
                  : "bg-white text-zinc-700 hover:bg-zinc-100 border border-zinc-200"
                  }`}
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter("new");
                  scrollToTop();
                }}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${typeFilter === "new"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "bg-white text-zinc-700 hover:bg-zinc-100 border border-zinc-200"
                  }`}
              >
                <Zap className="w-3 h-3 fill-current" />
                <span>Menu Baru</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter("bestseller");
                  scrollToTop();
                }}
                className={`flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${typeFilter === "bestseller"
                  ? "bg-amber-500 text-white"
                  : "bg-white text-zinc-700 hover:bg-zinc-100 border border-zinc-200"
                  }`}
              >
                <Star className="w-3 h-3 fill-current" />
                <span>Best Seller</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter("recommended");
                  scrollToTop();
                }}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${typeFilter === "recommended"
                  ? "bg-mene-orange text-white"
                  : "bg-white text-zinc-700 hover:bg-zinc-100 border border-zinc-200"
                  }`}
              >
                <Sparkles className="w-3 h-3 fill-current" />
                <span>Rekomendasi</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter("beverage");
                  scrollToTop();
                }}
                className={`flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${typeFilter === "beverage"
                  ? "bg-mene-orange text-white"
                  : "bg-white text-zinc-700 hover:bg-zinc-100 border border-zinc-200"
                  }`}
              >
                <Coffee className="w-3 h-3" />
                <span>Minuman</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter("food");
                  scrollToTop();
                }}
                className={`flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${typeFilter === "food"
                  ? "bg-mene-orange text-white"
                  : "bg-white text-zinc-700 hover:bg-zinc-100 border border-zinc-200"
                  }`}
              >
                <UtensilsCrossed className="w-3 h-3" />
                <span>Makanan</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter("pastry");
                  setSelectedCategory("all");
                  scrollToTop();
                }}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${typeFilter === "pastry"
                  ? "bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-sm"
                  : "bg-white text-zinc-700 hover:bg-zinc-100 border border-zinc-200"
                  }`}
              >
                <span>🥐</span>
                <span>Mene Bakehouse</span>
              </button>
            </div>
          </div>

          {/* Category Tabs Carousel */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none no-scrollbar">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setTypeFilter("all");
                scrollToTop();
              }}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${selectedCategory === "all"
                ? "bg-mene-orange text-white shadow-sm"
                : "bg-white/80 text-zinc-600 hover:bg-white border border-zinc-200/80"
                }`}
            >
              Semua Kategori ({menuItems.length})
            </button>
            {categories.map((cat) => {
              const count = menuItems.filter((i) => i.category_id === cat.id).length;
              const isSelected = selectedCategory === cat.id;
              const isPastryCat =
                cat.id === "cat-bakehouse" ||
                cat.slug === "bakehouse" ||
                cat.name.toLowerCase().includes("bakehouse") ||
                cat.type === "pastry";

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setTypeFilter("all");
                    scrollToTop();
                  }}
                  className={`px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${isSelected
                    ? isPastryCat
                      ? "bg-amber-600 text-white shadow-sm"
                      : "bg-mene-orange text-white shadow-sm"
                    : isPastryCat
                      ? "bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100"
                      : "bg-white/80 text-zinc-600 hover:bg-white border border-zinc-200/80"
                    }`}
                >
                  {isPastryCat && <span>🥐</span>}
                  <span>{cat.name}</span>
                  <span className="opacity-80">({count})</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Menu Cards Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Mene Bakehouse Spotlight Banner when pastry filter is active */}
        {(typeFilter === "pastry" ||
          selectedCategory === "cat-bakehouse" ||
          selectedCategory.toLowerCase().includes("bakehouse")) && (
            <div className="mb-6 p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-amber-50 via-orange-50/50 to-stone-50 border border-amber-200/80 shadow-sm flex flex-col sm:flex-row items-center gap-4">
              <div className="relative w-36 h-14 bg-white rounded-xl border border-amber-200/60 p-2 shrink-0 flex items-center justify-center shadow-xs">
                <BlurImage
                  src="/images/mene-bakehouse.png"
                  alt="Mene Bakehouse"
                  fill
                  className="object-contain p-1.5"
                />
              </div>
              <div className="text-center sm:text-left flex-1">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-amber-900 bg-amber-200/60 px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-1">
                  <span>🥐 Stand Pastry Khusus</span>
                  <span>•</span>
                  <span>Freshly Baked Everyday</span>
                </div>
                <h3 className="font-bold text-sm sm:text-base text-zinc-900">
                  Mene Bakehouse — Artisan Pastry & Bakery
                </h3>
                <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">
                  Aneka croissant buttery, cromboloni renyah, dan pastry artisanal yang dipanggang hangat setiap hari. Nikmati dan pesan langsung di stand khusus Mene Bakehouse di dalam gerai Mene.
                </p>
              </div>
            </div>
          )}

        {/* Results Info & Legend */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-zinc-500 mb-5 sm:mb-6">
          <div className="flex items-center gap-2">
            <span className="font-medium text-zinc-700">Menampilkan {filteredItems.length} menu</span>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap text-[11px] text-zinc-600 bg-white/80 sm:bg-transparent px-2.5 py-1.5 sm:p-0 rounded-xl border border-zinc-200/70 sm:border-0 w-fit shadow-2xs sm:shadow-none">
            {/* <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Keterangan:</span> */}
            <span className="inline-flex items-center gap-1">
              <span className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Zap className="w-2.5 h-2.5 fill-current" />
              </span>
              <span className="font-medium text-zinc-700">Baru</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-4 h-4 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Star className="w-2.5 h-2.5 fill-current" />
              </span>
              <span className="font-medium text-zinc-700">Best Seller</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-4 h-4 rounded-full bg-mene-orange text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Sparkles className="w-2.5 h-2.5 fill-current" />
              </span>
              <span className="font-medium text-zinc-700">Rekomendasi</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-4 h-4 rounded-full bg-zinc-900 text-amber-300 border border-amber-500/40 flex items-center justify-center shrink-0 shadow-2xs text-[9px]">
                🥐
              </span>
              <span className="font-medium text-zinc-700">Bakehouse</span>
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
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
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {filteredItems.map((item, index) => (
              <MenuCard
                key={item.id}
                item={item}
                onSelect={(i) => setActiveItem(i)}
                priority={index < 4}
              />
            ))}
          </div>
        ) : menuItems.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-zinc-200/80 p-8 space-y-3">
            <Coffee className="w-12 h-12 text-zinc-300 mx-auto" />
            <h3 className="text-lg font-bold text-zinc-800">Belum Ada Menu yang Tersedia</h3>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto leading-relaxed">
              Daftar menu digital sedang disiapkan oleh admin. Silakan tanyakan langsung kepada barista atau staf kami di outlet Mene Ngopi.
            </p>
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-zinc-200/80 p-8 space-y-3">
            <Coffee className="w-12 h-12 text-zinc-300 mx-auto" />
            <h3 className="text-lg font-bold text-zinc-800">Menu tidak ditemukan</h3>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto">
              Coba kata kunci lain atau pilih &ldquo;Semua Kategori&rdquo; untuk melihat menu lengkap.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
                setTypeFilter("all");
                scrollToTop();
              }}
              className="mt-2 text-xs font-bold text-mene-orange hover:underline cursor-pointer"
            >
              Reset Filter Pencarian
            </button>
          </div>
        )}
      </div>

      {/* Item Detail Modal */}
      <MenuItemModal
        item={activeItem}
        onClose={() => setActiveItem(null)}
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
