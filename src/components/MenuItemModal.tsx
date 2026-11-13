"use client";

import { useState } from "react";
import Image from "next/image";
import { MenuItem, OrderItem } from "@/lib/types";
import { formatRupiah } from "@/lib/utils";
import { X, Flame, Snowflake, Plus, Minus, ShoppingBag } from "lucide-react";

interface MenuItemModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToCart: (orderItem: OrderItem) => void;
}

export default function MenuItemModal({ item, onClose, onAddToCart }: MenuItemModalProps) {
  const [temperature, setTemperature] = useState<"Hot" | "Ice">("Ice");
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [selectedAddons, setSelectedAddons] = useState<{ name: string; price: number }[]>([]);

  if (!item) return null;

  // Potential available add-ons
  const isBeverage = item.category_name?.toLowerCase().includes("coffee") ||
    item.category_name?.toLowerCase().includes("signature") ||
    item.category_name?.toLowerCase().includes("milk") ||
    item.category_name?.toLowerCase().includes("non");

  const availableAddons = isBeverage
    ? [{ name: "Extra Topping Ice Cream Vanila", price: 4000 }]
    : [
        { name: "Extra Nasi Putih", price: 5000 },
        { name: "Extra Sambal / Gravy Sauce", price: 3000 },
      ];

  const toggleAddon = (addon: { name: string; price: number }) => {
    if (selectedAddons.some((a) => a.name === addon.name)) {
      setSelectedAddons(selectedAddons.filter((a) => a.name !== addon.name));
    } else {
      setSelectedAddons([...selectedAddons, addon]);
    }
  };

  const basePrice =
    item.has_temperature_options && temperature === "Hot"
      ? item.price_hot || item.price
      : item.has_temperature_options && temperature === "Ice"
      ? item.price_ice || item.price
      : item.price;

  const addonTotal = selectedAddons.reduce((sum, a) => sum + a.price, 0);
  const totalItemPrice = (basePrice + addonTotal) * quantity;

  const handleConfirm = () => {
    const orderItem: OrderItem = {
      id: `${item.id}-${Date.now()}`,
      menuItem: item,
      quantity,
      temperature: item.has_temperature_options ? temperature : undefined,
      notes: notes.trim() || undefined,
      addons: selectedAddons.length > 0 ? selectedAddons : undefined,
      subtotal: totalItemPrice,
    };
    onAddToCart(orderItem);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
        {/* Header Image */}
        <div className="relative h-56 w-full bg-zinc-900 shrink-0">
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
            <p className="text-sm text-zinc-300 font-semibold">{formatRupiah(basePrice)}</p>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          <p className="text-sm text-zinc-600 leading-relaxed">{item.description}</p>

          {/* Temperature Choice (If Applicable) */}
          {item.has_temperature_options && (
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                Pilih Temperatur
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTemperature("Ice")}
                  className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-sm font-semibold transition-all ${
                    temperature === "Ice"
                      ? "border-sky-500 bg-sky-50 text-sky-700 ring-2 ring-sky-500/20"
                      : "border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                  }`}
                >
                  <Snowflake className="w-4 h-4 text-sky-500" />
                  <span>Dingin (Ice) {item.price_ice ? `• ${formatRupiah(item.price_ice)}` : ""}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTemperature("Hot")}
                  className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-sm font-semibold transition-all ${
                    temperature === "Hot"
                      ? "border-amber-500 bg-amber-50 text-amber-700 ring-2 ring-amber-500/20"
                      : "border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                  }`}
                >
                  <Flame className="w-4 h-4 text-amber-500" />
                  <span>Panas (Hot) {item.price_hot ? `• ${formatRupiah(item.price_hot)}` : ""}</span>
                </button>
              </div>
            </div>
          )}

          {/* Add-ons */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Tambahan / Topping (Opsional)
            </label>
            <div className="space-y-2">
              {availableAddons.map((addon) => {
                const isSelected = selectedAddons.some((a) => a.name === addon.name);
                return (
                  <label
                    key={addon.name}
                    onClick={() => toggleAddon(addon)}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? "border-mene-orange bg-mene-orange/5 text-mene-dark font-medium"
                        : "border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        className="rounded text-mene-orange focus:ring-mene-orange w-4 h-4"
                      />
                      <span className="text-sm">{addon.name}</span>
                    </div>
                    <span className="text-xs font-semibold text-zinc-600">
                      +{formatRupiah(addon.price)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Special Notes */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Catatan Khusus ke Barista / Dapur
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Less sugar, kuah dipisah, jangan pakai bawang..."
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-mene-orange/30 focus:border-mene-orange"
            />
          </div>

          {/* Quantity Selector */}
          <div className="flex items-center justify-between pt-2">
            <span className="text-sm font-semibold text-zinc-700">Jumlah Pesanan</span>
            <div className="flex items-center gap-3 border border-zinc-200 rounded-full p-1 bg-zinc-50">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-zinc-700 hover:bg-zinc-100 disabled:opacity-40"
                disabled={quantity <= 1}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-bold text-sm min-w-6 text-center">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-zinc-700 hover:bg-zinc-100"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="p-4 border-t border-zinc-100 bg-zinc-50 flex items-center justify-between gap-4">
          <div>
            <span className="text-xs text-zinc-500 block">Total Estimasi</span>
            <span className="text-lg font-bold text-mene-dark font-display">
              {formatRupiah(totalItemPrice)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 flex items-center justify-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white py-3 px-5 rounded-2xl font-bold shadow-md hover:shadow-lg transition-all active:scale-98"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Tambah ke Draft Pesanan</span>
          </button>
        </div>
      </div>
    </div>
  );
}

