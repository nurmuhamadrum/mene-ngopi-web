"use client";

import { useEffect, useState } from "react";
import BlurImage from "@/components/BlurImage";
import { motion, AnimatePresence } from "motion/react";
import { MenuItem } from "@/lib/types";
import { formatRupiah } from "@/lib/utils";
import { DEFAULT_MENU_IMAGE } from "@/lib/image-upload";
import {
  X,
  Flame,
  Snowflake,
  Star,
  Utensils,
  Plus,
  Check,
  Sparkles,
  Zap,
  Croissant,
} from "lucide-react";
import { useOrderCart } from "@/lib/OrderCartContext";

interface MenuItemModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export default function MenuItemModal({ item, onClose }: MenuItemModalProps) {
  const [selectedTemp, setSelectedTemp] = useState<"Hot" | "Ice">("Ice");
  const [notes, setNotes] = useState("");
  const [addedSuccess, setAddedSuccess] = useState(false);

  const { addItem, setIsCartOpen } = useOrderCart();

  const hasIce = Boolean(
    item?.has_temperature_options &&
      item.price_ice !== null &&
      item.price_ice !== undefined
  );
  const hasHot = Boolean(
    item?.has_temperature_options &&
      item.price_hot !== null &&
      item.price_hot !== undefined
  );
  const hasBoth = hasIce && hasHot;

  useEffect(() => {
    if (item?.has_temperature_options) {
      if (item.price_ice !== null && item.price_ice !== undefined) {
        setSelectedTemp("Ice");
      } else if (item.price_hot !== null && item.price_hot !== undefined) {
        setSelectedTemp("Hot");
      } else {
        setSelectedTemp("Ice");
      }
    }
    setNotes("");
    setAddedSuccess(false);
  }, [item]);

