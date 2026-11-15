"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { MenuItem } from "@/lib/types";
import { formatRupiah } from "@/lib/utils";
import { X, Flame, Snowflake, Star, Utensils, Info } from "lucide-react";

interface MenuItemModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export default function MenuItemModal({ item, onClose }: MenuItemModalProps) {
  const [isClosing, setIsClosing] = useState(false);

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
          <Image
            src={item.image_url}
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

          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase font-bold tracking-wider text-mene-orange bg-black/50 px-2.5 py-1 rounded-md backdrop-blur-sm">
                {item.category_name}
              </span>
              {isBakehouse && (
                <span className="text-[11px] font-bold text-amber-300 bg-black/60 border border-amber-500/30 px-2.5 py-1 rounded-md backdrop-blur-sm flex items-center gap-1">
                  🥐 Mene Bakehouse
                </span>
              )}
            </div>
            <h2 className="text-2xl font-bold font-display mt-1.5 text-white drop-shadow-sm">
              {item.name}
            </h2>
            <p className="text-sm text-zinc-200 font-bold mt-0.5">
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
          {item.has_temperature_options && (
            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-600 block">
                Pilihan Temperatur Tersedia:
              </span>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-sky-50 border border-sky-100 text-sky-800 font-semibold">
                  <Snowflake className="w-4 h-4 text-sky-500 shrink-0" />
                  <span className="truncate">Dingin: {item.price_ice ? formatRupiah(item.price_ice) : formatRupiah(item.price)}</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-100 text-amber-800 font-semibold">
                  <Flame className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="truncate">Panas: {item.price_hot ? formatRupiah(item.price_hot) : formatRupiah(item.price)}</span>
                </div>
              </div>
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
              {formatRupiah(item.price)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="flex-1 bg-zinc-900 hover:bg-black text-white py-3 px-5 rounded-2xl font-bold text-xs sm:text-sm shadow transition-all active:scale-98 text-center"
          >
            Tutup & Lihat Menu Lainnya
          </button>
        </div>
      </div>
    </div>
  );
}
