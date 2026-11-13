"use client";

import Image from "next/image";
import { MenuItem } from "@/lib/types";
import { formatRupiah } from "@/lib/utils";
import { Flame, Snowflake, Plus, Star, AlertCircle } from "lucide-react";

interface MenuCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
}

export default function MenuCard({ item, onSelect }: MenuCardProps) {
  const isAvailable = item.is_available;

  return (
    <div
      onClick={() => isAvailable && onSelect(item)}
      className={`group relative bg-white rounded-2xl overflow-hidden border border-zinc-200/80 transition-all duration-300 flex flex-col ${
        isAvailable
          ? "hover:shadow-xl hover:-translate-y-1 cursor-pointer hover:border-mene-orange/40"
          : "opacity-60 cursor-not-allowed bg-zinc-50"
      }`}
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] w-full bg-zinc-100 overflow-hidden">
        <Image
          src={item.image_url}
          alt={item.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className={`object-cover transition-transform duration-500 ${
            isAvailable ? "group-hover:scale-105" : "grayscale"
          }`}
          loading="lazy"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          {item.is_bestseller && (
            <span className="flex items-center gap-1 bg-amber-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm">
              <Star className="w-3 h-3 fill-current" />
              <span>Best Seller</span>
            </span>
          )}
          {item.is_recommended && !item.is_bestseller && (
            <span className="bg-mene-orange text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm">
              Pilihan Barista
            </span>
          )}
        </div>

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
        {item.has_temperature_options && (
          <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-1 rounded-full text-[10px] font-medium text-white shadow">
            <Flame className="w-3 h-3 text-amber-400" />
            <span>Hot</span>
            <span className="text-zinc-400">•</span>
            <Snowflake className="w-3 h-3 text-sky-400" />
            <span>Ice</span>
          </div>
        )}
      </div>

      {/* Info Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-zinc-900 group-hover:text-mene-orange transition-colors text-base line-clamp-1">
              {item.name}
            </h3>
          </div>
          <p className="text-xs text-zinc-500 line-clamp-2 mt-1 leading-relaxed">
            {item.description}
          </p>
        </div>

        {/* Price & Action */}
        <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-zinc-400 block font-medium">Harga</span>
            <span className="text-base font-extrabold text-mene-dark font-display">
              {formatRupiah(item.price)}
            </span>
          </div>

          {isAvailable ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(item);
              }}
              className="flex items-center gap-1 bg-mene-orange/10 hover:bg-mene-orange text-mene-orange hover:text-white px-3 py-1.5 rounded-full text-xs font-bold transition-all active:scale-95 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Pilih</span>
            </button>
          ) : (
            <span className="text-xs text-red-500 font-semibold">Habis</span>
          )}
        </div>
      </div>
    </div>
  );
}

