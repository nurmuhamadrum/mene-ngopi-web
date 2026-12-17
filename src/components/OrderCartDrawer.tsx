"use client";

import { useState } from "react";
import BlurImage from "@/components/BlurImage";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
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

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      {/* Floating Monochrome Pill Trigger with Spring Entrance */}
      <AnimatePresence>
        {!isCartOpen && (totalQuantity > 0 || pathname === "/menu") && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="fixed right-4 bottom-4 sm:right-6 sm:bottom-6 z-40"
          >
            <motion.button
              type="button"
              onClick={() => {
                setIsCashierMode(false);
                setIsCartOpen(true);
              }}
              whileHover={{ y: -2, scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              aria-label={
                totalQuantity > 0
                  ? `Buka pesanan (${totalQuantity} item)`
                  : "Buka daftar pesanan"
              }
              className="inline-flex items-center gap-2.5 h-11 px-4 rounded-full bg-primary text-on-primary border border-primary-hover/30 font-ui text-sm font-medium transition-colors hover:bg-primary-hover"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              {totalQuantity > 0 ? (
                <>
                  <motion.span
                    key={totalQuantity}
                    initial={{ scale: 0.75 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 520, damping: 22 }}
                  >
                    {totalQuantity} item
                  </motion.span>
                  <span className="text-white/35">·</span>
                  <span className="font-mono text-xs">{formatRupiah(totalPrice)}</span>
                </>
              ) : (
                <span>Pesanan</span>
              )}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cart Modal / Drawer with AnimatePresence Spring */}
      <AnimatePresence>
        {isCartOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 36, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 28, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-surface border border-hairline w-full max-w-lg rounded-t-xl sm:rounded-xl overflow-hidden max-h-[92vh] flex flex-col"
            >
              <AnimatePresence mode="wait" initial={false}>
                {isCashierMode ? (
                  <motion.div
                    key="cashier-mode"
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col max-h-[92vh]"
                  >
                    {/* Cashier View Header */}
                    <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-primary text-on-primary shrink-0">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setIsCashierMode(false)}
                          className="w-8 h-8 rounded-sm bg-white/10 hover:bg-white/20 text-on-primary flex items-center justify-center transition-colors"
                          aria-label="Kembali ke keranjang"
                        >
                          <ArrowLeft className="w-4 h-4" />
                        </button>
                        <div>
                          <h3 className="font-semibold text-sm sm:text-base text-on-primary">
                            Tiket Pesanan Kasir
                          </h3>
                          <p className="text-xs text-white/65">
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
                        className="w-8 h-8 rounded-sm text-white/70 hover:text-on-primary hover:bg-white/10 flex items-center justify-center transition-colors"
                        aria-label="Tutup tiket"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Cashier Ticket Content */}
                    <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1 bg-canvas">
                      <div className="bg-surface border border-dashed border-input-border rounded-lg p-4 text-center">
                        <span className="text-[11px] uppercase font-medium text-ink-muted tracking-wider block mb-1">
                          Pesanan Meja
                        </span>
                        <div className="font-mono text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
                          {tableNumber ? `MEJA ${tableNumber}` : "MEJA: -"}
                        </div>
                        {customerName ? (
                          <div className="text-xs text-ink-muted mt-1">
                            Atas Nama:{" "}
                            <span className="text-ink font-medium">{customerName}</span>
                          </div>
                        ) : (
                          <div className="text-xs text-ink-muted mt-1">
                            Konfirmasi nomor meja atau nama pemesan ke kasir
                          </div>
                        )}
                      </div>

                      {/* Receipt Items List */}
                      <div className="bg-surface rounded-lg border border-hairline p-4 space-y-3">
                        <div className="flex items-center justify-between border-b border-hairline pb-2 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                          <span>Daftar Menu ({totalQuantity} item)</span>
                          <span>Subtotal</span>
                        </div>

                        <div className="space-y-3">
                          {items.map((item, idx) => (
                            <div
                              key={`${item.id}-${idx}`}
                              className="flex items-start justify-between gap-3 text-xs sm:text-sm"
                            >
                              <div className="min-w-0 space-y-0.5">
                                <div className="flex items-baseline gap-2 flex-wrap">
                                  <span className="font-mono text-xs font-medium text-ink bg-surface-muted px-1.5 py-0.5 rounded-xs">
                                    {item.quantity}x
                                  </span>
                                  <span className="font-medium text-ink">
                                    {item.menuItem.name}
                                  </span>
                                  {item.temperature && (
                                    <span className="v0-badge">{item.temperature}</span>
                                  )}
                                </div>
                                {item.notes && (
                                  <p className="text-xs text-ink-muted italic pl-7">
                                    Catatan: &ldquo;{item.notes}&rdquo;
                                  </p>
                                )}
                              </div>

                              <span className="font-medium text-ink whitespace-nowrap shrink-0">
                                {formatRupiah(item.subtotal)}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="border-t border-dashed border-hairline pt-3 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="font-medium text-xs sm:text-sm text-ink block">
                                Total Estimasi
                              </span>
                              <span className="text-[11px] text-ink-muted block">
                                Belum termasuk pajak restoran
                              </span>
                            </div>
                            <span className="text-xl sm:text-2xl font-semibold text-ink tracking-[-0.02em]">
                              {formatRupiah(totalPrice)}
                            </span>
                          </div>

                          <div className="p-3 rounded-md bg-canvas border border-hairline text-xs text-ink-muted leading-relaxed flex items-start gap-2 text-left">
                            <AlertCircle className="w-4 h-4 text-ink shrink-0 mt-0.5" />
                            <span>
                              <strong className="font-medium text-ink">
                                Catatan Kasir:
                              </strong>{" "}
                              Total di atas merupakan estimasi awal dan dapat berbeda di kasir karena pajak restoran (PB1).
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="p-3 bg-surface border border-hairline rounded-md text-center text-xs text-ink-muted space-y-0.5">
                        <p className="font-medium text-ink">
                          Pembayaran di kasir (Tunai / QRIS / Debit)
                        </p>
                        <p>Tunjukkan tiket ini kepada barista atau kasir saat memesan.</p>
                      </div>
                    </div>

                    {/* Cashier Footer Actions */}
                    <div className="p-4 sm:p-5 border-t border-hairline bg-surface space-y-2 shrink-0">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setShowFinishConfirm(true)}
                        className="v0-btn-pill-primary w-full gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Selesai (Sudah Dipesan di Kasir)</span>
                      </motion.button>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setIsCashierMode(false)}
                        className="v0-btn-pill-outline w-full gap-1.5"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Ubah / Tambah Pesanan</span>
                      </motion.button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="cart-mode"
                    initial={{ opacity: 0, x: -18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 18 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col max-h-[92vh]"
                  >
                    {/* Cart Header */}
                    <div className="p-4 sm:p-5 border-b border-hairline flex items-center justify-between bg-canvas shrink-0">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-md bg-surface border border-hairline text-ink flex items-center justify-center">
                          <ShoppingBag className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-base text-ink tracking-[-0.02em]">
                            Daftar Pesanan Meja
                          </h3>
                          <p className="text-xs text-ink-muted">
                            Tunjukkan daftar ini kepada kasir saat memesan
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {items.length > 0 && (
                          <button
                            type="button"
                            onClick={clearCart}
                            className="text-xs font-medium text-ink-muted hover:text-ink px-2 py-1 rounded-sm hover:bg-surface-muted transition-colors"
                          >
                            Kosongkan
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setIsCartOpen(false)}
                          className="w-8 h-8 rounded-sm border border-hairline bg-surface text-ink-muted hover:text-ink flex items-center justify-center transition-colors"
                          aria-label="Tutup daftar pesanan"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Table Number & Customer Name Inputs */}
                    <div className="p-4 bg-surface border-b border-hairline grid grid-cols-2 gap-3 text-xs shrink-0">
                      <div>
                        <label className="block text-ink-muted font-medium mb-1">
                          Nomor Meja *
                        </label>
                        <input
                          type="text"
                          placeholder="Contoh: 05"
                          value={tableNumber}
                          onChange={(e) => setTableNumber(e.target.value)}
                          className="w-full px-3 py-2 bg-canvas border border-input-border rounded-md text-ink font-mono text-xs focus:outline-none focus:border-primary"
                        />
                      </div>
                      <div>
                        <label className="block text-ink-muted font-medium mb-1">
                          Atas Nama (Opsional)
                        </label>
                        <input
                          type="text"
                          placeholder="Nama pemesan"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          className="w-full px-3 py-2 bg-canvas border border-input-border rounded-md text-ink text-xs focus:outline-none focus:border-primary"
                        />
                      </div>
                    </div>

                    {/* Cart Items List */}
                    <div className="p-4 sm:p-5 overflow-y-auto space-y-2.5 flex-1 bg-canvas">
                      {items.length === 0 ? (
                        <div className="text-center py-12 space-y-3">
                          <div className="w-12 h-12 rounded-full bg-surface border border-hairline text-ink-muted flex items-center justify-center mx-auto">
                            <ShoppingBag className="w-5 h-5" />
                          </div>
                          <h4 className="font-semibold text-ink text-sm">
                            Daftar Pesanan Masih Kosong
                          </h4>
                          <p className="text-xs text-ink-muted max-w-xs mx-auto">
                            Pilih menu favorit Anda di katalog digital dan klik &ldquo;Pesan&rdquo;.
                          </p>
                          <button
                            type="button"
                            onClick={handleContinueOrdering}
                            className="v0-btn-pill-outline mt-2"
                          >
                            Jelajahi Menu Sekarang
                          </button>
                        </div>
                      ) : (
                        <AnimatePresence initial={false}>
                          {items.map((item) => (
                            <motion.div
                              key={item.id}
                              layout
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.95 }}
                              transition={{ duration: 0.18 }}
                              className="p-3 rounded-lg bg-surface border border-hairline flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="relative w-12 h-12 rounded-md overflow-hidden bg-canvas ring-1 ring-black/[0.08] shrink-0">
                                  <BlurImage
                                    src={item.menuItem.image_url}
                                    alt={item.menuItem.name}
                                    fill
                                    className="object-cover"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <h4 className="font-medium text-xs sm:text-sm text-ink truncate">
                                    {item.menuItem.name}
                                  </h4>
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    {item.temperature && (
                                      <span className="v0-badge">{item.temperature}</span>
                                    )}
                                    <span className="text-xs font-medium text-ink-muted">
                                      {formatRupiah(item.subtotal)}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <motion.button
                                  type="button"
                                  whileTap={{ scale: 0.88 }}
                                  onClick={() =>
                                    updateQuantity(item.menuItem.id, item.temperature, -1)
                                  }
                                  className="w-7 h-7 rounded-sm bg-surface border border-hairline-strong text-ink flex items-center justify-center hover:bg-surface-muted transition-colors"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </motion.button>
                                <motion.span
                                  key={item.quantity}
                                  initial={{ scale: 0.75 }}
                                  animate={{ scale: 1 }}
                                  className="font-mono text-xs font-medium text-ink w-5 text-center inline-block"
                                >
                                  {item.quantity}
                                </motion.span>
                                <motion.button
                                  type="button"
                                  whileTap={{ scale: 0.88 }}
                                  onClick={() =>
                                    updateQuantity(item.menuItem.id, item.temperature, 1)
                                  }
                                  className="w-7 h-7 rounded-sm bg-surface border border-hairline-strong text-ink flex items-center justify-center hover:bg-surface-muted transition-colors"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </motion.button>
                              </div>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      )}
                    </div>

                    {/* Cart Footer */}
                    {items.length > 0 && (
                      <div className="p-4 sm:p-5 border-t border-hairline bg-surface space-y-3 shrink-0">
                        <div className="flex items-center justify-between pb-1">
                          <div>
                            <span className="text-xs text-ink-muted block">
                              Total Estimasi ({totalQuantity} item)
                            </span>
                            <span className="text-xl sm:text-2xl font-semibold text-ink tracking-[-0.02em]">
                              {formatRupiah(totalPrice)}
                            </span>
                          </div>
                          {tableNumber && (
                            <div className="text-right">
                              <span className="text-[11px] text-ink-muted block">
                                Nomor Meja
                              </span>
                              <span className="font-mono text-xs font-medium text-ink bg-canvas border border-hairline px-2.5 py-1 rounded-xs inline-block">
                                Meja {tableNumber}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-2 pt-1">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setIsCashierMode(true)}
                            className="v0-btn-pill-primary w-full gap-2"
                          >
                            <Utensils className="w-4 h-4 shrink-0" />
                            <span>Tunjukkan di Kasir</span>
                          </motion.button>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={handleContinueOrdering}
                            className="v0-btn-pill-outline w-full gap-1.5"
                          >
                            <Plus className="w-4 h-4 shrink-0" />
                            <span>Tambah Pesanan Lain</span>
                          </motion.button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Popup with Spring Zoom */}
      <AnimatePresence>
        {showFinishConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setShowFinishConfirm(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 6 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-surface border border-hairline rounded-xl p-6 max-w-sm w-full space-y-4 text-center"
            >
              <div className="w-12 h-12 rounded-full bg-canvas border border-hairline text-ink flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>

              <div className="space-y-1.5">
                <h4 className="font-semibold text-lg text-ink tracking-[-0.02em]">
                  Sudahi Pesanan Ini?
                </h4>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Pastikan semua pesanan sudah dicatat oleh kasir. Daftar pesanan di perangkat ini akan dikosongkan.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowFinishConfirm(false)}
                  className="v0-btn-pill-outline w-full"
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
                  className="v0-btn-pill-primary w-full"
                >
                  Ya, Sudahi
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
