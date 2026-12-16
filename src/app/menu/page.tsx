"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import BlurImage from "@/components/BlurImage";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Star,
  Coffee,
  UtensilsCrossed,
  Utensils,
  Sparkles,
  Zap,
  Croissant,
  X,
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
  const [typeFilter, setTypeFilter] = useState<
    "all" | "beverage" | "food" | "pastry" | "bestseller" | "recommended" | "new"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      const el = document.getElementById("kategori-section");
      if (el) {
        const navbarHeight = 64;
        const elementPosition = el.getBoundingClientRect().top + window.scrollY;
        const offsetPosition = Math.max(0, elementPosition - navbarHeight);
        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });
      } else {
        window.scrollTo({
          top: 260,
          behavior: "smooth",
        });
      }
    }
  };

  useEffect(() => {
    const qParam = searchParams.get("q");
    const typeParam = searchParams.get("type");
    const catParam = searchParams.get("category");

    if (qParam !== null) {
      setSearchQuery(qParam);
    }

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

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesDesc = item.description.toLowerCase().includes(query);
        const matchesCategory = item.category_name?.toLowerCase().includes(query);
        if (!matchesName && !matchesDesc && !matchesCategory) return false;
      }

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

      if (selectedCategory !== "all" && item.category_id !== selectedCategory) {
        return false;
      }

      return true;
    });
  }, [menuItems, categories, searchQuery, selectedCategory, typeFilter]);

  const showBakehouseSpotlight =
    typeFilter === "pastry" ||
    selectedCategory === "cat-bakehouse" ||
    selectedCategory.toLowerCase().includes("bakehouse");

  const chipClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 h-8 px-3 rounded-full font-ui text-xs font-medium whitespace-nowrap border transition-colors ${
      active
        ? "bg-primary text-on-primary border-primary"
        : "bg-surface text-ink-muted border-hairline hover:text-ink hover:border-input-border"
    }`;

  return (
    <div className="min-h-screen bg-canvas pb-24">
      {/* Top Header — v0 Flat Canvas with Hairline */}
      <div className="border-b border-hairline pt-10 pb-8 sm:pt-12 sm:pb-10">
        <div className="max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-xl">
              <span className="v0-badge">Buku Menu Digital</span>
              <h1 className="text-3xl sm:text-[42px] font-semibold text-ink tracking-[-0.04em] leading-tight">
                Katalog Menu {settings?.name || "Mene Ngopi"}
              </h1>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                {settings?.description ||
                  "Jelajahi racikan kopi spesial, aneka hidangan steak, bakmie, dan pastry panggang hangat langsung dari layar Anda."}
              </p>
            </div>

            {/* Cashier Notice Panel */}
            <div className="bg-surface border border-hairline rounded-lg p-4 flex items-start gap-3 max-w-md">
              <div className="w-8 h-8 rounded-md bg-canvas border border-hairline text-ink flex items-center justify-center shrink-0">
                <Utensils className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-semibold text-ink block">
                  Pemesanan di Kasir
                </span>
                <p className="text-xs text-ink-muted leading-relaxed mt-0.5">
                  Pilih menu di sini, lalu tunjukkan daftar pesanan kepada kasir kami untuk pemesanan dan pembayaran.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="kategori-section" />

      {/* Sticky Search & Filter Bar */}
      <div className="sticky top-16 z-30 bg-canvas/95 backdrop-blur-sm border-b border-hairline py-3.5">
        <div className="max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8 space-y-2.5">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative w-full sm:flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kopi, steak, bakmie, dimsum, atau pastry..."
                className="w-full h-10 pl-10 pr-9 rounded-lg border border-input-border bg-surface text-sm text-ink placeholder:text-ink-muted/65 focus:outline-none focus:border-primary"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Hapus pencarian"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-sm text-ink-muted hover:text-ink hover:bg-surface-muted flex items-center justify-center"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Quick Segment Filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-0.5 sm:pb-0 scrollbar-none no-scrollbar">
              <button
                type="button"
                onClick={() => {
                  setTypeFilter("all");
                  setSelectedCategory("all");
                  scrollToTop();
                }}
                className={chipClass(typeFilter === "all" && selectedCategory === "all")}
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter("new");
                  scrollToTop();
                }}
                className={chipClass(typeFilter === "new")}
              >
                <Zap className="w-3 h-3" />
                <span>Menu Baru</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter("bestseller");
                  scrollToTop();
                }}
                className={chipClass(typeFilter === "bestseller")}
              >
                <Star className="w-3 h-3" />
                <span>Best Seller</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter("recommended");
                  scrollToTop();
                }}
                className={chipClass(typeFilter === "recommended")}
              >
                <Sparkles className="w-3 h-3" />
                <span>Rekomendasi</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTypeFilter("beverage");
                  scrollToTop();
                }}
                className={chipClass(typeFilter === "beverage")}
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
                className={chipClass(typeFilter === "food")}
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
                className={chipClass(typeFilter === "pastry")}
              >
                <Croissant className="w-3 h-3" />
                <span>Mene Bakehouse</span>
              </button>
            </div>
          </div>

          {/* Category Tabs Carousel */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none no-scrollbar">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setTypeFilter("all");
                scrollToTop();
              }}
              className={chipClass(selectedCategory === "all" && typeFilter === "all")}
            >
              <span>Semua Kategori</span>
              <span className="font-mono text-[11px] opacity-75">
                {menuItems.length}
              </span>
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
                  className={chipClass(isSelected)}
                >
                  {isPastryCat && <Croissant className="w-3 h-3" />}
                  <span>{cat.name}</span>
                  <span className="font-mono text-[11px] opacity-75">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Menu Cards Grid */}
      <div className="max-w-[1216px] mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Mene Bakehouse Spotlight Panel */}
        <AnimatePresence>
          {showBakehouseSpotlight && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.985 }}
              transition={{ duration: 0.25 }}
              className="mb-6 p-5 sm:p-6 v0-card flex flex-col sm:flex-row items-center gap-5"
            >
              <div className="relative w-36 h-14 bg-canvas rounded-md border border-hairline p-2 shrink-0 flex items-center justify-center">
                <BlurImage
                  src="/images/mene-bakehouse.png"
                  alt="Mene Bakehouse"
                  fill
                  className="object-contain p-1.5"
                />
              </div>
              <div className="text-center sm:text-left flex-1 space-y-1">
                <span className="v0-badge">Stand Pastry Khusus · Freshly Baked</span>
                <h3 className="font-semibold text-base sm:text-lg text-ink tracking-[-0.02em]">
                  Mene Bakehouse — Artisan Pastry &amp; Bakery
                </h3>
                <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                  Aneka croissant buttery, cromboloni renyah, dan pastry artisanal yang dipanggang hangat setiap hari. Nikmati dan pesan langsung di stand khusus Mene Bakehouse di dalam gerai Mene.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Info & Legend */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-ink-muted mb-5">
          <div className="flex items-center gap-2">
            <span className="font-medium text-ink">
              Menampilkan <span className="font-mono">{filteredItems.length}</span> menu
            </span>
          </div>
          <div className="flex items-center gap-3 flex-wrap text-[11px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
                <Zap className="w-2.5 h-2.5 fill-current" />
              </span>
              <span>Baru</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-surface border border-hairline text-ink flex items-center justify-center shrink-0">
                <Star className="w-2.5 h-2.5 fill-current" />
              </span>
              <span>Best Seller</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-surface border border-hairline text-ink flex items-center justify-center shrink-0">
                <Sparkles className="w-2.5 h-2.5" />
              </span>
              <span>Rekomendasi</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-surface border border-hairline text-ink flex items-center justify-center shrink-0">
                <Croissant className="w-2.5 h-2.5" />
              </span>
              <span>Bakehouse</span>
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="v0-card p-3.5 animate-pulse space-y-3">
                <div className="aspect-[4/3] bg-surface-muted rounded-md" />
                <div className="h-4 bg-surface-muted rounded w-3/4" />
                <div className="h-3 bg-surface-muted rounded w-1/2" />
                <div className="h-4 bg-surface-muted rounded w-1/3 pt-2" />
              </div>
            ))}
          </div>
        ) : filteredItems.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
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
          <div className="v0-card text-center py-20 p-8 space-y-3">
            <Coffee className="w-10 h-10 text-ink-muted/50 mx-auto" />
            <h3 className="text-lg font-semibold text-ink">
              Belum Ada Menu yang Tersedia
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted max-w-sm mx-auto leading-relaxed">
              Daftar menu digital sedang disiapkan oleh admin. Silakan tanyakan langsung kepada barista atau staf kami di outlet Mene Ngopi.
            </p>
          </div>
        ) : (
          <div className="v0-card text-center py-20 p-8 space-y-4">
            <Coffee className="w-10 h-10 text-ink-muted/50 mx-auto" />
            <h3 className="text-lg font-semibold text-ink">Menu tidak ditemukan</h3>
            <p className="text-xs sm:text-sm text-ink-muted max-w-sm mx-auto">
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
              className="v0-btn-pill-outline"
            >
              Reset Filter Pencarian
            </button>
          </div>
        )}
      </div>

      {/* Item Detail Modal */}
      <MenuItemModal item={activeItem} onClose={() => setActiveItem(null)} />
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-canvas text-ink-muted">
          <div className="text-center space-y-2.5">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-medium">Memuat Menu Digital...</p>
          </div>
        </div>
      }
    >
      <MenuContent />
    </Suspense>
  );
}
