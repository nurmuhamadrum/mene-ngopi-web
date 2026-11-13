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
        <h1 className="text-2xl font-bold font-display text-white">
          Pengaturan Profil & Informasi Cafe
        </h1>
        <p className="text-xs text-zinc-400">
          Ubah informasi kontak, jam operasional, alamat maps, dan link media sosial.
        </p>
      </div>

      {isSaved && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-2 text-xs font-bold text-emerald-400">
          <CheckCircle2 className="w-4 h-4" />
          <span>Pengaturan cafe berhasil disimpan!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-zinc-950 p-6 sm:p-8 rounded-3xl border border-zinc-800 space-y-6 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-zinc-400 font-semibold mb-1">
              Nama Brand
            </label>
            <input
              type="text"
              value={settings.name}
              onChange={(e) => setSettings({ ...settings, name: e.target.value })}
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
            />
          </div>

          <div>
            <label className="block text-zinc-400 font-semibold mb-1">
              Tagline
            </label>
            <input
              type="text"
              value={settings.tagline}
              onChange={(e) =>
                setSettings({ ...settings, tagline: e.target.value })
              }
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
            />
          </div>
        </div>

        <div>
          <label className="block text-zinc-400 font-semibold mb-1">
            Deskripsi Profil Cafe
          </label>
          <textarea
            rows={2}
            value={settings.description}
            onChange={(e) =>
              setSettings({ ...settings, description: e.target.value })
            }
            className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-zinc-400 font-semibold mb-1">
              Nomor WhatsApp Kasir / Reservasi (cth: 6281234567890)
            </label>
            <input
              type="text"
              value={settings.whatsapp}
              onChange={(e) =>
                setSettings({ ...settings, whatsapp: e.target.value })
              }
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
            />
          </div>

          <div>
            <label className="block text-zinc-400 font-semibold mb-1">
              Telepon
            </label>
            <input
              type="text"
              value={settings.phone}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-zinc-400 font-semibold mb-1">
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
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
            />
          </div>

          <div>
            <label className="block text-zinc-400 font-semibold mb-1">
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
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
            />
          </div>
        </div>

        <div>
          <label className="block text-zinc-400 font-semibold mb-1">
            Alamat Lengkap Cafe
          </label>
          <input
            type="text"
            value={settings.address}
            onChange={(e) => setSettings({ ...settings, address: e.target.value })}
            className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-zinc-400 font-semibold mb-1">
              Tautan Google Maps
            </label>
            <input
              type="text"
              value={settings.gmaps_link}
              onChange={(e) =>
                setSettings({ ...settings, gmaps_link: e.target.value })
              }
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
            />
          </div>

          <div>
            <label className="block text-zinc-400 font-semibold mb-1">
              Link Instagram Resmi
            </label>
            <input
              type="text"
              value={settings.instagram}
              onChange={(e) =>
                setSettings({ ...settings, instagram: e.target.value })
              }
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
            />
          </div>
        </div>

        <div>
          <label className="block text-zinc-400 font-semibold mb-1">
            Teks Pengumuman / Banner Berjalan (Opsional)
          </label>
          <input
            type="text"
            value={settings.announcement || ""}
            onChange={(e) =>
              setSettings({ ...settings, announcement: e.target.value })
            }
            placeholder="Contoh: Promo Spesial Weekend: Diskon 20% untuk semua menu Steak!"
            className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-mene-orange"
          />
        </div>

        <div className="pt-4 border-t border-zinc-800 flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 bg-mene-orange hover:bg-mene-orange-dark text-white font-bold px-6 py-2.5 rounded-xl shadow active:scale-95 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Pengaturan Cafe</span>
          </button>
        </div>
      </form>
    </div>
  );
}

