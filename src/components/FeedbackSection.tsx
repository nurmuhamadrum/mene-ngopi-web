"use client";

import { useState } from "react";
import {
  MessageSquareHeart,
  Star,
  Send,
  CheckCircle2,
  Sparkles,
  Heart,
  Smile,
} from "lucide-react";
import { saveFeedback } from "@/lib/data/store";
import { Feedback } from "@/lib/types";
import { toast } from "@/components/Toast";

interface FeedbackSectionProps {
  initialFeedbacks?: Feedback[];
}

export default function FeedbackSection({ initialFeedbacks = [] }: FeedbackSectionProps) {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>(initialFeedbacks);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [category, setCategory] = useState("Rasa Menu");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const categories = [
    "Rasa Menu",
    "Pelayanan",
    "Kebersihan & Suasana",
    "Fasilitas (Wi-Fi/Colokan)",
    "Lainnya",
  ];

  const ratingLabels: Record<number, string> = {
    1: "Perlu Perbaikan 😞",
    2: "Kurang Puas 🙁",
    3: "Cukup Baik 🙂",
    4: "Sangat Puas 😊",
    5: "Luar Biasa Sempurna! 😍",
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setIsSubmitting(true);
    try {
      const newFb = await saveFeedback({
        name: name.trim() || "Pelanggan Setia",
        contact: contact.trim() || undefined,
        category,
        rating,
        message: message.trim(),
      });

      setFeedbacks([newFb, ...feedbacks]);
      setIsSuccess(true);
      toast.success("Terima kasih! Ulasan dan masukan Anda berhasil dikirim.", "Ulasan Terkirim");
      setName("");
      setContact("");
      setMessage("");
      setRating(5);
    } catch (err) {
      console.error("Gagal mengirim feedback:", err);
      toast.error("Gagal mengirim ulasan. Silakan coba kembali.", "Gagal Mengirim");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="kritik-saran" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
      <div className="bg-gradient-to-br from-white via-orange-50/30 to-amber-50/40 rounded-3xl p-8 sm:p-14 border border-zinc-200/90 shadow-xl space-y-12">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-mene-orange/10 border border-mene-orange/20 text-mene-orange text-xs font-bold uppercase tracking-wider">
            <MessageSquareHeart className="w-3.5 h-3.5" />
            <span>Suara & Masukan Pelanggan</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 font-display">
            Kritik, Saran & Masukan Anda
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
            Kenyamanan dan kepuasan Anda adalah prioritas kami. Ceritakan pengalaman ngopi & bersantap Anda di Mene untuk membantu kami terus berbenah.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Form Left/Center */}
          <div className="lg:col-span-7 bg-white p-5 sm:p-8 rounded-3xl border border-zinc-200/80 shadow-md">
            {isSuccess ? (
              <div className="py-12 px-4 text-center space-y-4 animate-in fade-in duration-300">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-zinc-900 font-display">
                  Terima Kasih Banyak atas Masukan Anda! ❤️
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 max-w-md mx-auto leading-relaxed">
                  Pesan Anda telah berhasil kami simpan dan akan ditinjau langsung oleh tim manajemen Mene Ngopi untuk peningkatan kualitas layanan.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setIsSuccess(false)}
                    className="text-xs font-bold text-mene-orange hover:underline inline-flex items-center gap-1"
                  >
                    <span>Kirim Masukan Baru Lainnya</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 text-xs">
                {/* Rating Stars Selector */}
                <div className="space-y-2 p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80">
                  <label className="block text-zinc-700 font-bold uppercase tracking-wide text-[11px]">
                    Penilaian Kepuasan Anda *
                  </label>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
                    <div className="flex items-center gap-1 sm:gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(null)}
                          className="p-1 hover:scale-110 transition-transform focus:outline-none"
                          aria-label={`Beri nilai bintang ${star}`}
                        >
                          <Star
                            className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${
                              star <= (hoverRating ?? rating)
                                ? "text-amber-400 fill-amber-400"
                                : "text-zinc-300"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-900 font-bold text-xs w-fit">
                      <span>{ratingLabels[hoverRating ?? rating]}</span>
                    </div>
                  </div>
                </div>

                {/* Category Pills */}
                <div className="space-y-2">
                  <label className="block text-zinc-700 font-bold uppercase tracking-wide text-[11px]">
                    Kategori Masukan *
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                          category === cat
                            ? "bg-mene-orange text-white shadow-sm"
                            : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 border border-zinc-200"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name & Contact */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-zinc-700 font-bold mb-1 text-[11px]">
                      Nama / Panggilan (Boleh Kosong / Anonim)
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Contoh: Budi Santoso"
                      className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-zinc-700 font-bold mb-1 text-[11px]">
                      No. WhatsApp / Email (Opsional)
                    </label>
                    <input
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="Untuk kami hubungi kembali jika berkenan"
                      className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange text-xs"
                    />
                  </div>
                </div>

                {/* Message Textarea */}
                <div>
                  <label className="block text-zinc-700 font-bold mb-1 text-[11px]">
                    Pesan Kritik, Saran, atau Pujian *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tuliskan pengalaman Anda secara jujur... Contoh: Rasanya sudah sangat enak, tapi saran agar musik outdoor volumenya sedikit dikecilkan di atas jam 9 malam."
                    className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange text-xs leading-relaxed"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white font-bold py-3.5 px-6 rounded-2xl shadow-md hover:shadow-lg transition-all active:scale-98 disabled:opacity-50 text-xs"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? "Mengirim Masukan..." : "Kirim Kritik & Saran"}</span>
                </button>
              </form>
            )}
          </div>

          {/* Right Side: What Customers Say & Guarantee */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-mene-orange">
                Ulasan Terkini
              </span>
              <h3 className="text-xl font-bold font-display text-zinc-900">
                Apa Kata Sahabat Mene?
              </h3>
            </div>

            <div className="space-y-4">
              {feedbacks.length > 0 ? (
                feedbacks.slice(0, 3).map((fb) => (
                  <div
                    key={fb.id}
                    className="bg-white p-4 sm:p-5 rounded-2xl border border-zinc-200/80 shadow-sm space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-orange-100 text-mene-orange font-bold text-xs flex items-center justify-center">
                          {fb.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-zinc-900 text-xs">{fb.name}</span>
                      </div>
                      <div className="flex text-amber-400">
                        {Array.from({ length: fb.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-zinc-600 italic leading-relaxed">
                      &ldquo;{fb.message}&rdquo;
                    </p>

                    <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-[10px] text-zinc-400">
                      <span className="bg-zinc-100 px-2 py-0.5 rounded-md font-semibold text-zinc-600">
                        {fb.category}
                      </span>
                      <span>Tervalidasi Pelanggan</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-white/90 p-6 rounded-2xl border border-dashed border-zinc-200 text-center space-y-2">
                  <MessageSquareHeart className="w-7 h-7 text-zinc-300 mx-auto" />
                  <p className="text-xs font-bold text-zinc-700">
                    Belum ada ulasan yang ditampilkan
                  </p>
                  <p className="text-[11px] text-zinc-500 leading-relaxed">
                    Kirim ulasan atau saran pertama Anda melalui formulir di samping!
                  </p>
                </div>
              )}
            </div>

            {/* Privacy note */}
            <div className="p-4 rounded-2xl bg-white/80 border border-zinc-200/80 text-[11px] text-zinc-500 leading-relaxed">
              🔒 <strong>Privasi Terjaga:</strong> Seluruh data kontak Anda bersifat rahasia dan hanya digunakan untuk keperluan peningkatan layanan Mene Ngopi.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

