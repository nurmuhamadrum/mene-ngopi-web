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
    const interval = setInterval(refresh, 30000);
    return () => {
      window.removeEventListener("mene_settings_updated", handleUpdate);
      clearInterval(interval);
    };
  }, []);

  const live = getCafeLiveStatus(settings);

  return (
    <div className="inline-flex items-center gap-2 text-xs text-zinc-600">
      <span
        className={`inline-block w-2 h-2 rounded-full ${
          live.isOpen ? "bg-emerald-600" : "bg-red-600"
        }`}
      />
      <span className="font-medium text-zinc-900">{live.statusText}</span>
      <span className="text-zinc-400">/</span>
      <span className="text-zinc-500">{live.subtext}</span>
    </div>
  );
}
