"use client";

import { useEffect, useState } from "react";
import { Save, Settings, CheckCircle2 } from "lucide-react";
import { getCafeSettings, saveCafeSettings } from "@/lib/data/store";
import { CafeSettings } from "@/lib/types";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<CafeSettings | null>(null);
  const [isSaved, setIsSaved] = useState(false);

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
    await saveCafeSettings(settings);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  if (!settings) return null;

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

      {isSaved && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2 text-xs font-bold text-emerald-800 shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Pengaturan cafe berhasil disimpan!</span>
        </div>
      )}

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
              <label className="block text-zinc-700 font-semibold mb-1">
                Keterangan Subteks / Jam
              </label>
              <input
                type="text"
                value={settings.status_badge_subtext || "10:00 - 23:00 WIB"}
                onChange={(e) =>
                  setSettings({ ...settings, status_badge_subtext: e.target.value })
                }
                placeholder="Contoh: 10:00 - 23:00 WIB / Buka kembali besok"
                className="w-full px-3.5 py-2 bg-white border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
              />
            </div>
          </div>

          {/* Live Preview of Badge */}
          <div className="pt-2 border-t border-orange-200/60 flex items-center gap-3">
            <span className="text-[11px] text-zinc-500 font-medium">Preview Badge:</span>
            <div className="bg-white rounded-xl p-2 px-3.5 shadow-sm border border-zinc-200 flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                {settings.is_open_today !== false ? (
                  <>
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                  </>
                ) : (
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500" />
                )}
              </span>
              <span className="text-xs font-bold text-zinc-800">
                {settings.status_badge_text || (settings.is_open_today !== false ? "Buka Hari Ini" : "Tutup Sementara")}
              </span>
              <span className="text-[10px] text-zinc-400">
                • {settings.status_badge_subtext || "10:00 - 23:00 WIB"}
              </span>
            </div>
          </div>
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
              className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
            />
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
              className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
            />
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
            <label className="block text-zinc-700 font-semibold mb-1">
              Tautan Google Maps
            </label>
            <input
              type="text"
              value={settings.gmaps_link}
              onChange={(e) =>
                setSettings({ ...settings, gmaps_link: e.target.value })
              }
              className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-xl text-zinc-900 focus:outline-none focus:border-mene-orange"
            />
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
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white font-bold px-6 py-2.5 rounded-xl shadow active:scale-95 transition-all text-xs"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Pengaturan Cafe</span>
          </button>
        </div>
      </form>
    </div>
  );
}
