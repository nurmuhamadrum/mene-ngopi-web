"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  UtensilsCrossed,
  BookOpen,
  QrCode,
  CheckCircle2,
  AlertCircle,
  Plus,
  ArrowRight,
  TrendingUp,
  Database,
  ExternalLink,
} from "lucide-react";
import {
  getMenuItems,
  getArticles,
  toggleMenuItemAvailability,
} from "@/lib/data/store";
import { MenuItem, Article } from "@/lib/types";
import { formatRupiah } from "@/lib/utils";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export default function AdminDashboardPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [isSupabase, setIsSupabase] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      setLoading(true);
      const [items, arts] = await Promise.all([
        getMenuItems(),
        getArticles(),
      ]);
      setMenuItems(items);
      setArticles(arts);
      setIsSupabase(isSupabaseConfigured());
      setLoading(false);
    }
    loadStats();
  }, []);

  const handleToggle = async (id: string, current: boolean) => {
    await toggleMenuItemAvailability(id, !current);
    setMenuItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, is_available: !current } : i))
    );
  };

  const totalAvailable = menuItems.filter((i) => i.is_available).length;
  const totalSoldOut = menuItems.filter((i) => !i.is_available).length;
  const bestSellers = menuItems.filter((i) => i.is_bestseller);

  return (
    <div className="space-y-8 max-w-7xl">
      {/* Top Welcome & System Status Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-zinc-200/80 shadow-sm">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-zinc-900">
            Halo, Admin Mene Ngopi! 👋
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Kelola katalog menu, update stok habis/tersedia, tulis artikel SEO, dan unduh barcode meja cafe.
          </p>
        </div>

        {/* Database Status indicator */}
        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border ${
              isSupabase
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-700 border-amber-200"
            }`}
          >
            <Database className="w-4 h-4 text-emerald-600" />
            <span>
              {isSupabase
                ? "Supabase Connected (Live Database)"
                : "Local Storage Mode"}
            </span>
          </div>

          <Link
            href="/menu"
            target="_blank"
            className="flex items-center gap-1.5 bg-mene-orange hover:bg-mene-orange-dark text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Buka Web Menu</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Menu */}
        <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-bold uppercase tracking-wider">
              Total Menu
            </span>
            <div className="p-2 bg-orange-100 text-mene-orange rounded-xl">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-zinc-900 font-display">
            {menuItems.length}
          </div>
          <p className="text-xs text-zinc-500">
            <span className="text-emerald-600 font-bold">{totalAvailable} Tersedia</span> •{" "}
            <span className="text-red-500 font-bold">{totalSoldOut} Habis</span>
          </p>
        </div>

        {/* Best Sellers */}
        <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-bold uppercase tracking-wider">
              Menu Best Seller
            </span>
            <div className="p-2 bg-amber-100 text-amber-600 rounded-xl">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-zinc-900 font-display">
            {bestSellers.length}
          </div>
          <p className="text-xs text-zinc-500">Menu unggulan meja customer</p>
        </div>

        {/* Total Articles */}
        <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-bold uppercase tracking-wider">
              Artikel SEO Terbit
            </span>
            <div className="p-2 bg-sky-100 text-sky-600 rounded-xl">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-zinc-900 font-display">
            {articles.length}
          </div>
          <p className="text-xs text-zinc-500">Mendongkrak traffic organik Google</p>
        </div>

        {/* Universal Table QR */}
        <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-bold uppercase tracking-wider">
              Barcode Meja
            </span>
            <div className="p-2 bg-emerald-100 text-emerald-600 rounded-xl">
              <QrCode className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-zinc-900 font-display">
            1 QR Universal
          </div>
          <p className="text-xs text-zinc-500">Siap cetak untuk semua meja</p>
        </div>
      </div>

      {/* Quick Stock Toggle Management */}
      <div className="bg-white rounded-3xl border border-zinc-200/80 p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 font-display">
              Kontrol Ketersediaan Stok Cepat (Quick Stock Toggle)
            </h2>
            <p className="text-xs text-zinc-500">
              Ubah ketersediaan menu secara langsung dalam 1 klik saat bahan baku habis di bar/dapur.
            </p>
          </div>
          <Link
            href="/admin/menu"
            className="text-xs font-bold text-mene-orange hover:underline flex items-center gap-1"
          >
            <span>Buka Manajemen Menu Lengkap</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 text-zinc-600 uppercase font-bold border-b border-zinc-200">
              <tr>
                <th className="py-3.5 px-4 rounded-l-xl">Nama Menu</th>
                <th className="py-3.5 px-4">Kategori</th>
                <th className="py-3.5 px-4">Harga</th>
                <th className="py-3.5 px-4">Status Sekarang</th>
                <th className="py-3.5 px-4 rounded-r-xl text-right">Aksi Cepat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {menuItems.slice(0, 8).map((item) => (
                <tr key={item.id} className="hover:bg-zinc-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-zinc-900">
                    {item.name}
                    {item.is_bestseller && (
                      <span className="ml-2 text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">
                        Best Seller
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-zinc-500">{item.category_name}</td>
                  <td className="py-3.5 px-4 font-bold text-zinc-800 font-display">
                    {formatRupiah(item.price)}
                  </td>
                  <td className="py-3.5 px-4">
                    {item.is_available ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full font-bold">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Tersedia</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-700 bg-red-50 border border-red-200 px-2.5 py-1 rounded-full font-bold">
                        <AlertCircle className="w-3 h-3 text-red-600" />
                        <span>Habis (Sold Out)</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleToggle(item.id, item.is_available)}
                      className={`text-xs px-3.5 py-1.5 rounded-xl font-bold transition-all border ${
                        item.is_available
                          ? "bg-white hover:bg-red-50 text-red-600 border-red-200"
                          : "bg-white hover:bg-emerald-50 text-emerald-600 border-emerald-200"
                      }`}
                    >
                      {item.is_available ? "Set Habis" : "Set Tersedia"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/admin/menu"
          className="bg-white p-6 rounded-3xl border border-zinc-200/80 shadow-sm hover:shadow-md hover:border-mene-orange/60 transition-all group flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-mene-orange flex items-center justify-center">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-zinc-900 text-base font-display">
              Kelola Katalog Menu
            </h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Tambah item baru, sesuaikan harga Hot/Ice, foto menu, dan deskripsi rasa.
            </p>
          </div>
          <div className="mt-4 pt-4 border-t border-zinc-100 text-xs font-bold text-mene-orange flex items-center gap-1 group-hover:underline">
            <span>Buka Menu Management</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>

        <Link
          href="/admin/artikel"
          className="bg-white p-6 rounded-3xl border border-zinc-200/80 shadow-sm hover:shadow-md hover:border-mene-orange/60 transition-all group flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-zinc-900 text-base font-display">
              Tulis Artikel & SEO Blog
            </h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Buat artikel edukasi kopi dan kuliner bergaya Fore Coffee untuk menarik pengunjung dari Google.
            </p>
          </div>
          <div className="mt-4 pt-4 border-t border-zinc-100 text-xs font-bold text-mene-orange flex items-center gap-1 group-hover:underline">
            <span>Buka Article CMS</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>

        <Link
          href="/admin/qr-meja"
          className="bg-white p-6 rounded-3xl border border-zinc-200/80 shadow-sm hover:shadow-md hover:border-mene-orange/60 transition-all group flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-zinc-900 text-base font-display">
              Cetak Barcode Meja
            </h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Download kartu barcode akrilik meja siap print untuk dipasang di meja customer.
            </p>
          </div>
          <div className="mt-4 pt-4 border-t border-zinc-100 text-xs font-bold text-mene-orange flex items-center gap-1 group-hover:underline">
            <span>Download & Cetak Barcode</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>
      </div>
    </div>
  );
}
