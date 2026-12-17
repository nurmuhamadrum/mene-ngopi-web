"use client";

import BlurImage from "@/components/BlurImage";
import { motion } from "motion/react";
import { MenuItem } from "@/lib/types";
import { formatRupiah } from "@/lib/utils";
import { DEFAULT_MENU_IMAGE } from "@/lib/image-upload";
import {
  Flame,
  Snowflake,
  Star,
  AlertCircle,
  Eye,
  Plus,
  Sparkles,
  Zap,
  Croissant,
} from "lucide-react";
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
    const defaultTemp = item.has_temperature_options ? "Ice" : undefined;
    addItem(item, defaultTemp);
  };

  return (
    <motion.div
      onClick={() => onSelect(item)}
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      className={`group v0-card overflow-hidden transition-colors duration-150 flex flex-col cursor-pointer hover:border-input-border ${
        !isAvailable ? "opacity-75" : ""
      }`}
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] w-full bg-canvas overflow-hidden border-b border-hairline">
        <BlurImage
          src={item.image_url || DEFAULT_MENU_IMAGE}
          alt={item.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={`object-cover transition-transform duration-300 group-hover:scale-[1.04] ${
            !isAvailable ? "grayscale" : ""
          }`}
          priority={priority}
        />

        {/* Monochrome Status Icons */}
        {(item.is_new || item.is_bestseller || item.is_recommended || isBakehouse) && (
          <div className="absolute top-2 left-2 right-10 flex items-center gap-1 z-10 flex-nowrap overflow-x-auto scrollbar-none no-scrollbar">
            {item.is_new && (
              <span
                title="Menu Baru (NEW)"
                className="w-6 h-6 rounded-full flex items-center justify-center bg-primary text-on-primary shrink-0"
              >
                <Zap className="w-3 h-3 fill-current" />
              </span>
            )}
            {item.is_bestseller && (
              <span
                title="Best Seller"
                className="w-6 h-6 rounded-full flex items-center justify-center bg-surface/95 text-ink border border-hairline shrink-0"
              >
                <Star className="w-3 h-3 fill-current" />
              </span>
            )}
            {item.is_recommended && (
              <span
                title="Menu Rekomendasi"
                className="w-6 h-6 rounded-full flex items-center justify-center bg-surface/95 text-ink border border-hairline shrink-0"
              >
                <Sparkles className="w-3 h-3" />
              </span>
            )}
            {isBakehouse && (
              <span
                title="Mene Bakehouse"
                className="w-6 h-6 rounded-full flex items-center justify-center bg-surface/95 text-ink border border-hairline shrink-0"
              >
                <Croissant className="w-3 h-3" />
              </span>
            )}
          </div>
        )}

        {/* Detail View Button */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(item);
          }}
          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-surface/90 hover:bg-surface border border-hairline text-ink flex items-center justify-center transition-colors z-10"
          aria-label="Lihat detail menu"
          title="Lihat detail menu"
        >
          <Eye className="w-3.5 h-3.5" />
        </motion.button>

        {/* Availability Overlay */}
        {!isAvailable && (
          <div className="absolute inset-0 bg-black/45 flex items-center justify-center z-20">
            <span className="bg-surface text-ink text-xs font-medium px-3 py-1 rounded-full flex items-center gap-1 border border-hairline">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Habis</span>
            </span>
          </div>
        )}

        {/* Temperature Indicators */}
        {item.has_temperature_options && isAvailable && (
          <div className="absolute bottom-2 right-2 flex items-center gap-1.5 bg-surface/95 border border-hairline px-2 py-0.5 rounded-full text-[10px] font-medium text-ink">
            {item.price_hot !== null && item.price_hot !== undefined && (
              <span className="flex items-center gap-0.5">
                <Flame className="w-2.5 h-2.5" />
                <span>Hot</span>
              </span>
            )}
            {item.price_hot !== null &&
              item.price_hot !== undefined &&
              item.price_ice !== null &&
              item.price_ice !== undefined && (
                <span className="text-input-border">/</span>
              )}
            {item.price_ice !== null && item.price_ice !== undefined && (
              <span className="flex items-center gap-0.5">
                <Snowflake className="w-2.5 h-2.5" />
                <span>Ice</span>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Info Body */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-semibold text-ink text-sm sm:text-[15px] tracking-[-0.01em] line-clamp-2 min-h-[2.4rem] leading-snug">
            {item.name}
          </h3>
          <p className="text-xs text-ink-muted line-clamp-2 mt-1 leading-relaxed">
            {item.description}
          </p>
          {isBakehouse && (
            <div className="mt-2 inline-flex items-center gap-1 v0-badge">
              <Croissant className="w-2.5 h-2.5" />
              <span>Mene Bakehouse</span>
            </div>
          )}
        </div>

        {/* Price & Action */}
        <div className="mt-3 pt-3 border-t border-hairline flex items-center justify-between gap-1.5">
          <div className="shrink-0 min-w-0">
            <span className="text-[10px] text-ink-muted block leading-none mb-0.5">
              Harga
            </span>
            <span className="font-mono text-xs sm:text-sm font-medium text-ink whitespace-nowrap block">
              {formatRupiah(item.price)}
            </span>
          </div>

          {isAvailable && (
            <motion.button
              type="button"
              onClick={handleQuickAdd}
              whileTap={{ scale: 0.92 }}
              aria-label={`Tambah ${item.name} ke pesanan`}
              className={`flex items-center justify-center gap-1 px-3 h-8 rounded-full font-ui text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                cartItemCount > 0
                  ? "bg-primary text-on-primary hover:bg-primary-hover"
                  : "bg-surface border border-hairline-strong text-ink hover:bg-surface-muted"
              }`}
            >
              {cartItemCount > 0 ? (
                <motion.span
                  key={cartItemCount}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 520, damping: 20 }}
                  className="font-mono text-[11px] inline-block"
                >
                  {cartItemCount}
                </motion.span>
              ) : (
                <Plus className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>Pesan</span>
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
