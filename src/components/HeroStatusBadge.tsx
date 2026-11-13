"use client";

import { useEffect, useState } from "react";
import { getCafeSettings } from "@/lib/data/store";
import { CafeSettings } from "@/lib/types";

interface HeroStatusBadgeProps {
  initialSettings?: Partial<CafeSettings>;
}

export default function HeroStatusBadge({ initialSettings }: HeroStatusBadgeProps) {
  const [settings, setSettings] = useState<Partial<CafeSettings>>(
    initialSettings || {
      is_open_today: true,
      status_badge_text: "Buka Hari Ini",
      status_badge_subtext: "10:00 - 23:00 WIB",
    }
  );

  useEffect(() => {
    async function refresh() {
      const live = await getCafeSettings();
      setSettings(live);
    }
    refresh();

    // Re-check every 30 seconds for live updates
    const interval = setInterval(refresh, 30000);
    return () => clearInterval(interval);
  }, []);

  const isOpen = settings.is_open_today !== false;
  const text = settings.status_badge_text || (isOpen ? "Buka Hari Ini" : "Tutup Sementara");
  const subtext = settings.status_badge_subtext || (isOpen ? "10:00 - 23:00 WIB" : "Akan buka kembali besok");

  return (
    <div className="absolute -top-4 -right-2 sm:-right-4 bg-white/95 backdrop-blur-md rounded-2xl p-2.5 px-4 shadow-xl border border-zinc-200/80 flex items-center gap-2 animate-float-slow z-20">
      <span className="relative flex h-2.5 w-2.5">
        {isOpen ? (
          <>
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </>
        ) : (
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
        )}
      </span>
      <span className="text-xs font-bold text-zinc-800">{text}</span>
      <span className="text-[10px] text-zinc-400">• {subtext}</span>
    </div>
  );
}
