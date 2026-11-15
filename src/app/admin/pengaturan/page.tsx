"use client";

import { useEffect, useState } from "react";
import { Save, Settings, CheckCircle2, Loader2, Clock, Sparkles, ExternalLink } from "lucide-react";
import { getCafeSettings, saveCafeSettings } from "@/lib/data/store";
import { CafeSettings } from "@/lib/types";
import { toast } from "@/components/Toast";
import { getCafeLiveStatus } from "@/lib/opening-hours";
import { ImageUpload } from "@/components/ImageUpload";
import { DEFAULT_HERO_IMAGE } from "@/lib/image-upload";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<CafeSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    async function load() {
      const data = await getCafeSettings();
      setSettings(data);
    }
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setIsSaving(true);
    try {
      await saveCafeSettings(settings);
      toast.success("Pengaturan profil & informasi cafe berhasil disimpan!", "Pengaturan Disimpan");
    } catch (err) {
      console.error("Gagal menyimpan pengaturan:", err);
      toast.error("Gagal menyimpan pengaturan. Silakan periksa koneksi Anda.", "Gagal Menyimpan");
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) {
    return (
      <div className="space-y-6 max-w-4xl animate-pulse">
        <div>
          <div className="h-7 w-72 bg-zinc-200 rounded-xl mb-2" />
          <div className="h-4 w-96 max-w-full bg-zinc-100 rounded-md" />
        </div>
        <div className="bg-white p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-sm space-y-6">
          <div className="h-28 bg-orange-50/60 rounded-2xl border border-orange-100" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="h-16 bg-zinc-100 rounded-xl" />
            <div className="h-16 bg-zinc-100 rounded-xl" />
          </div>
          <div className="h-24 bg-zinc-100 rounded-xl" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="h-16 bg-zinc-100 rounded-xl" />
            <div className="h-16 bg-zinc-100 rounded-xl" />
          </div>
          <div className="pt-4 border-t border-zinc-200 flex justify-end">
            <div className="h-10 w-44 bg-zinc-200 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold font-display text-zinc-900">
          Pengaturan Profil & Informasi Cafe
        </h1>
        <p className="text-xs text-zinc-500 mt-0.5">
          Ubah informasi kontak, jam operasional, tautan Google Maps, dan link media sosial.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-4 sm:p-8 rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-sm space-y-6 text-xs">
        {/* Dynamic Status Buka Hari Ini Section */}
        <div className="p-4 sm:p-5 rounded-2xl bg-orange-50/70 border border-orange-200/90 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-orange-900 block">
                Status Operasional Toko Hari Ini (Tampil di Hero Website)
              </span>
              <p className="text-[11px] text-zinc-600 mt-0.5">
                Atur apakah cafe sedang buka atau tutup sementara hari ini.
              </p>
            </div>

            {/* Toggle Switch */}
            <label className="relative inline-flex items-center cursor-pointer self-start sm:self-auto">
              <input
                type="checkbox"
                checked={settings.is_open_today !== false}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    is_open_today: e.target.checked,
                    status_badge_text: e.target.checked ? "Buka Hari Ini" : "Tutup Sementara",
                  })
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-zinc-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500" />
              <span className="ml-2.5 text-xs font-bold text-zinc-800">
                {settings.is_open_today !== false ? "Buka (Open)" : "Tutup (Closed)"}
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-zinc-700 font-semibold mb-1">
                Teks Status Utama
              </label>
              <input
                type="text"
                value={settings.status_badge_text || "Buka Hari Ini"}
                onChange={(e) =>
                  setSettings({ ...settings, status_badge_text: e.target.value })
                }
                placeholder="Contoh: Buka Hari Ini / Tutup Sementara"
                className="w-full px-3.5 py-2 bg-white border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-zinc-700 font-semibold">
                  Keterangan Subteks / Jam
                </label>
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, status_badge_subtext: "" })}
                  className="text-[10px] text-mene-orange font-bold hover:underline"
                >
                  Reset Otomatis
                </button>
              </div>
              <input
                type="text"
                value={settings.status_badge_subtext || ""}
                onChange={(e) =>
                  setSettings({ ...settings, status_badge_subtext: e.target.value })
                }
                placeholder="Kosongkan untuk otomatis (cth: 10:00 - 23:00 / Buka kembali besok)"
                className="w-full px-3.5 py-2 bg-white border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
              />
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className="text-[10px] text-zinc-400">Pilihan cepat:</span>
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, status_badge_subtext: "" })}
                  className={`text-[10px] px-2 py-0.5 rounded-lg border font-medium transition-colors ${
                    !settings.status_badge_subtext
                      ? "bg-orange-100 text-mene-orange border-orange-200 font-bold"
                      : "bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-100"
                  }`}
                >
                  ⚡ Otomatis (Tutup jika di luar jam operasional)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      status_badge_subtext:
                        settings.opening_hours?.weekdays || "10:00 - 23:00 WIB",
                    })
                  }
                  className="text-[10px] px-2 py-0.5 rounded-lg bg-white text-zinc-600 border border-zinc-200 hover:bg-zinc-100 font-medium"
                >
                  ⏰ Jam Weekdays
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      status_badge_subtext:
                        settings.opening_hours?.weekends || "09:00 - 24:00 WIB",
                    })
                  }
                  className="text-[10px] px-2 py-0.5 rounded-lg bg-white text-zinc-600 border border-zinc-200 hover:bg-zinc-100 font-medium"
                >
                  ⏰ Jam Weekend
                </button>
              </div>
            </div>
          </div>

          {/* Live Preview of Badge */}
          {(() => {
            const live = getCafeLiveStatus(settings);
            return (
              <div className="pt-3 border-t border-orange-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-zinc-500 font-medium">Preview Tampilan Web:</span>
                  <div className="bg-white rounded-xl p-2 px-3.5 shadow-sm border border-zinc-200 flex items-center gap-2">
                    <span className="relative flex h-2.5 w-2.5">
                      {live.isOpen ? (
                        <>
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                        </>
                      ) : (
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
                      )}
                    </span>
                    <span className="text-xs font-bold text-zinc-800">
                      {live.statusText}
                    </span>
                    <span className="text-[10px] text-zinc-400">
                      • {live.subtext}
                    </span>
                  </div>
                </div>

                <div className="text-[10px] bg-white/90 px-2.5 py-1 rounded-xl border border-orange-200/70 inline-flex items-center gap-1.5 self-start sm:self-auto">
                  {live.isOpen ? (
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Status Saat Ini: Buka (Sesuai Jam Operasional)
                    </span>
                  ) : live.isOutsideHours ? (
                    <span className="text-red-700 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                      Status Saat Ini: Tutup Otomatis (Di Luar Jam Buka)
                    </span>
                  ) : (
                    <span className="text-amber-800 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      Status: Tutup Sementara (Manual Admin)
                    </span>
                  )}
                </div>
              </div>
            );
          })()}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-zinc-700 font-semibold mb-1">
              Nama Brand
            </label>
            <input
              type="text"
              value={settings.name}
              onChange={(e) => setSettings({ ...settings, name: e.target.value })}
              className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange font-medium"
            />
            <p className="text-[11px] text-zinc-400 mt-1">
              Otomatis diterapkan di Navbar, Footer, Tentang, Menu, dan seluruh web.
            </p>
          </div>

          <div>
            <label className="block text-zinc-700 font-semibold mb-1">
              Tagline
            </label>
            <input
              type="text"
              value={settings.tagline}
              onChange={(e) =>
                setSettings({ ...settings, tagline: e.target.value })
              }
              className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange font-medium"
            />
            <p className="text-[11px] text-zinc-400 mt-1">
              Slogan singkat cafe (misal: Coffee • Steak • Noodle).
            </p>
          </div>
        </div>

        <div>
          <label className="block text-zinc-700 font-semibold mb-1">
            Deskripsi Profil Cafe
          </label>
          <textarea
            rows={2}
            value={settings.description}
            onChange={(e) =>
              setSettings({ ...settings, description: e.target.value })
            }
            className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-zinc-700 font-semibold mb-1">
              Nomor WhatsApp Kasir / Reservasi (cth: 6281234567890)
            </label>
            <input
              type="text"
              value={settings.whatsapp}
              onChange={(e) =>
                setSettings({ ...settings, whatsapp: e.target.value })
              }
              className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
            />
          </div>

          <div>
            <label className="block text-zinc-700 font-semibold mb-1">
              Telepon
            </label>
            <input
              type="text"
              value={settings.phone}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-zinc-700 font-semibold mb-1">
              Jam Buka (Senin - Jumat)
            </label>
            <input
              type="text"
              value={settings.opening_hours.weekdays}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  opening_hours: {
                    ...settings.opening_hours,
                    weekdays: e.target.value,
                  },
                })
              }
              className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
            />
          </div>

          <div>
            <label className="block text-zinc-700 font-semibold mb-1">
              Jam Buka (Sabtu - Minggu / Weekend)
            </label>
            <input
              type="text"
              value={settings.opening_hours.weekends}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  opening_hours: {
                    ...settings.opening_hours,
                    weekends: e.target.value,
                  },
                })
              }
              className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
            />
          </div>
        </div>

        <div>
          <label className="block text-zinc-700 font-semibold mb-1">
            Alamat Lengkap Cafe
          </label>
          <input
            type="text"
            value={settings.address}
            onChange={(e) => setSettings({ ...settings, address: e.target.value })}
            className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-zinc-700 font-semibold">
                Tautan Google Maps
              </label>
              {settings.gmaps_link && (
                <a
                  href={
                    settings.gmaps_link.startsWith("http")
                      ? settings.gmaps_link
                      : `https://${settings.gmaps_link}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] text-mene-orange hover:underline font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Uji Buka Maps</span>
                </a>
              )}
            </div>
            <input
              type="text"
              value={settings.gmaps_link || ""}
              placeholder="https://google.com/maps/..."
              onChange={(e) =>
                setSettings({ ...settings, gmaps_link: e.target.value })
              }
              className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
            />
            <p className="text-[10px] text-zinc-400 mt-1">
              Masukkan tautan Google Maps outlet atau tautan pendek maps.app.goo.gl.
            </p>
          </div>

          <div>
            <label className="block text-zinc-700 font-semibold mb-1">
              Link Instagram Resmi
            </label>
            <input
              type="text"
              value={settings.instagram}
              onChange={(e) =>
                setSettings({ ...settings, instagram: e.target.value })
              }
              className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
            />
          </div>
        </div>

        <div className="pt-2">
          <ImageUpload
            label="Foto Banner Hero Section (Kartu Utama Beranda)"
            value={settings.hero_image || ""}
            onChange={(url) => setSettings({ ...settings, hero_image: url })}
            defaultImage={DEFAULT_HERO_IMAGE}
            folder="cafe"
            aspectRatio="video"
            onNotify={(type, msg) => {
              if (type === "success") toast.success(msg);
              else if (type === "error") toast.error(msg);
              else toast.info(msg);
            }}
          />
        </div>

        <div>
          <label className="block text-zinc-700 font-semibold mb-1">
            Teks Pengumuman / Banner Berjalan (Opsional)
          </label>
          <input
            type="text"
            value={settings.announcement || ""}
            onChange={(e) =>
              setSettings({ ...settings, announcement: e.target.value })
            }
            placeholder="Contoh: Promo Spesial Weekend: Diskon 20% untuk semua menu Steak!"
            className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
          />
        </div>

        <div className="pt-4 border-t border-zinc-200 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className={`w-full sm:w-auto flex items-center justify-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white font-bold px-6 py-2.5 rounded-xl shadow active:scale-95 transition-all text-xs ${
              isSaving ? "opacity-75 cursor-not-allowed" : ""
            }`}
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menyimpan Pengaturan...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Simpan Pengaturan Cafe</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
