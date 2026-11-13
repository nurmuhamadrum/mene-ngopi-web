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
  getTables,
  toggleMenuItemAvailability,
} from "@/lib/data/store";
import { MenuItem, Article, TableInfo } from "@/lib/types";
import { formatRupiah } from "@/lib/utils";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export default function AdminDashboardPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [isSupabase, setIsSupabase] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      setLoading(true);
      const [items, arts, tbls] = await Promise.all([
        getMenuItems(),
        getArticles(),
        getTables(),
      ]);
      setMenuItems(items);
      setArticles(arts);
      setTables(tbls);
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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-950 p-6 rounded-3xl border border-zinc-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold font-display text-white">
              Halo, Admin Mene Ngopi! 👋
            </h1>
          </div>
          <p className="text-xs text-zinc-400">
            Kelola ketersediaan menu makanan & minuman, tulis artikel SEO, dan cetak barcode meja.
          </p>
        </div>

        {/* Database Status indicator */}
        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${
              isSupabase
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                : "bg-amber-500/10 text-amber-300 border-amber-500/30"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>
              {isSupabase
                ? "Supabase Connected (Live DB)"
                : "Local Storage Mode (Persisted)"}
            </span>
          </div>

          <Link
            href="/menu"
            target="_blank"
            className="flex items-center gap-1.5 bg-mene-orange hover:bg-mene-orange-dark text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Buka Web Menu</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Menu */}
        <div className="bg-zinc-950 p-5 rounded-2xl border border-zinc-800/80 space-y-2">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium uppercase tracking-wider">
              Total Menu
            </span>
            <UtensilsCrossed className="w-4 h-4 text-mene-orange" />
          </div>
          <div className="text-3xl font-extrabold text-white font-display">
            {menuItems.length}
          </div>
          <p className="text-[11px] text-zinc-500">
            {totalAvailable} Tersedia •{" "}
            <span className="text-red-400 font-semibold">
              {totalSoldOut} Habis
            </span>
          </p>
        </div>

        {/* Best Sellers */}
        <div className="bg-zinc-950 p-5 rounded-2xl border border-zinc-800/80 space-y-2">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium uppercase tracking-wider">
              Menu Best Seller
            </span>
            <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-display">
            {bestSellers.length}
          </div>
          <p className="text-[11px] text-zinc-500">Menu unggulan meja customer</p>
        </div>

        {/* Total Articles */}
        <div className="bg-zinc-950 p-5 rounded-2xl border border-zinc-800/80 space-y-2">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium uppercase tracking-wider">
              Artikel SEO Terbit
            </span>
            <BookOpen className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-display">
            {articles.length}
          </div>
          <p className="text-[11px] text-zinc-500">Mendongkrak traffic organik</p>
        </div>

        {/* Registered Tables */}
        <div className="bg-zinc-950 p-5 rounded-2xl border border-zinc-800/80 space-y-2">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium uppercase tracking-wider">
              Meja Terdaftar
            </span>
            <QrCode className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-display">
            {tables.length}
          </div>
          <p className="text-[11px] text-zinc-500">QR Code siap cetak</p>
        </div>
      </div>

      {/* Quick Stock Toggle Management */}
      <div className="bg-zinc-950 rounded-3xl border border-zinc-800 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white font-display">
              Kontrol Stok Cepat (Quick Stock Toggle)
            </h2>
            <p className="text-xs text-zinc-400">
              Ubah ketersediaan menu secara langsung dalam 1 klik saat bahan baku habis di bar/dapur.
            </p>
          </div>
          <Link
            href="/admin/menu"
            className="text-xs font-bold text-mene-orange hover:underline flex items-center gap-1"
          >
            <span>Buka Manajemen Menu Penuh</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-900 text-zinc-400 uppercase font-semibold">
              <tr>
                <th className="py-3 px-4 rounded-l-xl">Nama Menu</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Harga</th>
                <th className="py-3 px-4">Status Sekarang</th>
                <th className="py-3 px-4 rounded-r-xl text-right">Aksi Cepat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {menuItems.slice(0, 8).map((item) => (
                <tr key={item.id} className="hover:bg-zinc-900/50 transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-white">
                    {item.name}
                    {item.is_bestseller && (
                      <span className="ml-2 text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-bold">
                        Best Seller
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-zinc-400">{item.category_name}</td>
                  <td className="py-3.5 px-4 font-medium text-zinc-300">
                    {formatRupiah(item.price)}
                  </td>
                  <td className="py-3.5 px-4">
                    {item.is_available ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Tersedia</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-400 bg-red-500/10 px-2.5 py-1 rounded-full font-bold">
                        <AlertCircle className="w-3 h-3" />
                        <span>Habis (Sold Out)</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleToggle(item.id, item.is_available)}
                      className={`text-xs px-3 py-1.5 rounded-xl font-bold transition-all ${
                        item.is_available
                          ? "bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white"
                          : "bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-white"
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

      {/* Quick Links to Modules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/admin/menu"
          className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800 hover:border-mene-orange/60 transition-all group flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-mene-orange flex items-center justify-center">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white text-base">Kelola Katalog Menu</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Tambah item baru, ubah harga makanan/minuman, foto, dan kategori.
            </p>
          </div>
          <div className="mt-4 pt-4 border-t border-zinc-800/80 text-xs font-bold text-mene-orange flex items-center gap-1 group-hover:underline">
            <span>Buka Menu Management</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>

        <Link
          href="/admin/artikel"
          className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800 hover:border-mene-orange/60 transition-all group flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white text-base">Tulis Artikel & SEO</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Buat konten artikel kuliner bergaya Fore Coffee untuk mendatangkan pelanggan dari Google.
            </p>
          </div>
          <div className="mt-4 pt-4 border-t border-zinc-800/80 text-xs font-bold text-mene-orange flex items-center gap-1 group-hover:underline">
            <span>Buka Article CMS</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>

        <Link
          href="/admin/qr-meja"
          className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800 hover:border-mene-orange/60 transition-all group flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-white text-base">Cetak Barcode Meja</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Download kartu QR Code Meja 01 s/d 20+ yang sudah siap dipasang di cafe.
            </p>
          </div>
          <div className="mt-4 pt-4 border-t border-zinc-800/80 text-xs font-bold text-mene-orange flex items-center gap-1 group-hover:underline">
            <span>Download & Cetak QR</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>
      </div>
    </div>
  );
}

