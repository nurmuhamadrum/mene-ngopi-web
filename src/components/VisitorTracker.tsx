"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  getDeviceType,
  getBrowserName,
  getOperatingSystem,
  getOrCreateSessionId,
  detectTrafficSource,
} from "@/lib/analytics";
import { recordVisitorLog } from "@/lib/data/store";

export default function VisitorTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastRecordedRef = useRef<string>("");

  useEffect(() => {
    // Never track admin panel pages
    if (!pathname || pathname.startsWith("/admin")) {
      return;
    }

    const currentUrl = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : "");

    // Avoid double recording on same path in quick succession
    if (lastRecordedRef.current === currentUrl) {
      return;
    }
    lastRecordedRef.current = currentUrl;

    const timer = setTimeout(() => {
      try {
        const referrer = typeof document !== "undefined" ? document.referrer : "";
        const { source, tableNumber } = detectTrafficSource(
          searchParams || new URLSearchParams(),
          referrer
        );

        const screenRes =
          typeof window !== "undefined"
            ? `${window.screen.width}x${window.screen.height}`
            : undefined;

        recordVisitorLog({
          path: currentUrl,
          referrer: referrer || "",
          source,
          table_number: tableNumber,
          device_type: getDeviceType(),
          browser: getBrowserName(),
          os: getOperatingSystem(),
          screen_resolution: screenRes,
          session_id: getOrCreateSessionId(),
        });
      } catch (err) {
        // Silently fail so visitor experience is never impacted
        console.warn("Analytics beacon error:", err);
      }
    }, 350); // slight debounce for page hydration

    return () => clearTimeout(timer);
  }, [pathname, searchParams]);

  return null;
}
