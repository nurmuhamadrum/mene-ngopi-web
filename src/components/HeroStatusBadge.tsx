"use client";

import { useEffect, useState } from "react";
import { getCafeSettings } from "@/lib/data/store";
import { CafeSettings } from "@/lib/types";
import { getCafeLiveStatus } from "@/lib/opening-hours";

interface HeroStatusBadgeProps {
  initialSettings?: Partial<CafeSettings>;
}

export default function HeroStatusBadge({ initialSettings }: HeroStatusBadgeProps) {
  const [settings, setSettings] = useState<Partial<CafeSettings>>(
    initialSettings || {
      is_open_today: true,
      status_badge_text: "Buka Hari Ini",
      status_badge_subtext: "10:00 - 23:00 WIB",
      opening_hours: {
        weekdays: "10:00 - 23:00 WIB",
        weekends: "09:00 - 24:00 WIB",
      },
    }
  );

  useEffect(() => {
    async function refresh() {
      const live = await getCafeSettings();
      setSettings(live);
    }
    refresh();

    const handleUpdate = (e?: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent?.detail) {
        setSettings(customEvent.detail);
      } else {
        refresh();
      }
    };

    window.addEventListener("mene_settings_updated", handleUpdate);

    // Re-check every 30 seconds for live updates (auto close/open transitions)
    const interval = setInterval(refresh, 30000);
    return () => {
      window.removeEventListener("mene_settings_updated", handleUpdate);
      clearInterval(interval);
    };
  }, []);

  const live = getCafeLiveStatus(settings);

  return (
    <div className="absolute -top-4 -right-2 sm:-right-4 bg-white/95 backdrop-blur-md rounded-2xl p-2.5 px-4 shadow-xl border border-zinc-200/80 flex items-center gap-2 animate-float-slow z-20">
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
      <span className="text-xs font-bold text-zinc-800">{live.statusText}</span>
      <span className="text-[10px] text-zinc-400">• {live.subtext}</span>
    </div>
  );
}
