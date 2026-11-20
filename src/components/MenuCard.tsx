"use client";

import BlurImage from "@/components/BlurImage";
import { MenuItem } from "@/lib/types";
import { formatRupiah } from "@/lib/utils";
import { DEFAULT_MENU_IMAGE } from "@/lib/image-upload";
import { Flame, Snowflake, Star, AlertCircle, Eye, Plus, Check, Sparkles, Zap } from "lucide-react";
import { useOrderCart } from "@/lib/OrderCartContext";

interface MenuCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
  priority?: boolean;
}

export default function MenuCard({ item, onSelect, priority = false }: MenuCardProps) {
  const isAvailable = item.is_available;
  const isBakehouse =
    item.category_id === "cat-bakehouse" ||
    item.category_name?.toLowerCase().includes("bakehouse") ||
    item.category_name?.toLowerCase().includes("pastry");

  const { addItem, items } = useOrderCart();
  const cartItemCount = items
    .filter((i) => i.menuItem.id === item.id)
    .reduce((acc, curr) => acc + curr.quantity, 0);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAvailable) return;
    // Default to Ice if it has temperature options
    const defaultTemp = item.has_temperature_options ? "Ice" : undefined;
    addItem(item, defaultTemp);
  };

  return (
    <div
      onClick={() => onSelect(item)}
      className={`group relative bg-white rounded-2xl overflow-hidden border border-zinc-200/80 transition-all duration-300 flex flex-col hover:shadow-xl hover:-translate-y-1 cursor-pointer hover:border-mene-orange/40 ${!isAvailable ? "bg-zinc-50/80" : ""
        }`}
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] w-full bg-zinc-100 overflow-hidden">
        <BlurImage
          src={item.image_url || DEFAULT_MENU_IMAGE}
          alt={item.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className={`object-cover group-hover:scale-105 ${!isAvailable ? "grayscale opacity-75" : ""
            }`}
          priority={priority}
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        {/* Badges on Image - Icon only (Mobile & Desktop) */}
        {(item.is_new || item.is_bestseller || item.is_recommended || isBakehouse) && (
          <div className="absolute top-2 left-2 right-11 flex items-center gap-1 sm:gap-1.5 z-10 flex-nowrap overflow-x-auto scrollbar-none no-scrollbar">
            {item.is_new && (
              <span
                title="Menu Baru (NEW)"
                className="w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center bg-emerald-600/95 text-white shadow-xs shrink-0 backdrop-blur-xs transition-transform hover:scale-110"
              >
                <Zap className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current" />
              </span>
            )}
            {item.is_bestseller && (
              <span
                title="Best Seller"
                className="w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center bg-amber-500/95 text-white shadow-xs shrink-0 backdrop-blur-xs transition-transform hover:scale-110"
              >
                <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current" />
              </span>
            )}
            {item.is_recommended && (
              <span
                title="Menu Rekomendasi"
                className="w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center bg-mene-orange/95 text-white shadow-xs shrink-0 backdrop-blur-xs transition-transform hover:scale-110"
              >
                <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current" />
              </span>
            )}
            {isBakehouse && (
              <span
                title="Mene Bakehouse"
                className="w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center bg-zinc-900/90 text-amber-300 border border-amber-500/30 shadow-xs shrink-0 backdrop-blur-xs transition-transform hover:scale-110 text-[10px] sm:text-xs"
              >
                <span>🥐</span>
              </span>
            )}
          </div>
        )}

        {/* Detail View Button on Image Top-Right */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(item);
          }}
          className="absolute top-2.5 right-2.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/50 hover:bg-black/75 text-white backdrop-blur-md flex items-center justify-center transition-all active:scale-90 shadow-sm z-10"
          aria-label="Lihat detail menu"
          title="Lihat detail menu"
        >
          <Eye className="w-3.5 h-3.5" />
        </button>

        {/* Availability Badge */}
        {!isAvailable && (
          <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px] flex items-center justify-center z-20">
            <span className="bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1 shadow-md uppercase tracking-wider">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Habis (Sold Out)</span>
            </span>
          </div>
        )}

        {/* Temperature Indicators */}
        {item.has_temperature_options && isAvailable && (
          <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-1 rounded-full text-[10px] font-medium text-white shadow">
            {item.price_hot !== null && item.price_hot !== undefined && (
              <span className="flex items-center gap-0.5 text-amber-300">
                <Flame className="w-3 h-3 text-amber-400" />
                <span>Hot</span>
              </span>
            )}
            {item.price_hot !== null &&
              item.price_hot !== undefined &&
              item.price_ice !== null &&
              item.price_ice !== undefined && (
                <span className="text-zinc-400">•</span>
              )}
            {item.price_ice !== null && item.price_ice !== undefined && (
              <span className="flex items-center gap-0.5 text-sky-300">
                <Snowflake className="w-3 h-3 text-sky-400" />
                <span>Ice</span>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Info Body */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-zinc-900 group-hover:text-mene-orange transition-colors text-sm sm:text-base line-clamp-2 min-h-[2.5rem] leading-snug">
              {item.name}
            </h3>
          </div>
          <p className="text-xs text-zinc-500 line-clamp-2 mt-1 leading-relaxed">
            {item.description}
          </p>
          {isBakehouse && (
            <div className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/70">
              <span>🥐 Stand Mene Bakehouse</span>
            </div>
          )}
        </div>

        {/* Price & Action */}
        <div className="mt-3 pt-2.5 border-t border-zinc-100 flex items-center justify-between gap-1.5">
          <div className="shrink-0 min-w-0">
            <span className="text-[9px] sm:text-[10px] text-zinc-400 block font-medium leading-none mb-0.5">Harga</span>
            <span className="text-xs sm:text-sm lg:text-base font-extrabold text-mene-dark font-display whitespace-nowrap block">
              {formatRupiah(item.price)}
            </span>
          </div>

          {isAvailable && (
            <button
              type="button"
              onClick={handleQuickAdd}
              aria-label={`Tambah ${item.name} ke pesanan`}
              className={`flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 shadow-2xs whitespace-nowrap shrink-0 ${cartItemCount > 0
                  ? "bg-mene-orange text-white shadow-orange-950/20"
                  : "bg-orange-50 text-mene-orange hover:bg-orange-100 border border-orange-200/80"
                }`}
            >
              {cartItemCount > 0 ? (
                <span className="min-w-[17px] h-[17px] px-1 bg-white text-mene-orange rounded-full text-[10px] font-black flex items-center justify-center leading-none shadow-2xs shrink-0">
                  {cartItemCount}
                </span>
              ) : (
                <Plus className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
              )}
              <span>Pesan</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
