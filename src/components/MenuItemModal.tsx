"use client";

import Image from "next/image";
import { MenuItem } from "@/lib/types";
import { formatRupiah } from "@/lib/utils";
import { X, Flame, Snowflake, Star, Utensils, Info } from "lucide-react";

interface MenuItemModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export default function MenuItemModal({ item, onClose }: MenuItemModalProps) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
        {/* Header Image */}
        <div className="relative h-64 w-full bg-zinc-100 shrink-0">
          <Image
            src={item.image_url}
            alt={item.name}
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-black/40 hover:bg-black/70 text-white p-2 rounded-full backdrop-blur-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <span className="text-xs uppercase font-bold tracking-wider text-mene-orange bg-black/40 px-2.5 py-1 rounded-md backdrop-blur-sm">
              {item.category_name}
            </span>
            <h2 className="text-2xl font-bold font-display mt-1">{item.name}</h2>
            <p className="text-sm text-zinc-200 font-semibold mt-0.5">
              {formatRupiah(item.price)}
            </p>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              Deskripsi Menu
            </h4>
            <p className="text-sm text-zinc-700 leading-relaxed">{item.description}</p>
          </div>

          {/* Temperature Options (Hot / Ice) */}
          {item.has_temperature_options && (
            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-600 block">
                Pilihan Temperatur Tersedia:
              </span>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-sky-50 border border-sky-100 text-sky-800 font-semibold">
                  <Snowflake className="w-4 h-4 text-sky-500" />
                  <span>Dingin (Ice): {item.price_ice ? formatRupiah(item.price_ice) : formatRupiah(item.price)}</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-100 text-amber-800 font-semibold">
                  <Flame className="w-4 h-4 text-amber-500" />
                  <span>Panas (Hot): {item.price_hot ? formatRupiah(item.price_hot) : formatRupiah(item.price)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Status availability */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/80 text-xs">
            <span className="font-semibold text-zinc-600">Status Ketersediaan:</span>
            {item.is_available ? (
              <span className="font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                ✓ Stok Tersedia di Bar / Dapur
              </span>
            ) : (
              <span className="font-bold text-red-700 bg-red-50 border border-red-200 px-3 py-1 rounded-full">
                ✕ Sedang Habis (Sold Out)
              </span>
            )}
          </div>

          {/* Ordering Notice Banner */}
          <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200/80 flex items-start gap-3 text-xs text-orange-950">
            <Utensils className="w-5 h-5 text-mene-orange shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-orange-900">
                Pemesanan Langsung di Kasir
              </p>
              <p className="text-zinc-600 leading-relaxed">
                Website ini berfungsi sebagai buku menu digital. Silakan pilih menu yang Anda inginkan lalu sebutkan pesanan Anda kepada kasir kami.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-100 bg-zinc-50 flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] text-zinc-400 block font-medium">Harga</span>
            <span className="text-xl font-black text-mene-dark font-display">
              {formatRupiah(item.price)}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex-1 bg-zinc-900 hover:bg-black text-white py-3 px-5 rounded-2xl font-bold text-sm shadow transition-all active:scale-98 text-center"
          >
            Tutup & Lihat Menu Lainnya
          </button>
        </div>
      </div>
    </div>
  );
}
