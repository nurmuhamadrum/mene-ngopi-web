"use client";

import { useState } from "react";
import { OrderItem } from "@/lib/types";
import { formatRupiah } from "@/lib/utils";
import {
  ShoppingBag,
  Trash2,
  X,
  Share2,
  CheckCircle2,
  Receipt,
  Utensils,
  ArrowRight,
  MessageCircle,
} from "lucide-react";

interface CartDrawerProps {
  items: OrderItem[];
  tableNumber: string | null;
  onUpdateQuantity: (id: string, qty: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onChangeTable: (table: string) => void;
}

export default function CartDrawer({
  items,
  tableNumber,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onChangeTable,
}: CartDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditingTable, setIsEditingTable] = useState(false);
  const [tempTable, setTempTable] = useState(tableNumber || "");

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.subtotal, 0);

  if (items.length === 0) return null;

  const handleSaveTable = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempTable.trim()) {
      onChangeTable(tempTable.trim());
      setIsEditingTable(false);
    }
  };

  const generateWhatsAppMessage = () => {
    let text = `*HALO MENE NGOPI - DRAFT PESANAN*\n`;
    text += `📍 *Nomor Meja*: ${tableNumber || "Belum dipilih"}\n`;
    text += `📅 *Waktu*: ${new Date().toLocaleTimeString("id-ID")}\n\n`;
    text += `*DAFTAR PESANAN:*\n`;

    items.forEach((item, idx) => {
      text += `${idx + 1}. *${item.menuItem.name}* (${item.quantity}x)\n`;
      if (item.temperature) text += `   • Temperatur: ${item.temperature}\n`;
      if (item.addons && item.addons.length > 0) {
        text += `   • Topping: ${item.addons.map((a) => a.name).join(", ")}\n`;
      }
      if (item.notes) text += `   • Catatan: "${item.notes}"\n`;
      text += `   • Subtotal: ${formatRupiah(item.subtotal)}\n`;
    });

    text += `\n*TOTAL ESTIMASI: ${formatRupiah(totalPrice)}*\n\n`;
    text += `_Saya ingin konfirmasi pesanan ini di kasir. Terima kasih!_`;

    return `https://wa.me/6281234567890?text=${encodeURIComponent(text)}`;
  };

  return (
    <>
      {/* Floating Bottom Bar */}
      <div className="fixed bottom-4 left-4 right-4 z-40 max-w-xl mx-auto animate-in slide-in-from-bottom duration-300">
        <div
          onClick={() => setIsOpen(true)}
          className="bg-mene-dark text-white p-3.5 px-5 rounded-2xl shadow-2xl flex items-center justify-between cursor-pointer hover:bg-zinc-900 border border-zinc-700/60 active:scale-98 transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="relative bg-mene-orange text-white p-2.5 rounded-xl shadow">
              <ShoppingBag className="w-5 h-5" />
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-mene-dark">
                {totalItems}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-zinc-300">
                  {tableNumber ? `Meja #${tableNumber}` : "Pilih Meja"}
                </span>
                <span className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full">
                  {totalItems} Menu
                </span>
              </div>
              <span className="text-base font-extrabold text-mene-orange font-display">
                {formatRupiah(totalPrice)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm font-bold text-white bg-zinc-800/80 px-4 py-2 rounded-xl">
            <span>Buka Order Slip</span>
            <ArrowRight className="w-4 h-4 text-mene-orange" />
          </div>
        </div>
      </div>

      {/* Slip Drawer Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
            {/* Header */}
            <div className="p-5 border-b border-zinc-100 flex items-center justify-between bg-zinc-50">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-mene-orange/10 text-mene-orange flex items-center justify-center">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-zinc-900 font-display text-lg">
                    Ringkasan Draft Pesanan
                  </h3>
                  <p className="text-xs text-zinc-500">Tunjukkan layar ini ke kasir</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-full hover:bg-zinc-200 text-zinc-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Table Number Badge */}
            <div className="px-5 py-3 bg-amber-50/70 border-b border-amber-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Posisi Meja:
                </span>
                {isEditingTable ? (
                  <form onSubmit={handleSaveTable} className="flex items-center gap-1">
                    <input
                      type="text"
                      value={tempTable}
                      onChange={(e) => setTempTable(e.target.value)}
                      placeholder="Contoh: 05"
                      className="w-16 px-2 py-0.5 text-xs font-bold border border-amber-300 rounded focus:outline-none"
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="text-xs bg-amber-600 text-white px-2 py-0.5 rounded font-bold"
                    >
                      Simpan
                    </button>
                  </form>
                ) : (
                  <span className="text-xs font-extrabold text-amber-900 bg-amber-200/80 px-2.5 py-0.5 rounded-full">
                    {tableNumber ? `Meja ${tableNumber}` : "Belum Diatur"}
                  </span>
                )}
              </div>
              {!isEditingTable && (
                <button
                  type="button"
                  onClick={() => setIsEditingTable(true)}
                  className="text-xs text-amber-700 underline font-semibold hover:text-amber-900"
                >
                  Ubah Meja
                </button>
              )}
            </div>

            {/* Items List */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl border border-zinc-100 bg-zinc-50/50 flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-bold text-zinc-900 text-sm">
                        {item.menuItem.name}
                      </h4>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 mt-0.5">
                        {item.temperature && (
                          <span className="font-medium text-sky-600 bg-sky-50 px-2 py-0.5 rounded-md">
                            {item.temperature}
                          </span>
                        )}
                        {item.addons && item.addons.length > 0 && (
                          <span className="text-zinc-600">
                            + {item.addons.map((a) => a.name).join(", ")}
                          </span>
                        )}
                      </div>
                      {item.notes && (
                        <p className="text-xs text-amber-700 italic mt-1 bg-amber-50/60 px-2 py-1 rounded">
                          Catatan: &ldquo;{item.notes}&rdquo;
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      className="text-zinc-400 hover:text-red-500 p-1 transition-colors"
                      title="Hapus"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Quantity & Subtotal */}
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-200/60 text-xs">
                    <div className="flex items-center gap-2 border border-zinc-200 rounded-full px-2 py-0.5 bg-white">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                        className="text-zinc-600 hover:text-zinc-900 px-1 font-bold"
                      >
                        -
                      </button>
                      <span className="font-bold text-zinc-800">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                        className="text-zinc-600 hover:text-zinc-900 px-1 font-bold"
                      >
                        +
                      </button>
                    </div>

                    <span className="font-bold text-zinc-900 font-display text-sm">
                      {formatRupiah(item.subtotal)}
                    </span>
                  </div>
                </div>
              ))}

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs text-zinc-400 hover:text-red-500 transition-colors inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Kosongkan Seluruh Catatan</span>
                </button>
              </div>
            </div>

            {/* Instruction Notice */}
            <div className="p-4 bg-orange-50 border-t border-orange-100 flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-mene-orange shrink-0 mt-0.5" />
              <p className="text-xs text-orange-950 leading-relaxed">
                <strong>Cara Memesan:</strong> Bawa smartphone Anda ke kasir dan tunjukkan draft pesanan ini. Kasir akan menginput menu ke POS dan memproses pembayaran (Tunai, QRIS, Debit).
              </p>
            </div>

            {/* Footer Summary & WhatsApp Option */}
            <div className="p-5 border-t border-zinc-100 bg-white space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-zinc-600">Total Perkiraan</span>
                <span className="text-2xl font-extrabold text-mene-dark font-display">
                  {formatRupiah(totalPrice)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="w-full py-3 px-4 rounded-xl font-bold text-zinc-700 bg-zinc-100 hover:bg-zinc-200 text-sm transition-colors"
                >
                  Tutup & Tambah Lagi
                </button>

                <a
                  href={generateWhatsAppMessage()}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 px-4 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-700 text-sm transition-colors flex items-center justify-center gap-1.5 shadow"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Kirim ke WA Kasir</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

