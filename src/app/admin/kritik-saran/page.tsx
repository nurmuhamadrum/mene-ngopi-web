"use client";

import { useEffect, useState } from "react";
import {
  MessageSquareHeart,
  Star,
  Trash2,
  Search,
  Filter,
  Phone,
  Calendar,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import { getFeedbacks, deleteFeedback } from "@/lib/data/store";
import { Feedback } from "@/lib/types";
import { ConfirmModal } from "@/components/ConfirmModal";
import { toast } from "@/components/Toast";

export default function AdminFeedbackPage() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRating, setSelectedRating] = useState<number | "all">("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    id: string | null;
    name: string;
  }>({
    isOpen: false,
    id: null,
    name: "",
  });
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const data = await getFeedbacks();
      setFeedbacks(data);
      setLoading(false);
    }
    load();
  }, []);

  const handleConfirmDelete = async () => {
    if (!deleteModal.id) return;
    setIsDeleting(true);
    try {
      await deleteFeedback(deleteModal.id);
      setFeedbacks((prev) => prev.filter((f) => f.id !== deleteModal.id));
      setDeleteModal({ isOpen: false, id: null, name: "" });
      toast.success("Ulasan/masukan pelanggan berhasil dihapus.", "Masukan Dihapus");
    } catch (error) {
      console.error("Gagal menghapus feedback:", error);
      toast.error("Gagal menghapus masukan pelanggan. Silakan coba lagi.", "Gagal Menghapus");
    } finally {
      setIsDeleting(false);
    }
  };

  const categories = [
    "all",
    "Rasa Menu",
    "Pelayanan",
    "Tempat & Suasana",
    "Fasilitas (Wi-Fi/Colokan)",
    "Kebersihan",
    "Lainnya",
  ];

  const filteredFeedbacks = feedbacks.filter((f) => {
    const matchQuery =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (f.contact && f.contact.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchRating =
      selectedRating === "all" ? true : f.rating === selectedRating;

    const matchCat =
      selectedCategory === "all" ? true : f.category === selectedCategory;

    return matchQuery && matchRating && matchCat;
  });

  const totalReviews = feedbacks.length;
  const avgRating =
    totalReviews > 0
      ? (feedbacks.reduce((acc, curr) => acc + curr.rating, 0) / totalReviews).toFixed(1)
      : "0";
  const fiveStarCount = feedbacks.filter((f) => f.rating === 5).length;
  const withContactCount = feedbacks.filter((f) => !!f.contact).length;

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold font-display text-zinc-900">
              Kritik, Saran & Ulasan Pelanggan
            </h1>
            <span className="bg-orange-100 text-mene-orange font-bold text-xs px-2.5 py-0.5 rounded-full">
              {feedbacks.length} Masukan
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1">
            Ulasan yang dikirimkan customer secara langsung dari website dan barcode meja.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-bold uppercase tracking-wider">
              Total Ulasan
            </span>
            <div className="p-2 bg-orange-100 text-mene-orange rounded-xl">
              <MessageSquareHeart className="w-4 h-4" />
            </div>
          </div>
          {loading ? (
            <div className="h-9 w-16 bg-zinc-200 animate-pulse rounded-xl" />
          ) : (
            <div className="text-3xl font-extrabold text-zinc-900 font-display">
              {totalReviews}
            </div>
          )}
          <p className="text-xs text-zinc-500">Dari pengunjung & pelanggan meja</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-bold uppercase tracking-wider">
              Rata-rata Rating
            </span>
            <div className="p-2 bg-amber-100 text-amber-600 rounded-xl">
              <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
            </div>
          </div>
          {loading ? (
            <div className="h-9 w-20 bg-zinc-200 animate-pulse rounded-xl" />
          ) : (
            <div className="text-3xl font-extrabold text-zinc-900 font-display flex items-baseline gap-1.5">
              <span>{avgRating}</span>
              <span className="text-sm font-semibold text-zinc-400">/ 5.0</span>
            </div>
          )}
          <p className="text-xs text-zinc-500">Tingkat kepuasan pengunjung</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-bold uppercase tracking-wider">
              Bintang 5 Sempurna
            </span>
            <div className="p-2 bg-emerald-100 text-emerald-600 rounded-xl">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          {loading ? (
            <div className="h-9 w-16 bg-zinc-200 animate-pulse rounded-xl" />
          ) : (
            <div className="text-3xl font-extrabold text-zinc-900 font-display">
              {fiveStarCount}
            </div>
          )}
          <p className="text-xs text-zinc-500">Pelanggan sangat puas</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-zinc-500">
            <span className="text-xs font-bold uppercase tracking-wider">
              Kontak Pelanggan
            </span>
            <div className="p-2 bg-sky-100 text-sky-600 rounded-xl">
              <Phone className="w-4 h-4" />
            </div>
          </div>
          {loading ? (
            <div className="h-9 w-16 bg-zinc-200 animate-pulse rounded-xl" />
          ) : (
            <div className="text-3xl font-extrabold text-zinc-900 font-display">
              {withContactCount}
            </div>
          )}
          <p className="text-xs text-zinc-500">Bisa di-follow up via WhatsApp</p>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/80 shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari masukan berdasarkan nama, pesan, atau nomor kontak..."
            className="w-full pl-9 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-2xl text-xs text-zinc-900 focus:outline-none focus:border-mene-orange focus:bg-white"
          />
        </div>

        {/* Rating & Category Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {/* Rating Filter */}
          <div className="relative">
            <select
              value={selectedRating}
              onChange={(e) =>
                setSelectedRating(
                  e.target.value === "all" ? "all" : Number(e.target.value)
                )
              }
              className="w-full sm:w-auto appearance-none bg-zinc-50 border border-zinc-200 rounded-2xl pl-3.5 pr-8 py-2.5 text-xs text-zinc-800 font-medium focus:outline-none focus:border-mene-orange cursor-pointer"
            >
              <option value="all">Semua Bintang</option>
              <option value="5">⭐⭐⭐⭐⭐ (5 Bintang)</option>
              <option value="4">⭐⭐⭐⭐ (4 Bintang)</option>
              <option value="3">⭐⭐⭐ (3 Bintang)</option>
              <option value="2">⭐⭐ (2 Bintang)</option>
              <option value="1">⭐ (1 Bintang)</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full sm:w-auto appearance-none bg-zinc-50 border border-zinc-200 rounded-2xl pl-3.5 pr-8 py-2.5 text-xs text-zinc-800 font-medium focus:outline-none focus:border-mene-orange cursor-pointer"
            >
              <option value="all">Semua Kategori</option>
              {categories
                .filter((c) => c !== "all")
                .map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Feedbacks List */}
      <div className="space-y-4">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/80 shadow-sm space-y-4 animate-pulse"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-zinc-200 shrink-0" />
                    <div className="space-y-1.5">
                      <div className="h-4 w-28 bg-zinc-200 rounded-md" />
                      <div className="h-3 w-20 bg-zinc-100 rounded-md" />
                    </div>
                  </div>
                  <div className="h-6 w-24 bg-zinc-200 rounded-xl shrink-0" />
                </div>
                <div className="h-5 w-20 bg-zinc-200 rounded-lg" />
                <div className="h-14 w-full bg-zinc-100 rounded-2xl" />
                <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
                  <div className="h-4 w-28 bg-zinc-100 rounded-md" />
                  <div className="h-6 w-6 bg-zinc-200 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredFeedbacks.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-zinc-200/80 space-y-2">
            <MessageSquareHeart className="w-8 h-8 text-zinc-300 mx-auto" />
            <p className="text-sm font-bold text-zinc-700">
              Belum ada masukan yang sesuai
            </p>
            <p className="text-xs text-zinc-400">
              Coba reset filter atau pencarian Anda.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredFeedbacks.map((fb) => {
              const formattedDate = new Date(fb.created_at).toLocaleDateString(
                "id-ID",
                {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                }
              );

              // Clean phone number for WhatsApp action
              const cleanPhone = fb.contact?.replace(/[^0-9]/g, "");
              const waLink =
                cleanPhone && cleanPhone.length >= 9
                  ? `https://wa.me/${
                      cleanPhone.startsWith("0")
                        ? "62" + cleanPhone.slice(1)
                        : cleanPhone
                    }?text=${encodeURIComponent(
                      `Halo Kak ${fb.name}, terima kasih telah berkunjung ke Mene Ngopi dan memberikan masukan berharga bagi kami!`
                    )}`
                  : null;

              return (
                <div
                  key={fb.id}
                  className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/80 shadow-sm flex flex-col justify-between space-y-4 transition-all hover:border-zinc-300"
                >
                  <div className="space-y-3">
                    {/* Top Row: User & Stars */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-orange-100 text-mene-orange font-extrabold flex items-center justify-center text-sm font-display shrink-0">
                          {fb.name.slice(0, 1).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-zinc-900 leading-tight">
                            {fb.name}
                          </h3>
                          <span className="text-[11px] text-zinc-400 flex items-center gap-1 mt-0.5">
                            <Calendar className="w-3 h-3" />
                            {formattedDate}
                          </span>
                        </div>
                      </div>

                      {/* Stars */}
                      <div className="flex items-center gap-0.5 bg-amber-50 px-2 py-1 rounded-xl border border-amber-200/60 shrink-0">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < fb.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-zinc-200"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Category Tag */}
                    <div>
                      <span className="inline-block bg-zinc-100 text-zinc-700 text-[11px] font-semibold px-2.5 py-0.5 rounded-lg">
                        {fb.category}
                      </span>
                    </div>

                    {/* Message Body */}
                    <p className="text-xs text-zinc-700 leading-relaxed bg-zinc-50/80 p-3.5 rounded-2xl border border-zinc-100">
                      "{fb.message}"
                    </p>
                  </div>

                  {/* Footer & Actions */}
                  <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
                    {/* Contact Info / WhatsApp Reply */}
                    {fb.contact ? (
                      waLink ? (
                        <a
                          href={waLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl transition-colors"
                        >
                          <Phone className="w-3 h-3" />
                          <span>{fb.contact} (Chat WA)</span>
                          <ExternalLink className="w-2.5 h-2.5 ml-0.5" />
                        </a>
                      ) : (
                        <span className="text-[11px] text-zinc-500 font-medium">
                          Kontak: {fb.contact}
                        </span>
                      )
                    ) : (
                      <span className="text-[11px] text-zinc-400 italic">
                        Tanpa nomor kontak
                      </span>
                    )}

                    {/* Delete button triggering ConfirmModal */}
                    <button
                      onClick={() =>
                        setDeleteModal({
                          isOpen: true,
                          id: fb.id,
                          name: fb.name,
                        })
                      }
                      className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                      title="Hapus ulasan ini"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Konfirmasi Hapus */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Hapus Masukan Pelanggan?"
        message={`Apakah Anda yakin ingin menghapus masukan dari "${deleteModal.name}"? Data yang dihapus tidak dapat dipulihkan.`}
        confirmText="Ya, Hapus Masukan"
        cancelText="Batal"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() =>
          !isDeleting && setDeleteModal({ isOpen: false, id: null, name: "" })
        }
      />
    </div>
  );
}
