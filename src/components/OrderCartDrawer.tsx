"use client";

import { useState } from "react";
import Image from "next/image";
import BlurImage from "@/components/BlurImage";
import { usePathname, useRouter } from "next/navigation";
import { useOrderCart } from "@/lib/OrderCartContext";
import { formatRupiah } from "@/lib/utils";
import {
  ShoppingBag,
  X,
  Plus,
  Minus,
  Utensils,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { CafeSettings } from "@/lib/types";

interface OrderCartDrawerProps {
  settings?: CafeSettings | null;
}

export default function OrderCartDrawer({ settings }: OrderCartDrawerProps) {
  const router = useRouter();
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

  const [customerName, setCustomerName] = useState("");
  const [isCashierMode, setIsCashierMode] = useState(false);
  const [showFinishConfirm, setShowFinishConfirm] = useState(false);

  const handleContinueOrdering = () => {
    setIsCashierMode(false);
    setIsCartOpen(false);
    if (pathname !== "/menu") {
      router.push("/menu");
    }
  };

  // Never render floating cart on admin pages
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      {/* Floating Bottom Bar on public pages if items > 0 */}
      {totalQuantity > 0 && !isCartOpen && (
        <div className="fixed bottom-5 inset-x-4 sm:inset-x-auto sm:right-6 sm:bottom-6 z-40 max-w-md mx-auto sm:mx-0">
          <button
            type="button"
            onClick={() => {
              setIsCashierMode(false);
              setIsCartOpen(true);
            }}
            className="w-full bg-zinc-950/95 hover:bg-black text-white pl-3 pr-3.5 sm:pl-3.5 sm:pr-4 py-2.5 sm:py-3 rounded-full shadow-2xl backdrop-blur-md border border-zinc-800 flex items-center justify-between gap-3 group transition-all active:scale-[0.98] hover:border-zinc-700"
          >
            {/* Left: Cart Icon with Badge & Order Info */}
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-mene-orange text-white flex items-center justify-center shrink-0 shadow-sm">
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 bg-white text-zinc-950 font-black text-[10px] rounded-full flex items-center justify-center shadow-md border border-zinc-200 leading-none">
                  {totalQuantity}
                </span>
              </div>
              <div className="text-left min-w-0">
                <div className="flex items-center gap-1.5 whitespace-nowrap">
                  <span className="text-xs sm:text-sm font-bold text-white">Pesanan</span>
                  {tableNumber && (
                    <span className="text-[10px] sm:text-xs font-bold bg-zinc-800 text-mene-orange border border-zinc-700 px-2 py-0.5 rounded-full">
                      Meja {tableNumber}
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-zinc-400 block whitespace-nowrap">
                  {totalQuantity} item dipilih
                </span>
              </div>
            </div>

            {/* Right: Total Price & CTA */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <div className="text-right">
                <span className="text-[9px] sm:text-[10px] text-zinc-400 block font-medium leading-none mb-0.5">Total</span>
                <span className="text-xs sm:text-sm md:text-base font-black text-white font-display whitespace-nowrap">
                  {formatRupiah(totalPrice)}
                </span>
              </div>
              <span className="bg-mene-orange hover:bg-mene-orange-dark text-white text-[11px] sm:text-xs font-bold px-2.5 sm:px-3 py-1.5 rounded-full shadow-sm flex items-center gap-1 whitespace-nowrap group-hover:translate-x-0.5 transition-transform">
                <span>Buka</span>
                <span>→</span>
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
            {isCashierMode ? (
              <>
                {/* Cashier View Header */}
                <div className="p-4 sm:p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-900 text-white shrink-0">
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setIsCashierMode(false)}
                      className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors"
                      aria-label="Kembali ke keranjang"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div>
                      <h3 className="font-bold text-sm sm:text-base text-white font-display flex items-center gap-2">
                        <span>Tiket Pesanan Kasir</span>
                        <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                      </h3>
                      <p className="text-[11px] text-zinc-400">
                        Perlihatkan layar ini langsung kepada kasir
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsCashierMode(false);
                      setIsCartOpen(false);
                    }}
                    className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                    aria-label="Tutup tiket"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Cashier Ticket Content */}
                <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1 bg-zinc-50/70">
                  {/* Table Badge */}
                  <div className="bg-white border-2 border-dashed border-orange-300 rounded-2xl p-4 text-center shadow-xs">
                    <span className="text-[10px] uppercase font-black text-mene-orange tracking-widest block mb-0.5">
                      Pesanan Meja
                    </span>
                    <div className="text-3xl sm:text-4xl font-black font-display text-zinc-950 tracking-tight">
                      {tableNumber ? `MEJA ${tableNumber}` : "MEJA: -"}
                    </div>
                    {customerName ? (
                      <div className="text-xs text-zinc-600 font-semibold mt-1">
                        Atas Nama: <span className="text-zinc-900 font-bold">{customerName}</span>
                      </div>
                    ) : (
                      <div className="text-[11px] text-zinc-400 mt-1">
                        (Konfirmasi nomor meja / nama pemesan ke kasir)
                      </div>
                    )}
                  </div>

                  {/* Receipt Items List */}
                  <div className="bg-white rounded-2xl border border-zinc-200/80 p-4 space-y-3 shadow-xs">
                    <div className="flex items-center justify-between border-b border-zinc-100 pb-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      <span>Daftar Menu ({totalQuantity} item)</span>
                      <span>Subtotal</span>
                    </div>

                    <div className="space-y-3">
                      {items.map((item, idx) => (
                        <div key={`${item.id}-${idx}`} className="flex items-start justify-between gap-3 text-xs sm:text-sm">
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-baseline gap-2 flex-wrap">
                              <span className="font-black text-mene-orange bg-orange-50 px-1.5 py-0.5 rounded text-xs">
                                {item.quantity}x
                              </span>
                              <span className="font-bold text-zinc-900">
                                {item.menuItem.name}
                              </span>
                              {item.temperature && (
                                <span
                                  className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${item.temperature === "Hot"
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-sky-100 text-sky-800"
                                    }`}
                                >
                                  {item.temperature}
                                </span>
                              )}
                            </div>
                            {item.notes && (
                              <p className="text-[11px] text-zinc-500 italic pl-6">
                                Catatan: &ldquo;{item.notes}&rdquo;
                              </p>
                            )}
                          </div>

                          <span className="font-bold text-zinc-800 whitespace-nowrap shrink-0">
                            {formatRupiah(item.subtotal)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-dashed border-zinc-200 pt-3 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-xs sm:text-sm text-zinc-700 block">
                            Total Estimasi
                          </span>
                          <span className="text-[10px] text-zinc-400 block">
                            *Belum termasuk pajak restoran
                          </span>
                        </div>
                        <span className="text-xl sm:text-2xl font-black text-mene-dark font-display">
                          {formatRupiah(totalPrice)}
                        </span>
                      </div>

                      {/* Tax Disclaimer Box */}
                      <div className="p-2.5 rounded-xl bg-amber-50/90 border border-amber-200/80 text-[11px] text-amber-900 leading-relaxed flex items-start gap-2 text-left">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>Catatan Kasir:</strong> Total harga di atas merupakan estimasi awal dan bisa berbeda dengan di kasir karena belum termasuk penambahan pajak restoran (PB1).
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Cashier Instructions Box */}
                  <div className="p-3 bg-zinc-100 border border-zinc-200 rounded-xl text-center text-xs text-zinc-700 space-y-0.5">
                    <p className="font-semibold text-zinc-900">
                      💳 Pembayaran di kasir (Tunai / QRIS / Debit)
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      Tunjukkan tiket ini kepada barista/kasir saat memesan.
                    </p>
                  </div>
                </div>

                {/* Cashier Footer Actions */}
                <div className="p-4 sm:p-5 border-t border-zinc-100 bg-white space-y-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowFinishConfirm(true)}
                    className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 px-4 rounded-2xl text-xs sm:text-sm font-bold transition-all shadow-md active:scale-98"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Selesai (Sudah Dipesan di Kasir)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsCashierMode(false)}
                    className="w-full flex items-center justify-center gap-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 py-2.5 px-4 rounded-2xl text-xs sm:text-sm font-semibold transition-all active:scale-98"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Ubah / Tambah Pesanan</span>
                  </button>
                </div>
              </>
            ) : (
              <>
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
                        onClick={handleContinueOrdering}
                        className="mt-2 text-xs font-bold text-mene-orange hover:underline inline-flex items-center gap-1"
                      >
                        <span>Jelajahi Menu Sekarang</span>
                        <span>→</span>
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
                            <BlurImage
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
                                  className={`text-[10px] font-bold px-1.5 py-0.2 rounded-md ${item.temperature === "Hot"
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
                    <div className="flex items-center justify-between pb-1">
                      <div>
                        <span className="text-[11px] text-zinc-400 font-medium block">
                          Total Estimasi ({totalQuantity} item)
                        </span>
                        <span className="text-xl sm:text-2xl font-black text-mene-dark font-display">
                          {formatRupiah(totalPrice)}
                        </span>
                      </div>
                      {tableNumber && (
                        <div className="text-right">
                          <span className="text-[10px] text-zinc-400 font-medium block">Nomor Meja</span>
                          <span className="text-xs font-black text-mene-orange bg-orange-100/80 border border-orange-200 px-2.5 py-1 rounded-lg inline-block">
                            Meja {tableNumber}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsCashierMode(true)}
                        className="w-full flex items-center justify-center gap-2 bg-zinc-900 hover:bg-black text-white py-3.5 px-4 rounded-2xl text-xs sm:text-sm font-bold transition-all shadow-md active:scale-98"
                      >
                        <Utensils className="w-4 h-4 text-mene-orange shrink-0" />
                        <span>Tunjukkan di Kasir</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleContinueOrdering}
                        className="w-full flex items-center justify-center gap-1.5 bg-orange-50 hover:bg-orange-100 text-mene-orange border border-orange-200/90 py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold transition-all active:scale-98 text-center"
                      >
                        <Plus className="w-4 h-4 shrink-0" />
                        <span>Tambah Pesanan Lain</span>
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Confirmation Popup: Sudahi Pesanan */}
      {showFinishConfirm && (
        <div
          onClick={() => setShowFinishConfirm(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4 border border-zinc-100 text-center animate-in zoom-in-95 duration-150"
          >
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <h4 className="font-display font-extrabold text-lg text-zinc-900">
                Sudahi Pesanan Ini?
              </h4>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Pastikan semua pesanan sudah selesai dicatat dan diproses oleh kasir. Daftar pesanan di perangkat ini akan dikosongkan.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowFinishConfirm(false)}
                className="py-3 px-4 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700 text-xs sm:text-sm font-bold transition-all active:scale-95"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  setShowFinishConfirm(false);
                  setIsCashierMode(false);
                  setIsCartOpen(false);
                }}
                className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95"
              >
                Ya, Sudahi
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
