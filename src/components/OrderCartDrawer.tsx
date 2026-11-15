"use client";

import { useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useOrderCart } from "@/lib/OrderCartContext";
import { formatRupiah } from "@/lib/utils";
import {
  ShoppingBag,
  X,
  Plus,
  Minus,
  Trash2,
  Send,
  CheckCircle2,
  Flame,
  Snowflake,
  Utensils,
  Copy,
  Check,
} from "lucide-react";
import { CafeSettings } from "@/lib/types";

interface OrderCartDrawerProps {
  settings?: CafeSettings | null;
}

export default function OrderCartDrawer({ settings }: OrderCartDrawerProps) {
  const pathname = usePathname();
  const {
    items,
    tableNumber,
    setTableNumber,
    updateQuantity,
    removeItem,
    clearCart,
    totalQuantity,
    totalPrice,
    isCartOpen,
    setIsCartOpen,
  } = useOrderCart();

  const [copied, setCopied] = useState(false);
  const [customerName, setCustomerName] = useState("");

  // Never render floating cart on admin pages
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const cafePhone = settings?.whatsapp?.replace(/[^0-9]/g, "") || "6281234567890";

  // Build clean WhatsApp message text
  const buildOrderText = () => {
    let text = `*PESANAN MEJA - MENE COFFEE*\n`;
    if (tableNumber) text += `📍 *Nomor Meja:* Meja ${tableNumber}\n`;
    if (customerName) text += `👤 *Atas Nama:* ${customerName}\n`;
    text += `⏱️ *Waktu:* ${new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB\n`;
    text += `--------------------------------\n`;

    items.forEach((item, index) => {
      const tempLabel = item.temperature ? ` (${item.temperature})` : "";
      text += `${index + 1}. *${item.menuItem.name}*${tempLabel}\n`;
      text += `   ${item.quantity}x @ ${formatRupiah(item.subtotal / item.quantity)} = ${formatRupiah(item.subtotal)}\n`;
      if (item.notes) text += `   _Catatan: ${item.notes}_\n`;
    });

    text += `--------------------------------\n`;
    text += `*TOTAL ESTIMASI: ${formatRupiah(totalPrice)}*\n`;
    text += `\n_Mohon konfirmasi pesanan saya. Pembayaran akan dilakukan di kasir. Terima kasih!_`;
    return text;
  };

  const handleSendWhatsApp = () => {
    const text = encodeURIComponent(buildOrderText());
    const waUrl = `https://wa.me/${cafePhone}?text=${text}`;
    window.open(waUrl, "_blank");
  };

  const handleCopyOrder = () => {
    navigator.clipboard.writeText(buildOrderText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      {/* Floating Bottom Bar on public pages if items > 0 */}
      {totalQuantity > 0 && !isCartOpen && (
        <div className="fixed bottom-6 right-4 sm:right-6 z-40 max-w-sm w-[calc(100vw-32px)] sm:w-auto">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="w-full sm:w-auto bg-zinc-900/95 hover:bg-black text-white px-4 py-3 sm:px-5 sm:py-3.5 rounded-2xl sm:rounded-full shadow-2xl backdrop-blur-md border border-zinc-700/80 flex items-center justify-between gap-4 group transition-all active:scale-95 hover:shadow-orange-950/20"
          >
            <div className="flex items-center gap-3">
              <div className="relative p-2 rounded-xl bg-mene-orange text-white flex items-center justify-center">
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="absolute -top-1.5 -right-2 min-w-[20px] h-[20px] px-1 bg-white text-zinc-950 font-black text-[11px] rounded-full flex items-center justify-center shadow-md border border-zinc-200 leading-none">
                  {totalQuantity}
                </span>
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>Pesanan Meja</span>
                  {tableNumber && (
                    <span className="bg-mene-orange/20 text-orange-300 text-[10px] px-2 py-0.5 rounded-md font-semibold">
                      Meja {tableNumber}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-zinc-400">
                  {items.length} menu dipilih
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pl-2 border-l border-zinc-800">
              <span className="text-sm font-extrabold text-amber-300 font-display whitespace-nowrap">
                {formatRupiah(totalPrice)}
              </span>
              <span className="text-xs font-bold bg-white/10 px-2.5 py-1.5 rounded-xl sm:rounded-full text-white group-hover:bg-white/20 transition-colors whitespace-nowrap">
                Buka →
              </span>
            </div>
          </button>
        </div>
      )}

      {/* Cart Modal / Drawer */}
      {isCartOpen && (
        <div
          onClick={() => setIsCartOpen(false)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 transition-opacity animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-lg rounded-t-[32px] sm:rounded-3xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col animate-sheet-mobile"
          >
            {/* Header */}
            <div className="p-5 border-b border-zinc-100 flex items-center justify-between bg-zinc-50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-mene-orange/10 text-mene-orange">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-zinc-900 font-display">
                    Daftar Pesanan Meja
                  </h3>
                  <p className="text-[11px] text-zinc-500">
                    Tunjukkan daftar ini langsung kepada kasir saat memesan
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-[11px] font-bold text-red-600 hover:text-red-700 px-2 py-1 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    Kosongkan
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200 transition-colors"
                  aria-label="Tutup daftar pesanan"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Table Number & Customer Name Inputs */}
            <div className="p-4 bg-orange-50/60 border-b border-orange-100/80 grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-zinc-600 font-semibold mb-1">
                  Nomor Meja *
                </label>
                <input
                  type="text"
                  placeholder="Contoh: 05"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-zinc-200 rounded-xl text-zinc-900 font-bold focus:outline-none focus:border-mene-orange"
                />
              </div>
              <div>
                <label className="block text-zinc-600 font-semibold mb-1">
                  Atas Nama (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Nama pemesan"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-zinc-200 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
                />
              </div>
            </div>

            {/* Cart Items List */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-3 flex-1">
              {items.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <div className="w-14 h-14 rounded-full bg-zinc-100 text-zinc-400 flex items-center justify-center mx-auto text-2xl">
                    ☕
                  </div>
                  <h4 className="font-bold text-zinc-800 text-sm">
                    Daftar Pesanan Masih Kosong
                  </h4>
                  <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                    Pilih menu favorit Anda di katalog digital dan klik &ldquo;+ Tambah ke Pesanan&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(false)}
                    className="mt-2 text-xs font-bold text-mene-orange hover:underline"
                  >
                    Jelajahi Menu Sekarang →
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-zinc-50/80 border border-zinc-200/70 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-zinc-200 shrink-0">
                        <Image
                          src={item.menuItem.image_url}
                          alt={item.menuItem.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-xs sm:text-sm text-zinc-900 truncate">
                          {item.menuItem.name}
                        </h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          {item.temperature && (
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.2 rounded-md ${
                                item.temperature === "Hot"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-sky-100 text-sky-800"
                              }`}
                            >
                              {item.temperature}
                            </span>
                          )}
                          <span className="text-xs font-bold text-zinc-700">
                            {formatRupiah(item.subtotal)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quantity controls */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.menuItem.id, item.temperature, -1)}
                        className="w-7 h-7 rounded-lg bg-white border border-zinc-200 text-zinc-700 flex items-center justify-center hover:bg-zinc-100 active:scale-90 transition-all"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-extrabold text-zinc-900 w-5 text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.menuItem.id, item.temperature, 1)}
                        className="w-7 h-7 rounded-lg bg-white border border-zinc-200 text-zinc-700 flex items-center justify-center hover:bg-zinc-100 active:scale-90 transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer with Total and CTAs */}
            {items.length > 0 && (
              <div className="p-4 sm:p-5 border-t border-zinc-100 bg-zinc-50 space-y-3 shrink-0">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-zinc-400 font-medium block">
                      Total Estimasi ({totalQuantity} item)
                    </span>
                    <span className="text-xl sm:text-2xl font-black text-mene-dark font-display">
                      {formatRupiah(totalPrice)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyOrder}
                    className="flex items-center gap-1.5 text-xs font-bold text-zinc-600 bg-white border border-zinc-200 px-3 py-2 rounded-xl hover:bg-zinc-100 transition-colors active:scale-95 shadow-2xs"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Salin Teks</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setIsCartOpen(false)}
                    className="w-full flex items-center justify-center gap-2 bg-zinc-900 hover:bg-black text-white py-3.5 px-4 rounded-2xl text-xs sm:text-sm font-bold transition-all shadow-md active:scale-98"
                  >
                    <Utensils className="w-4 h-4 text-mene-orange" />
                    <span>Tunjukkan di Kasir</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
