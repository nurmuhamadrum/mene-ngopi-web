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
  MessageSquareHeart,
  Star,
  Store,
  Sparkles,
  Loader2,
  BarChart3,
  Users,
  Eye,
  Instagram,
} from "lucide-react";
import {
  getMenuItems,
  getArticles,
  getCafeSettings,
  getFeedbacks,
  getVisitorLogs,
  toggleMenuItemAvailability,
  toggleStoreOpenStatus,
} from "@/lib/data/store";
import { MenuItem, Article, CafeSettings, Feedback, VisitorLog } from "@/lib/types";
import { formatRupiah } from "@/lib/utils";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { toast } from "@/components/Toast";
import { getCafeLiveStatus } from "@/lib/opening-hours";

export default function AdminDashboardPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [settings, setSettings] = useState<CafeSettings | null>(null);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [visitorLogs, setVisitorLogs] = useState<VisitorLog[]>([]);
  const [isSupabase, setIsSupabase] = useState(false);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [togglingCafe, setTogglingCafe] = useState(false);

  useEffect(() => {
    async function loadStats() {
      setLoading(true);
      const [items, arts, sett, fbs, visits] = await Promise.all([
        getMenuItems(),
        getArticles(),
        getCafeSettings(),
        getFeedbacks(),
        getVisitorLogs(300),
      ]);
      setMenuItems(items);
      setArticles(arts);
      setSettings(sett);
      setFeedbacks(fbs);
      setVisitorLogs(visits);
      setIsSupabase(isSupabaseConfigured());
      setLoading(false);
    }
    loadStats();
  }, []);

  const handleToggle = async (id: string, current: boolean) => {
    setTogglingId(id);
    try {
      await toggleMenuItemAvailability(id, !current);
      setMenuItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, is_available: !current } : i))
      );
      toast.success(
        !current
          ? "Status menu diubah menjadi Tersedia."
          : "Status menu diubah menjadi Habis (Sold Out).",
        "Stok Diperbarui"
      );
    } catch (err) {
      console.error("Gagal mengubah status ketersediaan:", err);
      toast.error("Gagal mengubah status stok menu.", "Gagal");
    } finally {
      setTogglingId(null);
    }
  };

  const handleToggleCafeOpen = async () => {
    if (!settings || togglingCafe) return;
    setTogglingCafe(true);
    try {
      const nextStatus = settings.is_open_today === false ? true : false;
      await toggleStoreOpenStatus(nextStatus);
      setSettings({
        ...settings,
        is_open_today: nextStatus,
        status_badge_text: nextStatus ? "Buka Hari Ini" : "Tutup Sementara",
        status_badge_subtext: nextStatus ? "10:00 - 23:00 WIB" : "Akan buka kembali besok",
      });
      toast.success(
        nextStatus
          ? "Status operasional cafe sekarang: Buka Hari Ini."
          : "Status operasional cafe sekarang: Tutup Sementara.",
        "Status Toko Diperbarui"
      );
    } catch (err) {
      console.error("Gagal mengubah status cafe:", err);
      toast.error("Gagal mengubah status operasional cafe.", "Gagal");
    } finally {
      setTogglingCafe(false);
    }
  };

  const totalAvailable = menuItems.filter((i) => i.is_available).length;
  const totalSoldOut = menuItems.filter((i) => !i.is_available).length;
  const bestSellers = menuItems.filter((i) => i.is_bestseller);
  const avgRating =
    feedbacks.length > 0
      ? (feedbacks.reduce((acc, curr) => acc + curr.rating, 0) / feedbacks.length).toFixed(1)
      : "5.0";

  return (
    <div className="space-y-8 max-w-7xl">
      {/* Top Welcome & System Status Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-sm">
        <div>
          <h1 className="text-xl sm:text-3xl font-bold font-display text-zinc-900">
            Halo, Admin Mene Ngopi! 👋
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Kelola status cafe, katalog menu, update stok habis/tersedia, kritik saran pelanggan, dan artikel SEO.
          </p>
        </div>

        {/* Database Status indicator & Quick Web Link */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div
            className={`flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-bold border ${isSupabase
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-700 border-amber-200"
              }`}
          >
            <Database className="w-4 h-4 text-emerald-600" />
            <span>
              {isSupabase
                ? "Supabase Live"
                : "Local Storage"}
            </span>
          </div>

          <Link
            href="/menu"
            target="_blank"
            className="flex items-center gap-1.5 bg-mene-orange hover:bg-mene-orange-dark text-white px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Lihat Menu</span>
          </Link>
        </div>
      </div>

      {/* Quick Cafe Operational Status Bar */}
      {loading ? (
        <div className="bg-white border border-zinc-200/80 p-5 sm:p-6 rounded-2xl sm:rounded-3xl animate-pulse flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-zinc-200" />
            <div className="space-y-2">
              <div className="h-4 bg-zinc-200 rounded w-44" />
              <div className="h-3 bg-zinc-100 rounded w-64" />
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="h-10 bg-zinc-200 rounded-xl w-36" />
            <div className="h-10 bg-zinc-100 rounded-xl w-32" />
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-orange-50/80 via-amber-50/50 to-orange-50/80 border border-orange-200/90 p-4 sm:p-6 rounded-2xl sm:rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-white border border-orange-200 flex items-center justify-center text-mene-orange shadow-xs shrink-0 mt-0.5 sm:mt-0">
              <Store className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            {(() => {
              const live = getCafeLiveStatus(settings);
              return (
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-zinc-800">Status Toko:</span>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${
                        live.isOpen
                          ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                          : "bg-red-100 text-red-800 border-red-300"
                      }`}
                    >
                      <span className="relative flex h-2 w-2">
                        {live.isOpen && (
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        )}
                        <span
                          className={`relative inline-flex rounded-full h-2 w-2 ${
                            live.isOpen ? "bg-emerald-500" : "bg-red-500"
                          }`}
                        />
                      </span>
                      <span>
                        {live.statusText} • {live.subtext}
                      </span>
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    {live.isOutsideHours
                      ? "Otomatis tutup karena di luar jam operasional."
                      : live.isOpen
                      ? "Sedang dalam jam operasional aktif."
                      : "Ditutup manual oleh admin."}
                  </p>
                </div>
              );
            })()}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleToggleCafeOpen}
              disabled={togglingCafe}
              className={`px-4 py-2.5 rounded-xl sm:rounded-2xl text-xs font-bold shadow-xs transition-all active:scale-95 flex items-center justify-center gap-1.5 ${
                togglingCafe ? "opacity-70 cursor-not-allowed" : ""
              } ${
                settings?.is_open_today !== false
                  ? "bg-red-600 hover:bg-red-700 text-white"
                  : "bg-emerald-600 hover:bg-emerald-700 text-white"
              }`}
            >
              {togglingCafe && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>
                {togglingCafe
                  ? "Menyimpan..."
                  : settings?.is_open_today !== false
                  ? "Tutup Cafe Sekarang"
                  : "Buka Cafe Sekarang"}
              </span>
            </button>
            <Link
              href="/admin/pengaturan"
              className="px-4 py-2.5 rounded-xl sm:rounded-2xl text-xs font-bold bg-white hover:bg-zinc-50 text-zinc-700 border border-zinc-200 transition-colors text-center"
            >
              Edit Keterangan Jam
            </Link>
          </div>
        </div>
      )}

      {/* KPI Cards (Responsive 2 cols on mobile, 5 on desktop) */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className={`bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-sm space-y-3 animate-pulse ${
                i === 4 ? "col-span-2 sm:col-span-1" : ""
              }`}
            >
              <div className="flex justify-between items-center">
                <div className="h-3 bg-zinc-200 rounded w-16" />
                <div className="w-7 h-7 rounded-xl bg-zinc-200" />
              </div>
              <div className="h-7 bg-zinc-200 rounded w-12" />
              <div className="h-3 bg-zinc-100 rounded w-24" />
            </div>
          ))
        ) : (
          <>
            {/* Total Menu */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-sm space-y-1.5 sm:space-y-2">
              <div className="flex items-center justify-between text-zinc-500">
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider">
                  Total Menu
                </span>
                <div className="p-1.5 sm:p-2 bg-orange-100 text-mene-orange rounded-xl">
                  <UtensilsCrossed className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-zinc-900 font-display">
                {menuItems.length}
              </div>
              <p className="text-[11px] sm:text-xs text-zinc-500 leading-tight">
                <span className="text-emerald-600 font-bold">{totalAvailable} Ada</span> •{" "}
                <span className="text-red-500 font-bold">{totalSoldOut} Habis</span>
              </p>
            </div>

            {/* Visitor Traffic */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-sm space-y-1.5 sm:space-y-2">
              <div className="flex items-center justify-between text-zinc-500">
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider">
                  Kunjungan Web
                </span>
                <div className="p-1.5 sm:p-2 bg-sky-100 text-sky-600 rounded-xl">
                  <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-zinc-900 font-display">
                {visitorLogs.length}
              </div>
              <Link
                href="/admin/analitik"
                className="text-[11px] sm:text-xs text-sky-600 hover:underline font-bold block"
              >
                Lihat analitik →
              </Link>
            </div>

            {/* Best Sellers */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-sm space-y-1.5 sm:space-y-2">
              <div className="flex items-center justify-between text-zinc-500">
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider">
                  Best Seller
                </span>
                <div className="p-1.5 sm:p-2 bg-amber-100 text-amber-600 rounded-xl">
                  <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-zinc-900 font-display">
                {bestSellers.length}
              </div>
              <p className="text-[11px] sm:text-xs text-zinc-500">Unggulan customer</p>
            </div>

            {/* Kritik & Saran */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-sm space-y-1.5 sm:space-y-2">
              <div className="flex items-center justify-between text-zinc-500">
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider">
                  Kritik & Saran
                </span>
                <div className="p-1.5 sm:p-2 bg-pink-100 text-pink-600 rounded-xl">
                  <MessageSquareHeart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-zinc-900 font-display flex items-baseline gap-1">
                <span>{feedbacks.length}</span>
                <span className="text-[11px] sm:text-xs font-bold text-amber-600 flex items-center">
                  <Star className="w-3 h-3 fill-amber-500 text-amber-500 mr-0.5" />
                  {avgRating}
                </span>
              </div>
              <Link
                href="/admin/kritik-saran"
                className="text-[11px] sm:text-xs text-mene-orange hover:underline font-bold block"
              >
                Lihat ulasan →
              </Link>
            </div>

            {/* Universal Table QR */}
            <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-sm space-y-1.5 sm:space-y-2 col-span-2 sm:col-span-1">
              <div className="flex items-center justify-between text-zinc-500">
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider">
                  Barcode Meja
                </span>
                <div className="p-1.5 sm:p-2 bg-emerald-100 text-emerald-600 rounded-xl">
                  <QrCode className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-zinc-900 font-display">
                1 QR
              </div>
              <Link
                href="/admin/qr-meja"
                className="text-[11px] sm:text-xs text-mene-orange hover:underline font-bold block"
              >
                Cetak stand meja →
              </Link>
            </div>
          </>
        )}
      </div>

      {/* Quick Stock Toggle Management */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-zinc-200/80 p-5 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-zinc-900 font-display">
              Kontrol Ketersediaan Stok Cepat (Quick Stock Toggle)
            </h2>
            <p className="text-xs text-zinc-500">
              Ubah ketersediaan menu secara langsung dalam 1 klik saat bahan baku habis di bar/dapur.
            </p>
          </div>
          <Link
            href="/admin/menu"
            className="text-xs font-bold text-mene-orange hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Buka Manajemen Menu Lengkap</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto -mx-1 sm:mx-0">
          <table className="w-full text-left text-xs min-w-[560px]">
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
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-3.5 px-4">
                      <div className="h-4 w-32 bg-zinc-200 rounded-md mb-1" />
                      <div className="h-3 w-16 bg-zinc-100 rounded-md" />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="h-4 w-20 bg-zinc-200 rounded-md" />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="h-4 w-16 bg-zinc-200 rounded-md" />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="h-6 w-24 bg-zinc-200 rounded-full" />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="h-8 w-24 bg-zinc-200 rounded-xl ml-auto" />
                    </td>
                  </tr>
                ))
              ) : menuItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-zinc-400">
                    Belum ada menu terdaftar
                  </td>
                </tr>
              ) : (
                menuItems.slice(0, 8).map((item) => (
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
                        disabled={togglingId === item.id}
                        onClick={() => handleToggle(item.id, item.is_available)}
                        className={`text-xs px-3.5 py-1.5 rounded-xl font-bold transition-all border inline-flex items-center justify-center gap-1.5 ${
                          togglingId === item.id
                            ? "opacity-60 cursor-not-allowed bg-zinc-100 text-zinc-500 border-zinc-200"
                            : item.is_available
                            ? "bg-white hover:bg-red-50 text-red-600 border-red-200 active:scale-95"
                            : "bg-white hover:bg-emerald-50 text-emerald-600 border-emerald-200 active:scale-95"
                        }`}
                      >
                        {togglingId === item.id ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Menyimpan...</span>
                          </>
                        ) : item.is_available ? (
                          "Set Habis"
                        ) : (
                          "Set Tersedia"
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
        <Link
          href="/admin/menu"
          className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/80 shadow-sm hover:shadow-md hover:border-mene-orange/60 transition-all group flex flex-col justify-between"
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
            <span>Buka Menu</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>

        <Link
          href="/admin/galeri"
          className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/80 shadow-sm hover:shadow-md hover:border-pink-300 transition-all group flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center">
              <Instagram className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-zinc-900 text-base font-display">
              Galeri Instagram
            </h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Kelola foto feed beranda, caption, hashtag, dan tautan postingan Instagram.
            </p>
          </div>
          <div className="mt-4 pt-4 border-t border-zinc-100 text-xs font-bold text-pink-600 flex items-center gap-1 group-hover:underline">
            <span>Buka Galeri</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>

        <Link
          href="/admin/kritik-saran"
          className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/80 shadow-sm hover:shadow-md hover:border-mene-orange/60 transition-all group flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center">
              <MessageSquareHeart className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-zinc-900 text-base font-display">
              Kritik & Saran
            </h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Pantau ulasan kepuasan pengunjung, follow up WhatsApp pelanggan, dan evaluasi.
            </p>
          </div>
          <div className="mt-4 pt-4 border-t border-zinc-100 text-xs font-bold text-mene-orange flex items-center gap-1 group-hover:underline">
            <span>Buka Saran ({feedbacks.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>

        <Link
          href="/admin/artikel"
          className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/80 shadow-sm hover:shadow-md hover:border-mene-orange/60 transition-all group flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-zinc-900 text-base font-display">
              Tulis Artikel Blog
            </h3>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Buat artikel edukasi kopi dan kuliner bergaya Fore Coffee untuk menarik pengunjung.
            </p>
          </div>
          <div className="mt-4 pt-4 border-t border-zinc-100 text-xs font-bold text-mene-orange flex items-center gap-1 group-hover:underline">
            <span>Buka Artikel</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>

        <Link
          href="/admin/qr-meja"
          className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/80 shadow-sm hover:shadow-md hover:border-mene-orange/60 transition-all group flex flex-col justify-between"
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
            <span>Cetak Barcode</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>
      </div>
    </div>
  );
}
