"use client";

import { useEffect, useState } from "react";
import BlurImage from "@/components/BlurImage";
import { MenuItem } from "@/lib/types";
import { formatRupiah } from "@/lib/utils";
import { DEFAULT_MENU_IMAGE } from "@/lib/image-upload";
import { X, Flame, Snowflake, Star, Utensils, Info, Plus, Check, Sparkles, Zap } from "lucide-react";
import { useOrderCart } from "@/lib/OrderCartContext";

interface MenuItemModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export default function MenuItemModal({ item, onClose }: MenuItemModalProps) {
  const [isClosing, setIsClosing] = useState(false);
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

  // Lock body scroll when modal is open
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

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  if (!item) return null;

  const isBakehouse =
    item.category_id === "cat-bakehouse" ||
    item.category_name?.toLowerCase().includes("bakehouse") ||
    item.category_name?.toLowerCase().includes("pastry");

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 280);
  };

  return (
    <div
      onClick={handleClose}
      className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 transition-opacity duration-300 ${isClosing ? "opacity-0" : "opacity-100"
        }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`bg-white w-full max-w-lg rounded-t-[32px] sm:rounded-3xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${isClosing
          ? "translate-y-full sm:scale-95 sm:opacity-0"
          : "animate-sheet-mobile"
          }`}
      >

        {/* Header Image */}
        <div className="relative h-60 sm:h-64 w-full bg-zinc-100 shrink-0">
          <BlurImage
            src={item.image_url || DEFAULT_MENU_IMAGE}
            alt={item.name}
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

          <button
            onClick={handleClose}
            className="absolute top-3.5 right-3.5 bg-black/50 hover:bg-black/80 text-white p-2 rounded-full backdrop-blur-md transition-all active:scale-90"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 right-3 sm:right-4 text-white">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-nowrap overflow-x-auto scrollbar-none no-scrollbar">
              <span className="text-[10px] sm:text-[11px] uppercase font-bold tracking-wider text-mene-orange bg-black/60 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md backdrop-blur-sm whitespace-nowrap shrink-0">
                {item.category_name}
              </span>
              {item.is_new && (
                <span className="text-[10px] sm:text-[11px] font-bold text-white bg-emerald-600 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md backdrop-blur-sm flex items-center gap-1 shadow-sm whitespace-nowrap shrink-0">
                  <Zap className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current" />
                  <span>NEW</span>
                </span>
              )}
              {item.is_bestseller && (
                <span className="text-[10px] sm:text-[11px] font-bold text-white bg-amber-500 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md backdrop-blur-sm flex items-center gap-1 shadow-sm whitespace-nowrap shrink-0">
                  <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current" />
                  <span>Best Seller</span>
                </span>
              )}
              {item.is_recommended && (
                <span className="text-[10px] sm:text-[11px] font-bold text-white bg-mene-orange px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md backdrop-blur-sm flex items-center gap-1 shadow-sm whitespace-nowrap shrink-0">
                  <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current" />
                  <span>Rekomendasi</span>
                </span>
              )}
              {isBakehouse && (
                <span className="text-[10px] sm:text-[11px] font-bold text-amber-300 bg-black/60 border border-amber-500/30 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md backdrop-blur-sm flex items-center gap-1 whitespace-nowrap shrink-0">
                  🥐 Mene Bakehouse
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-display mt-1 sm:mt-1.5 text-white drop-shadow-sm">
              {item.name}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-200 font-bold mt-0.5">
              {formatRupiah(item.price)}
            </p>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5">
          {/* Sub-brand highlight for Bakehouse */}
          {isBakehouse && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center shrink-0 text-lg shadow-sm">
                🥐
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-amber-950 text-xs">Mene Bakehouse</span>
                  <span className="text-[10px] bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full font-bold">
                    Stand Khusus Pastry
                  </span>
                </div>
                <p className="text-[11px] text-amber-900/80 leading-relaxed">
                  Pastry artisanal ini dipanggang fresh setiap hari. Pemesanan dan pengambilan langsung di stand khusus Mene Bakehouse (masih dalam satu gerai dengan Mene).
                </p>
              </div>
            </div>
          )}

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              Deskripsi Menu
            </h4>
            <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">{item.description}</p>
          </div>

          {/* Temperature Options (Hot / Ice) */}
          {item.has_temperature_options && (hasIce || hasHot) && (
            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-600 block">
                Pilih Varian Suhu:
              </span>
              <div className={`grid gap-2.5 text-xs ${hasBoth ? "grid-cols-2" : "grid-cols-1"}`}>
                {hasIce && (
                  <button
                    type="button"
                    onClick={() => setSelectedTemp("Ice")}
                    className={`flex items-center justify-between p-3 rounded-xl border font-bold transition-all cursor-pointer ${
                      selectedTemp === "Ice"
                        ? "bg-sky-500 text-white border-sky-600 shadow-sm"
                        : "bg-white text-zinc-700 hover:bg-sky-50/50 border-zinc-200"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Snowflake className="w-4 h-4 shrink-0" />
                      <span>Dingin (Ice)</span>
                    </div>
                    <span className="text-[11px] opacity-90">
                      {formatRupiah(item.price_ice || item.price)}
                    </span>
                  </button>
                )}

                {hasHot && (
                  <button
                    type="button"
                    onClick={() => setSelectedTemp("Hot")}
                    className={`flex items-center justify-between p-3 rounded-xl border font-bold transition-all cursor-pointer ${
                      selectedTemp === "Hot"
                        ? "bg-amber-500 text-white border-amber-600 shadow-sm"
                        : "bg-white text-zinc-700 hover:bg-amber-50/50 border-zinc-200"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Flame className="w-4 h-4 shrink-0" />
                      <span>Panas (Hot)</span>
                    </div>
                    <span className="text-[11px] opacity-90">
                      {formatRupiah(item.price_hot || item.price)}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Special Notes input */}
          {item.is_available && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                Catatan Khusus Pesanan (Opsional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Misal: Less sugar / Sedang / Saus dipisah"
                className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-900 focus:outline-none focus:border-mene-orange"
              />
            </div>
          )}

          {/* Status availability */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/80 text-xs">
            <span className="font-semibold text-zinc-600">Status Ketersediaan:</span>
            {item.is_available ? (
              <span className="font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Stok Tersedia</span>
              </span>
            ) : (
              <span className="font-bold text-red-700 bg-red-50 border border-red-200 px-3 py-1 rounded-full">
                ✕ Sedang Habis
              </span>
            )}
          </div>

          {/* Ordering Notice Banner */}
          <div className="p-4 rounded-2xl bg-orange-50/80 border border-orange-200/80 flex items-start gap-3 text-xs text-orange-950">
            <Utensils className="w-5 h-5 text-mene-orange shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-orange-900">
                Pemesanan Langsung di Kasir
              </p>
              <p className="text-zinc-600 leading-relaxed text-[11px] sm:text-xs">
                Website ini berfungsi sebagai buku menu digital meja. Silakan tentukan pilihan Anda dan sebutkan pesanan kepada kasir kami.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-100 bg-zinc-50 flex items-center justify-between gap-3 shrink-0">
          <div>
            <span className="text-[11px] text-zinc-400 block font-medium">Harga</span>
            <span className="text-lg sm:text-xl font-black text-mene-dark font-display">
              {formatRupiah(
                item.has_temperature_options
                  ? selectedTemp === "Hot"
                    ? item.price_hot || item.price
                    : item.price_ice || item.price
                  : item.price
              )}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-1 justify-end">
            {item.is_available && (
              <button
                type="button"
                onClick={() => {
                  addItem(
                    item,
                    item.has_temperature_options ? selectedTemp : undefined,
                    notes.trim() || undefined
                  );
                  setAddedSuccess(true);
                  setTimeout(() => {
                    handleClose();
                    setIsCartOpen(true);
                  }, 400);
                }}
                className={`py-3 px-5 rounded-2xl font-bold text-xs sm:text-sm shadow transition-all active:scale-95 flex items-center justify-center gap-1.5 ${addedSuccess
                    ? "bg-emerald-600 text-white"
                    : "bg-mene-orange hover:bg-mene-orange-dark text-white"
                  }`}
              >
                {addedSuccess ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Ditambahkan!</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Tambah Pesanan</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleClose}
              className="bg-zinc-200 hover:bg-zinc-300 text-zinc-800 py-3 px-4 rounded-2xl font-bold text-xs sm:text-sm transition-all active:scale-95 text-center"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
