"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  Users,
  Eye,
  QrCode,
  TrendingUp,
  Smartphone,
  Monitor,
  Tablet,
  Globe,
  ArrowUpRight,
  Clock,
  Calendar,
  RefreshCw,
  Sparkles,
  ExternalLink,
  Flame,
  Search,
  Filter,
} from "lucide-react";
import { getVisitorLogs } from "@/lib/data/store";
import { processAnalyticsData } from "@/lib/analytics";
import { AnalyticsSummary, VisitorLog } from "@/lib/types";

export default function AdminAnalyticsPage() {
  const [logs, setLogs] = useState<VisitorLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterSource, setFilterSource] = useState<string>("all");
  const [filterDevice, setFilterDevice] = useState<string>("all");
  const [searchLog, setSearchLog] = useState("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const loadData = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    try {
      const data = await getVisitorLogs(1500);
      setLogs(data);
    } catch (err) {
      console.error("Gagal memuat analitik pengunjung:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const summary: AnalyticsSummary = useMemo(() => {
    return processAnalyticsData(logs);
  }, [logs]);

  // Filtered recent visits log table
  const filteredVisits = useMemo(() => {
    return summary.recentVisits.filter((visit) => {
      if (filterSource !== "all" && visit.source !== filterSource) return false;
      if (filterDevice !== "all" && visit.device_type !== filterDevice) return false;
      if (searchLog.trim()) {
        const q = searchLog.toLowerCase();
        const matchesPath = visit.path.toLowerCase().includes(q);
        const matchesTable = visit.table_number?.toLowerCase().includes(q);
        const matchesBrowser = visit.browser?.toLowerCase().includes(q);
        if (!matchesPath && !matchesTable && !matchesBrowser) return false;
      }
      return true;
    });
  }, [summary.recentVisits, filterSource, filterDevice, searchLog]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchLog, filterSource, filterDevice, pageSize]);

  const totalPages = Math.ceil(filteredVisits.length / pageSize) || 1;
  const paginatedVisits = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredVisits.slice(startIndex, startIndex + pageSize);
  }, [filteredVisits, currentPage, pageSize]);

  // Calculate highest traffic day in chart for relative height
  const maxViews = useMemo(() => {
    const views = summary.dailyViews.map((d) => d.views);
    return Math.max(...views, 1);
  }, [summary.dailyViews]);

  return (
    <div className="space-y-8 max-w-7xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold font-display text-zinc-900">
              Visitor Analytics & Lalu Lintas
            </h1>
            <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Tracking
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            Pantau jumlah kunjungan, scan QR barcode meja, popularitas menu, dan sumber pengunjung secara real-time.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="flex items-center gap-1.5 bg-white hover:bg-zinc-50 text-zinc-700 border border-zinc-200 px-3.5 py-2 rounded-xl text-xs font-semibold shadow-xs transition-all active:scale-95 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-mene-orange" : ""}`} />
            <span>Perbarui Data</span>
          </button>
          <Link
            href="/menu"
            target="_blank"
            className="flex items-center gap-1.5 bg-zinc-900 hover:bg-black text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-xs transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Lihat Web Publik</span>
          </Link>
        </div>
      </div>

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {/* Card 1: Total Pageviews */}
        <div className="bg-white p-5 rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              Total Pageviews
            </span>
            <div className="w-8 h-8 rounded-xl bg-orange-50 text-mene-orange flex items-center justify-center">
              <Eye className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-zinc-900 font-display">
              {loading ? "..." : summary.totalPageviews.toLocaleString("id-ID")}
            </span>
            <span className="text-[11px] text-zinc-500 font-medium">tayangan</span>
          </div>
          <p className="text-[11px] text-zinc-500">
            Akumulasi seluruh halaman yang dibuka pengunjung.
          </p>
        </div>

        {/* Card 2: Unique Visitors */}
        <div className="bg-white p-5 rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              Pengunjung Unik
            </span>
            <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-zinc-900 font-display">
              {loading ? "..." : summary.uniqueVisitors.toLocaleString("id-ID")}
            </span>
            <span className="text-[11px] text-zinc-500 font-medium">orang</span>
          </div>
          <p className="text-[11px] text-zinc-500">
            Perangkat / sesi unik berbeda yang membuka website.
          </p>
        </div>

        {/* Card 3: Today Pageviews */}
        <div className="bg-white p-5 rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              Hari Ini
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-zinc-900 font-display">
              {loading ? "..." : summary.todayPageviews.toLocaleString("id-ID")}
            </span>
            <span className="text-[11px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">
              +{summary.todayUniqueVisitors} unik
            </span>
          </div>
          <p className="text-[11px] text-zinc-500">
            Aktivitas pengunjung tercatat hari ini.
          </p>
        </div>

        {/* Card 4: QR Table Scans */}
        <div className="bg-white p-5 rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              Scan QR Meja
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <QrCode className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-zinc-900 font-display">
              {loading ? "..." : summary.qrScansTotal.toLocaleString("id-ID")}
            </span>
            <span className="text-[11px] text-zinc-500 font-medium">
              ({summary.todayQrScans} hari ini)
            </span>
          </div>
          <p className="text-[11px] text-zinc-500">
            Pelanggan dine-in yang scan barcode QR di meja outlet.
          </p>
        </div>
      </div>

      {/* Main Charts & Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: 7 Days Trend Chart (8 Cols) */}
        <div className="lg:col-span-8 bg-white p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-zinc-900 font-display flex items-center gap-2">
                <span>Tren Kunjungan 7 Hari Terakhir</span>
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Perbandingan total tayangan halaman vs pengunjung unik per hari.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-mene-orange inline-block" />
                <span className="text-zinc-600 font-medium text-[11px]">Pageviews</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-amber-200 inline-block" />
                <span className="text-zinc-600 font-medium text-[11px]">Pengunjung Unik</span>
              </div>
            </div>
          </div>

          {/* Bar Chart Visualization */}
          <div className="pt-4">
            <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-52 sm:h-56 pb-2 border-b border-zinc-100">
              {summary.dailyViews.map((day) => {
                const heightPercent = maxViews > 0 ? Math.max(8, (day.views / maxViews) * 100) : 8;
                const visitorPercent = maxViews > 0 ? Math.max(5, (day.visitors / maxViews) * 100) : 5;

                return (
                  <div key={day.date} className="flex flex-col items-center gap-2 h-full justify-end group">
                    {/* Tooltip on hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] bg-zinc-900 text-white px-2 py-1 rounded-md text-center whitespace-nowrap pointer-events-none shadow-md">
                      <div>{day.views} views</div>
                      <div className="text-zinc-300">{day.visitors} unik</div>
                    </div>

                    <div className="w-full flex items-end justify-center gap-1 h-full">
                      {/* Views bar */}
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className="w-1/2 max-w-[20px] bg-mene-orange rounded-t-md transition-all duration-500 group-hover:brightness-110"
                      />
                      {/* Visitors bar */}
                      <div
                        style={{ height: `${visitorPercent}%` }}
                        className="w-1/2 max-w-[20px] bg-amber-200 rounded-t-md transition-all duration-500 group-hover:brightness-105"
                      />
                    </div>

                    <span className="text-[11px] font-semibold text-zinc-600 block text-center whitespace-nowrap mt-1">
                      {day.label.split(",")[0]}
                    </span>
                    <span className="text-[9px] text-zinc-400 block -mt-1">
                      {day.label.split(",")[1]?.trim()}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Note */}
          <div className="bg-amber-50/60 border border-amber-200/60 p-3 rounded-2xl flex items-center justify-between text-xs text-amber-950">
            <div className="flex items-center gap-2">
              <span className="text-sm">💡</span>
              <span className="text-[11px]">
                Lonjakan biasanya terjadi saat jam makan siang (12:00-14:00) dan malam hari (19:00-22:00 WIB).
              </span>
            </div>
            <span className="text-[11px] font-bold text-amber-800 shrink-0">WIB</span>
          </div>
        </div>

        {/* Right Column: Device & Source Distribution (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Device Distribution */}
          <div className="bg-white p-5 rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 font-display flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-mene-orange" />
              <span>Perangkat Pengunjung</span>
            </h3>

            <div className="space-y-3">
              {summary.deviceDistribution.map((item) => (
                <div key={item.device} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-zinc-700">{item.device}</span>
                    <span className="font-bold text-zinc-900">
                      {item.percentage}% ({item.count})
                    </span>
                  </div>
                  <div className="w-full bg-zinc-100 rounded-full h-2 overflow-hidden">
                    <div
                      style={{ width: `${item.percentage}%` }}
                      className="bg-mene-orange h-full rounded-full transition-all duration-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Traffic Source Distribution */}
          <div className="bg-white p-5 rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 font-display flex items-center gap-2">
              <Globe className="w-4 h-4 text-sky-600" />
              <span>Sumber Lalu Lintas</span>
            </h3>

            {summary.sourceDistribution.length === 0 ? (
              <p className="text-xs text-zinc-400 italic">Belum ada data sumber lalu lintas.</p>
            ) : (
              <div className="space-y-2.5">
                {summary.sourceDistribution.map((src) => (
                  <div
                    key={src.source}
                    className="flex items-center justify-between text-xs p-2 rounded-xl bg-zinc-50 border border-zinc-100"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-mene-orange" />
                      <span className="font-semibold text-zinc-800">{src.label}</span>
                    </div>
                    <span className="font-bold text-zinc-900 bg-white px-2 py-0.5 rounded-md border border-zinc-200">
                      {src.count} ({src.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top Pages & Content Popularity */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-zinc-900 font-display">
              Halaman Terpopuler (Top Pages)
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Halaman yang paling sering dibuka dan dieksplorasi oleh pengunjung.
            </p>
          </div>
          <span className="text-xs font-bold text-zinc-400">Total {summary.topPages.length} Halaman</span>
        </div>

        {summary.topPages.length === 0 ? (
          <div className="text-center py-8 text-xs text-zinc-400">
            Belum ada kunjungan tercatat. Kunjungan akan otomatis muncul setelah pengunjung membuka website.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {summary.topPages.map((page, idx) => {
              const percent =
                summary.totalPageviews > 0
                  ? Math.round((page.count / summary.totalPageviews) * 100)
                  : 0;

              return (
                <div
                  key={page.path}
                  className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/60 flex items-center justify-between gap-3 hover:bg-zinc-100/70 transition-colors"
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <span className="w-6 h-6 rounded-full bg-zinc-200 text-zinc-700 text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="overflow-hidden">
                      <span className="font-bold text-xs text-zinc-900 block truncate">
                        {page.path === "/" ? "Beranda Utama (/)" : page.path}
                      </span>
                      <span className="text-[10px] text-zinc-500">
                        {percent}% dari seluruh tayangan website
                      </span>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-white text-zinc-900 border border-zinc-200 shadow-xs shrink-0">
                    {page.count} views
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Real-Time Live Feed Logs */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-xs overflow-hidden space-y-4 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-zinc-900 font-display flex items-center gap-2">
              <span>Log Kunjungan Terkini (Live Feed)</span>
              <span className="text-xs font-normal text-zinc-400">
                ({filteredVisits.length} catatan)
              </span>
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Aktivitas kunjungan real-time dari setiap sesi browser.
            </p>
          </div>

          {/* Filter options */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari halaman / meja..."
                value={searchLog}
                onChange={(e) => setSearchLog(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-900 focus:outline-none focus:border-mene-orange"
              />
            </div>

            {/* Filter Source */}
            <select
              value={filterSource}
              onChange={(e) => setFilterSource(e.target.value)}
              className="bg-zinc-50 border border-zinc-200 text-xs text-zinc-700 py-1.5 px-2.5 rounded-xl focus:outline-none"
            >
              <option value="all">Semua Sumber</option>
              <option value="qr_table">QR Barcode Meja</option>
              <option value="direct">Akses Langsung</option>
              <option value="instagram">Instagram</option>
              <option value="tiktok">TikTok</option>
              <option value="google">Google</option>
            </select>

            {/* Filter Device */}
            <select
              value={filterDevice}
              onChange={(e) => setFilterDevice(e.target.value)}
              className="bg-zinc-50 border border-zinc-200 text-xs text-zinc-700 py-1.5 px-2.5 rounded-xl focus:outline-none"
            >
              <option value="all">Semua Perangkat</option>
              <option value="mobile">Mobile</option>
              <option value="desktop">Desktop</option>
              <option value="tablet">Tablet</option>
            </select>

            {/* Rows Per Page */}
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className="bg-zinc-50 border border-zinc-200 text-xs text-zinc-700 py-1.5 px-2.5 rounded-xl focus:outline-none"
              title="Jumlah baris per halaman"
            >
              <option value={10}>10 baris</option>
              <option value={20}>20 baris</option>
              <option value={50}>50 baris</option>
            </select>
          </div>
        </div>

        {/* Table of visits */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[640px]">
            <thead className="bg-zinc-50 text-zinc-500 uppercase font-bold border-b border-zinc-200 text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Waktu</th>
                <th className="py-2.5 px-3">Halaman Dibuka</th>
                <th className="py-2.5 px-3">Sumber Lalu Lintas</th>
                <th className="py-2.5 px-3">Meja</th>
                <th className="py-2.5 px-3">Perangkat / OS</th>
                <th className="py-2.5 px-3">Browser</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {paginatedVisits.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-zinc-400">
                    Tidak ada catatan kunjungan yang cocok dengan filter.
                  </td>
                </tr>
              ) : (
                paginatedVisits.map((item) => {
                  const visitDate = new Date(item.created_at);
                  const formattedTime = visitDate.toLocaleTimeString("id-ID", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                  });
                  const formattedDate = visitDate.toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                  });

                  return (
                    <tr key={item.id} className="hover:bg-zinc-50 transition-colors">
                      <td className="py-2.5 px-3 text-zinc-500 whitespace-nowrap">
                        <div className="font-semibold text-zinc-800">{formattedTime} WIB</div>
                        <div className="text-[10px] text-zinc-400">{formattedDate}</div>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-zinc-900">
                        <span className="font-mono text-[11px] bg-zinc-100 px-2 py-0.5 rounded text-zinc-800">
                          {item.path}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        {item.source === "qr_table" ? (
                          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            <QrCode className="w-3 h-3" />
                            <span>QR Barcode</span>
                          </span>
                        ) : item.source === "instagram" ? (
                          <span className="inline-flex items-center gap-1 bg-pink-50 text-pink-700 border border-pink-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            <span>Instagram</span>
                          </span>
                        ) : (
                          <span className="text-zinc-600 font-medium capitalize">
                            {item.source}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        {item.table_number ? (
                          <span className="font-bold text-mene-orange bg-orange-50 px-2 py-0.5 rounded-md border border-orange-200 text-[10px]">
                            Meja {item.table_number}
                          </span>
                        ) : (
                          <span className="text-zinc-400">-</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-zinc-600 whitespace-nowrap">
                        <span className="font-medium capitalize">{item.device_type}</span>
                        {item.os && <span className="text-zinc-400"> ({item.os})</span>}
                      </td>
                      <td className="py-2.5 px-3 text-zinc-500 whitespace-nowrap">
                        {item.browser || "Unknown"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination & Count Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-zinc-100 text-xs text-zinc-500">
          <div>
            Menampilkan{" "}
            <span className="font-bold text-zinc-800">
              {filteredVisits.length === 0
                ? "0"
                : `${(currentPage - 1) * pageSize + 1} - ${Math.min(
                    currentPage * pageSize,
                    filteredVisits.length
                  )}`}
            </span>{" "}
            dari <span className="font-bold text-zinc-800">{filteredVisits.length}</span> kunjungan
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 disabled:opacity-40 disabled:hover:bg-white text-xs font-semibold transition-all active:scale-95 cursor-pointer disabled:cursor-not-allowed"
              >
                ← Sebelumnya
              </button>

              <span className="px-2 font-medium text-zinc-600">
                Halaman {currentPage} dari {totalPages}
              </span>

              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 disabled:opacity-40 disabled:hover:bg-white text-xs font-semibold transition-all active:scale-95 cursor-pointer disabled:cursor-not-allowed"
              >
                Selanjutnya →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
