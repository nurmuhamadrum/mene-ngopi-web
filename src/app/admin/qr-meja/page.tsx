"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import QRCode from "qrcode";
import {
  Printer,
  Download,
  ExternalLink,
  Sparkles,
  Info,
  CheckCircle2,
  Copy,
  QrCode,
  Utensils,
} from "lucide-react";
import { getCafeSettings } from "@/lib/data/store";
import { CafeSettings } from "@/lib/types";
import { BrandName } from "@/components/BrandName";
import { toast } from "@/components/Toast";
import { SITE_URL } from "@/lib/seo";

export default function AdminTableQRPage() {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [baseUrl, setBaseUrl] = useState<string>(SITE_URL);
  const [copied, setCopied] = useState(false);
  const [settings, setSettings] = useState<CafeSettings | null>(null);

  useEffect(() => {
    getCafeSettings().then(setSettings);

    const handleUpdate = (e?: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent?.detail) {
        setSettings(customEvent.detail);
      } else {
        getCafeSettings().then(setSettings);
      }
    };
    window.addEventListener("mene_settings_updated", handleUpdate);
    return () => window.removeEventListener("mene_settings_updated", handleUpdate);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setBaseUrl(window.location.origin);
    }
  }, []);

  const targetMenuUrl = `${baseUrl}/menu`;

  useEffect(() => {
    async function generateQR() {
      try {
        const url = await QRCode.toDataURL(targetMenuUrl, {
          width: 600,
          margin: 2,
          color: {
            dark: "#141416",
            light: "#ffffff",
          },
        });
        setQrDataUrl(url);
      } catch (err) {
        console.error("Gagal generate QR Code:", err);
      }
    }
    generateQR();
  }, [targetMenuUrl]);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(targetMenuUrl);
    setCopied(true);
    toast.success("Tautan menu digital meja berhasil disalin!", "Link Tersalin");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl print:space-y-0 print:max-w-none print:w-full print:m-0 print:p-0">
      {/* Top Header - Hidden on Print */}
      <div className="print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-display text-zinc-900">
            QR Barcode Menu Meja (Universal)
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Satu barcode standar untuk dipasang di seluruh meja customer. Pelanggan scan untuk membuka menu dan antri ke kasir.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center justify-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow active:scale-95 w-full sm:w-auto"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Kartu Akrilik (Print/PDF)</span>
          </button>
        </div>
      </div>

      {/* Control Configuration - Hidden on Print */}
      <div className="print:hidden bg-white p-6 rounded-3xl border border-zinc-200/80 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <label className="block text-zinc-700 text-xs font-semibold mb-1">
              Target URL Menu Website
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={targetMenuUrl}
                readOnly
                className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-xs text-zinc-800 font-mono"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-colors"
              >
                {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Tersalin!" : "Salin"}</span>
              </button>
            </div>
            <p className="text-[11px] text-zinc-400 mt-1">
              URL otomatis menyesuaikan domain ketika website di-deploy ke Vercel.
            </p>
          </div>

          <div className="p-4 bg-orange-50 border border-orange-200/80 rounded-2xl flex items-start gap-3 text-xs text-orange-950">
            <Info className="w-5 h-5 text-mene-orange shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-orange-900">1 QR Code untuk Semua Meja</p>
              <p className="text-zinc-600 leading-relaxed mt-0.5">
                Cetak kartu di bawah ini dalam jumlah sesuai meja di cafe Anda (misal 15-20 lembar), lalu letakkan di tent card akrilik meja.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Printable Card Preview / Print Container */}
      <div className="flex justify-center print:flex print:items-center print:justify-center print:w-full print:m-0 print:p-0">
        <div className="bg-white border-2 border-zinc-300 rounded-3xl p-8 sm:p-10 shadow-xl max-w-sm w-full flex flex-col items-center text-center relative overflow-hidden print:border-2 print:border-zinc-800 print:shadow-none print:w-[360px] print:mx-auto print:my-0 print:p-8 print:rounded-3xl">
          {/* Header Brand */}
          <div className="space-y-1.5">
            <div className="relative w-16 h-16 mx-auto">
              <Image
                src="/images/logo-icon.png"
                alt="mene ngopi logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            <div className="flex justify-center pt-1">
              <BrandName name={settings?.name || "mene."} imageClassName="h-8 mx-auto" />
            </div>
            <p className="text-[11px] uppercase font-bold tracking-widest text-mene-orange">
              {settings?.tagline || "Coffee • Steak • Noodle"}
            </p>
          </div>

          {/* Decorative Divider */}
          <div className="w-16 h-1 bg-mene-orange rounded-full my-4" />

          {/* Headline Instruction */}
          <div className="space-y-1 mb-4">
            <h3 className="text-base font-extrabold text-zinc-900 font-display">
              SCAN UNTUK MELIHAT MENU
            </h3>
            <p className="text-xs text-zinc-500 max-w-[260px] mx-auto leading-relaxed">
              Buka kamera HP Anda & arahkan ke barcode ini untuk melihat katalog menu lengkap.
            </p>
          </div>

          {/* QR Code Container */}
          <div className="p-4 rounded-3xl bg-white border-2 border-zinc-200/90 shadow-inner my-2">
            {qrDataUrl ? (
              <div className="relative w-56 h-56">
                <Image
                  src={qrDataUrl}
                  alt="QR Code Menu Mene Ngopi"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            ) : (
              <div className="w-56 h-56 bg-zinc-100 rounded-2xl flex flex-col items-center justify-center gap-2 text-xs text-zinc-400 animate-pulse">
                <QrCode className="w-8 h-8 text-zinc-300 animate-bounce" />
                <span>Membuat QR Code...</span>
              </div>
            )}
          </div>

          {/* Bottom Cashier Notice */}
          <div className="mt-5 pt-4 border-t border-zinc-200/80 w-full space-y-2">
            <div className="bg-mene-dark text-white py-2 px-3 rounded-xl flex items-center justify-center gap-2">
              <Utensils className="w-4 h-4 text-mene-orange shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider">
                Pemesanan Langsung di Kasir
              </span>
            </div>
            <p className="text-[10px] text-zinc-400 font-medium">
              Free High-Speed Wi-Fi • Indoor AC & Outdoor Area
            </p>
          </div>

          {/* Action Links - Hidden on Print */}
          <div className="print:hidden pt-6 mt-4 border-t border-zinc-100 w-full flex items-center justify-between text-xs">
            <a
              href={targetMenuUrl}
              target="_blank"
              rel="noreferrer"
              className="text-mene-orange hover:underline font-semibold flex items-center gap-1"
            >
              <span>Uji Buka Menu</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            {qrDataUrl && (
              <a
                href={qrDataUrl}
                download="QR-Code-Menu-Mene-Ngopi.png"
                className="inline-flex items-center gap-1 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 px-3 py-1.5 rounded-lg font-bold transition-colors"
                title="Download Gambar QR PNG"
              >
                <Download className="w-3.5 h-3.5 text-mene-orange" />
                <span>Unduh PNG</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
