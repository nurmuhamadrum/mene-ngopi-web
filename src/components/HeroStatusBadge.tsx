"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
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
    <Link
      href="/lokasi"
      className="inline-flex items-center gap-2 h-8 pl-3 pr-2 rounded-full bg-surface border border-hairline hover:border-hairline-strong font-ui text-xs sm:text-sm text-ink transition-colors"
    >
      <span
        className={`inline-block w-1.5 h-1.5 rounded-full shrink-0 ${
          live.isOpen ? "bg-primary" : "bg-input-border"
        }`}
      />
      <span className="font-medium">{live.statusText}</span>
      <span className="text-ink-muted hidden sm:inline">{live.subtext}</span>
      <ChevronRight className="w-3.5 h-3.5 text-ink-muted shrink-0" />
    </Link>
  );
}
