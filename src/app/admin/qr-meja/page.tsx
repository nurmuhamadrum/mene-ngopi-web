"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import QRCode from "qrcode";
import {
  Printer,
  Plus,
  QrCode,
  Download,
  ExternalLink,
  Sparkles,
  Info,
} from "lucide-react";
import { getTables, addTable } from "@/lib/data/store";
import { TableInfo } from "@/lib/types";

export default function AdminTableQRPage() {
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [qrCodes, setQrCodes] = useState<Record<string, string>>({});
  const [newTableNum, setNewTableNum] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [baseUrl, setBaseUrl] = useState("https://mene-ngopi.vercel.app");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setBaseUrl(window.location.origin);
    }
  }, []);

  useEffect(() => {
    async function load() {
      const tbls = await getTables();
      setTables(tbls);
    }
    load();
  }, []);

  // Generate QR codes for all tables
  useEffect(() => {
    async function generateAll() {
      const codeMap: Record<string, string> = {};
      for (const table of tables) {
        const targetUrl = `${baseUrl}/menu?table=${table.table_number}`;
        try {
          const url = await QRCode.toDataURL(targetUrl, {
            width: 300,
            margin: 2,
            color: {
              dark: "#141416",
              light: "#ffffff",
            },
          });
          codeMap[table.table_number] = url;
        } catch (err) {
          console.error("Error generating QR:", err);
        }
      }
      setQrCodes(codeMap);
    }
    if (tables.length > 0) {
      generateAll();
    }
  }, [tables, baseUrl]);

  const handleAddTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableNum.trim()) return;
    const updated = await addTable(newTableNum.trim(), newLocation.trim());
    setTables([...updated]);
    setNewTableNum("");
    setNewLocation("");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Top Header - Hidden on Print */}
      <div className="print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-white">
            Generator & Cetak QR Barcode Meja
          </h1>
          <p className="text-xs text-zinc-400">
            Tiap barcode akan mengarahkan kamera pelanggan ke menu digital meja tersebut.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow active:scale-95"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Semua Kartu Meja (PDF / Print)</span>
          </button>
        </div>
      </div>

      {/* Settings & Add Table Bar - Hidden on Print */}
      <div className="print:hidden bg-zinc-950 p-5 rounded-3xl border border-zinc-800 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-zinc-400 text-xs font-semibold mb-1">
              Base URL Website Target
            </label>
            <input
              type="text"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white focus:outline-none focus:border-mene-orange"
            />
            <span className="text-[10px] text-zinc-500 mt-1 block">
              Contoh redirect scan: {baseUrl}/menu?table=01
            </span>
          </div>

          <form onSubmit={handleAddTable} className="space-y-2">
            <label className="block text-zinc-400 text-xs font-semibold">
              Tambah Meja Baru
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="No Meja (cth: 21)"
                value={newTableNum}
                onChange={(e) => setNewTableNum(e.target.value)}
                className="w-28 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white"
              />
              <input
                type="text"
                placeholder="Area (cth: Outdoor Lt. 2)"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                className="flex-1 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-xs text-white"
              />
              <button
                type="submit"
                className="bg-zinc-800 hover:bg-mene-orange text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors"
              >
                + Tambah
              </button>
            </div>
          </form>
        </div>

        <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-2 text-xs text-amber-300">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>Tips Cetak:</strong> Klik tombol &ldquo;Cetak Semua Kartu Meja&rdquo; di atas untuk mencetak atau menyimpan dalam bentuk PDF ukuran kertas A4. Setiap kartu meja telah didesain rapi dengan format kartu akrilik meja.
          </span>
        </div>
      </div>

      {/* Grid of Printable Table Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 print:grid-cols-2 print:gap-4 print:text-black">
        {tables.map((table) => {
          const qrDataUrl = qrCodes[table.table_number];
          const targetUrl = `${baseUrl}/menu?table=${table.table_number}`;

          return (
            <div
              key={table.id}
              className="bg-white text-zinc-900 rounded-3xl p-6 border-2 border-zinc-200 shadow-md flex flex-col items-center justify-between text-center relative overflow-hidden group print:shadow-none print:border-zinc-400 print:break-inside-avoid"
            >
              {/* Card Header with Mene Logo */}
              <div className="space-y-1">
                <div className="relative w-12 h-12 mx-auto">
                  <Image
                    src="/images/logo-icon.png"
                    alt="mene"
                    fill
                    className="object-contain"
                  />
                </div>
                <h3 className="font-extrabold text-2xl font-display tracking-tight text-mene-dark">
                  mene<span className="text-mene-orange">.</span>
                </h3>
                <p className="text-[10px] uppercase font-bold tracking-widest text-mene-orange">
                  Coffee • Steak • Noodle
                </p>
              </div>

              {/* QR Code Container */}
              <div className="my-5 p-3 rounded-2xl bg-white border border-zinc-200 shadow-inner">
                {qrDataUrl ? (
                  <div className="relative w-44 h-44">
                    <Image
                      src={qrDataUrl}
                      alt={`QR Meja ${table.table_number}`}
                      fill
                      className="object-contain"
                    />
                  </div>
                ) : (
                  <div className="w-44 h-44 bg-zinc-100 flex items-center justify-center text-xs text-zinc-400">
                    Membuat QR...
                  </div>
                )}
              </div>

              {/* Table Number & Call to Action */}
              <div className="space-y-2 w-full">
                <div className="bg-mene-dark text-white py-2 px-4 rounded-xl">
                  <span className="text-[10px] uppercase tracking-wider text-zinc-400 block font-semibold">
                    Nomor Meja
                  </span>
                  <span className="text-2xl font-black font-display text-white">
                    MEJA {table.table_number}
                  </span>
                </div>

                <p className="text-[11px] text-zinc-600 leading-snug font-medium pt-1">
                  Arahkan kamera HP ke barcode untuk melihat menu digital & pilih pesanan.
                </p>

                {table.location && (
                  <span className="inline-block text-[10px] text-zinc-400 font-medium">
                    {table.location}
                  </span>
                )}
              </div>

              {/* Test Link Button - Hidden on Print */}
              <div className="print:hidden pt-4 mt-3 border-t border-zinc-100 w-full flex items-center justify-between text-xs">
                <a
                  href={targetUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-mene-orange hover:underline font-semibold flex items-center gap-1"
                >
                  <span>Coba Buka</span>
                  <ExternalLink className="w-3 h-3" />
                </a>

                {qrDataUrl && (
                  <a
                    href={qrDataUrl}
                    download={`QR-Mene-Meja-${table.table_number}.png`}
                    className="text-zinc-500 hover:text-zinc-800 flex items-center gap-1"
                    title="Download PNG"
                  >
                    <Download className="w-3 h-3" />
                    <span>PNG</span>
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