  useEffect(() => {
    if (item) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [item, onClose]);

  const isBakehouse = Boolean(
    item &&
      (item.category_id === "cat-bakehouse" ||
        item.category_name?.toLowerCase().includes("bakehouse") ||
        item.category_name?.toLowerCase().includes("pastry"))
  );

  const activePrice = item
    ? item.has_temperature_options
      ? selectedTemp === "Hot"
        ? item.price_hot || item.price
        : item.price_ice || item.price
      : item.price
    : 0;

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 32, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-surface border border-hairline w-full max-w-lg rounded-t-xl sm:rounded-xl overflow-hidden max-h-[92vh] flex flex-col"
          >
            {/* Header Image */}
            <div className="relative h-56 sm:h-60 w-full bg-canvas border-b border-hairline shrink-0">
              <BlurImage
                src={item.image_url || DEFAULT_MENU_IMAGE}
                alt={item.name}
                fill
                className="object-cover"
              />

              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-surface/95 hover:bg-surface border border-hairline text-ink flex items-center justify-center transition-colors"
                aria-label="Tutup modal"
              >
                <X className="w-4 h-4" />
              </motion.button>

              {/* Status Badges */}
              <div className="absolute top-3 left-3 right-12 flex items-center gap-1.5 flex-wrap">
                {item.is_new && (
                  <span className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-primary text-on-primary font-ui text-[11px] font-medium">
                    <Zap className="w-3 h-3 fill-current" />
                    <span>NEW</span>
                  </span>
                )}
                {item.is_bestseller && (
                  <span className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-surface/95 border border-hairline text-ink font-ui text-[11px] font-medium">
                    <Star className="w-3 h-3 fill-current" />
                    <span>Best Seller</span>
                  </span>
                )}
                {item.is_recommended && (
                  <span className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-surface/95 border border-hairline text-ink font-ui text-[11px] font-medium">
                    <Sparkles className="w-3 h-3" />
                    <span>Rekomendasi</span>
                  </span>
                )}
              </div>
            </div>

            {/* Title Header Strip */}
            <div className="px-5 sm:px-6 py-4 border-b border-hairline bg-surface shrink-0">
              <div className="flex items-center gap-2 flex-wrap mb-1.5">
                <span className="v0-badge">{item.category_name}</span>
                {isBakehouse && (
                  <span className="inline-flex items-center gap-1 v0-badge">
                    <Croissant className="w-3 h-3" />
                    <span>Mene Bakehouse</span>
                  </span>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-ink tracking-[-0.03em] leading-tight">
                {item.name}
              </h2>
            </div>

            {/* Content Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5 bg-canvas">
              {isBakehouse && (
                <div className="p-4 rounded-lg bg-surface border border-hairline flex items-start gap-3">
                  <div className="w-8 h-8 rounded-md bg-canvas border border-hairline text-ink flex items-center justify-center shrink-0">
                    <Croissant className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-ink text-xs sm:text-sm">
                        Mene Bakehouse
                      </span>
                      <span className="v0-badge">Stand Khusus Pastry</span>
                    </div>
                    <p className="text-xs text-ink-muted leading-relaxed">
                      Pastry artisanal ini dipanggang fresh setiap hari. Pemesanan dan pengambilan langsung di stand khusus Mene Bakehouse (satu gerai dengan Mene Ngopi).
                    </p>
                  </div>
                </div>
              )}

              <div>
                <h4 className="text-xs font-medium text-ink-muted mb-1">
                  Deskripsi Menu
                </h4>
                <p className="text-sm text-ink leading-relaxed">{item.description}</p>
              </div>

              {/* Temperature Options */}
              {item.has_temperature_options && (hasIce || hasHot) && (
                <div className="p-4 rounded-lg bg-surface border border-hairline space-y-2.5">
                  <span className="text-xs font-medium text-ink-muted block">
                    Pilih Varian Suhu
                  </span>
                  <div className={`grid gap-2 text-xs ${hasBoth ? "grid-cols-2" : "grid-cols-1"}`}>
                    {hasIce && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setSelectedTemp("Ice")}
                        className={`flex items-center justify-between px-3.5 h-10 rounded-full border font-ui font-medium transition-colors cursor-pointer ${
                          selectedTemp === "Ice"
                            ? "bg-primary text-on-primary border-primary"
                            : "bg-surface text-ink border-hairline-strong hover:bg-surface-muted"
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <Snowflake className="w-3.5 h-3.5 shrink-0" />
                          <span>Dingin (Ice)</span>
                        </span>
                        <span className="font-mono text-[11px] opacity-85">
                          {formatRupiah(item.price_ice || item.price)}
                        </span>
                      </motion.button>
                    )}

                    {hasHot && (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setSelectedTemp("Hot")}
                        className={`flex items-center justify-between px-3.5 h-10 rounded-full border font-ui font-medium transition-colors cursor-pointer ${
                          selectedTemp === "Hot"
                            ? "bg-primary text-on-primary border-primary"
                            : "bg-surface text-ink border-hairline-strong hover:bg-surface-muted"
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <Flame className="w-3.5 h-3.5 shrink-0" />
                          <span>Panas (Hot)</span>
                        </span>
                        <span className="font-mono text-[11px] opacity-85">
                          {formatRupiah(item.price_hot || item.price)}
                        </span>
                      </motion.button>
                    )}
                  </div>
                </div>
              )}

              {/* Special Notes Input */}
              {item.is_available && (
                <div>
                  <label className="block text-xs font-medium text-ink-muted mb-1.5">
                    Catatan Khusus Pesanan (Opsional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Misal: Less sugar / Sedang / Saus dipisah"
                    className="w-full px-3 py-2.5 bg-surface border border-input-border rounded-md text-xs sm:text-sm text-ink placeholder:text-ink-muted/65 focus:outline-none focus:border-primary"
                  />
                </div>
              )}

              {/* Status Availability */}
              <div className="flex items-center justify-between p-3.5 rounded-lg bg-surface border border-hairline text-xs">
                <span className="font-medium text-ink-muted">Status Ketersediaan</span>
                {item.is_available ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                    <span>Stok Tersedia</span>
                  </span>
                ) : (
                  <span className="v0-badge">Sedang Habis</span>
                )}
              </div>

              {/* Ordering Notice */}
              <div className="p-3.5 rounded-lg bg-surface border border-hairline flex items-start gap-3 text-xs">
                <Utensils className="w-4 h-4 text-ink shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-medium text-ink">Pemesanan Langsung di Kasir</p>
                  <p className="text-ink-muted leading-relaxed">
                    Tentukan pilihan Anda di menu digital ini, lalu tunjukkan daftar pesanan kepada kasir kami.
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-hairline bg-surface flex items-center justify-between gap-3 shrink-0">
              <div>
                <span className="text-[11px] text-ink-muted block">Harga</span>
                <motion.span
                  key={activePrice}
                  initial={{ opacity: 0.5, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="font-mono text-lg sm:text-xl font-semibold text-ink inline-block"
                >
                  {formatRupiah(activePrice)}
                </motion.span>
              </div>

              <div className="flex items-center gap-2 flex-1 justify-end">
                {item.is_available && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      addItem(
                        item,
                        item.has_temperature_options ? selectedTemp : undefined,
                        notes.trim() || undefined
                      );
                      setAddedSuccess(true);
                      setTimeout(() => {
                        onClose();
                        setIsCartOpen(true);
                      }, 320);
                    }}
                    className="v0-btn-pill-primary gap-1.5"
                  >
                    {addedSuccess ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Ditambahkan</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>Tambah Pesanan</span>
                      </>
                    )}
                  </motion.button>
                )}

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={onClose}
                  className="v0-btn-pill-outline"
                >
                  Tutup
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
