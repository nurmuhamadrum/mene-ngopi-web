import { VisitorLog, AnalyticsSummary } from "@/lib/types";

// Helper to detect device type
export function getDeviceType(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  const ua = navigator.userAgent.toLowerCase();
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
    return "tablet";
  }
  if (
    /Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/i.test(
      ua
    )
  ) {
    return "mobile";
  }
  return "desktop";
}

// Helper to detect simple browser name
export function getBrowserName(): string {
  if (typeof window === "undefined") return "Unknown";
  const ua = navigator.userAgent;
  if (ua.includes("Firefox/")) return "Firefox";
  if (ua.includes("Edg/")) return "Edge";
  if (ua.includes("Chrome/")) return "Chrome";
  if (ua.includes("Safari/")) return "Safari";
  if (ua.includes("Opera") || ua.includes("OPR/")) return "Opera";
  return "Other";
}

// Helper to detect Operating System
export function getOperatingSystem(): string {
  if (typeof window === "undefined") return "Unknown";
  const ua = navigator.userAgent;
  if (/Windows/i.test(ua)) return "Windows";
  if (/Android/i.test(ua)) return "Android";
  if (/iPhone|iPad|iPod/i.test(ua)) return "iOS";
  if (/Mac OS X|Macintosh/i.test(ua)) return "macOS";
  if (/Linux/i.test(ua)) return "Linux";
  return "Other";
}

// Helper to get or create anonymous persistent session ID
export function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "server-session";
  const storageKey = "mene_visitor_session_id";
  try {
    let sessionId = window.localStorage.getItem(storageKey);
    if (!sessionId) {
      sessionId = "v_" + Math.random().toString(36).substring(2, 11) + "_" + Date.now().toString(36);
      window.localStorage.setItem(storageKey, sessionId);
    }
    return sessionId;
  } catch {
    return "anon_" + Math.random().toString(36).substring(2, 9);
  }
}

// Parse traffic source based on URL search parameters and referrer
export function detectTrafficSource(
  searchParams: URLSearchParams,
  referrer: string
): { source: string; tableNumber: string | null } {
  // Check QR Meja parameter (e.g. ?table=05 or ?source=qr or ?meja=5)
  const table =
    searchParams.get("table") ||
    searchParams.get("meja") ||
    searchParams.get("table_number");

  if (table || searchParams.get("source") === "qr" || searchParams.get("utm_source") === "qr") {
    return { source: "qr_table", tableNumber: table || null };
  }

  // Check UTM parameters
  const utmSource = searchParams.get("utm_source")?.toLowerCase();
  if (utmSource?.includes("instagram")) return { source: "instagram", tableNumber: null };
  if (utmSource?.includes("tiktok")) return { source: "tiktok", tableNumber: null };
  if (utmSource?.includes("google") || utmSource?.includes("gmaps"))
    return { source: "google", tableNumber: null };

  // Check Referrer
  if (referrer) {
    const ref = referrer.toLowerCase();
    if (ref.includes("instagram.com") || ref.includes("l.instagram.com"))
      return { source: "instagram", tableNumber: null };
    if (ref.includes("tiktok.com")) return { source: "tiktok", tableNumber: null };
    if (ref.includes("google.") || ref.includes("maps.google") || ref.includes("goo.gl"))
      return { source: "google", tableNumber: null };
    if (ref.includes("facebook.com")) return { source: "facebook", tableNumber: null };
    if (ref.includes("twitter.com") || ref.includes("x.com"))
      return { source: "twitter", tableNumber: null };
    if (ref.includes("whatsapp")) return { source: "whatsapp", tableNumber: null };
  }

  return { source: "direct", tableNumber: null };
}

// Calculate comprehensive Analytics Summary from raw visitor logs
export function processAnalyticsData(logs: VisitorLog[]): AnalyticsSummary {
  const totalPageviews = logs.length;

  const uniqueSessionSet = new Set<string>();
  logs.forEach((log) => uniqueSessionSet.add(log.session_id));
  const uniqueVisitors = uniqueSessionSet.size;

  // Filter today's date in local time YYYY-MM-DD
  const now = new Date();
  const todayStr = now.toISOString().split("T")[0];

  const todayLogs = logs.filter((log) => {
    try {
      const d = new Date(log.created_at);
      return d.toISOString().split("T")[0] === todayStr;
    } catch {
      return false;
    }
  });

  const todayPageviews = todayLogs.length;
  const todayUniqueSet = new Set<string>();
  todayLogs.forEach((log) => todayUniqueSet.add(log.session_id));
  const todayUniqueVisitors = todayUniqueSet.size;

  // QR scans
  const qrScansTotal = logs.filter((l) => l.source === "qr_table").length;
  const todayQrScans = todayLogs.filter((l) => l.source === "qr_table").length;

  // Top Pages
  const pageMap: Record<string, number> = {};
  logs.forEach((l) => {
    const path = l.path.split("?")[0] || "/";
    pageMap[path] = (pageMap[path] || 0) + 1;
  });
  const topPages = Object.entries(pageMap)
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // Source Distribution
  const sourceLabels: Record<string, string> = {
    qr_table: "QR Barcode Meja",
    direct: "Akses Langsung",
    instagram: "Instagram",
    tiktok: "TikTok",
    google: "Google / Maps",
    whatsapp: "WhatsApp",
    facebook: "Facebook",
    other: "Lainnya",
  };

  const sourceMap: Record<string, number> = {};
  logs.forEach((l) => {
    const src = l.source || "direct";
    sourceMap[src] = (sourceMap[src] || 0) + 1;
  });

  const sourceDistribution = Object.entries(sourceMap)
    .map(([source, count]) => ({
      source,
      label: sourceLabels[source] || source,
      count,
      percentage: totalPageviews > 0 ? Math.round((count / totalPageviews) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  // Device Distribution
  const deviceMap: Record<string, number> = { mobile: 0, tablet: 0, desktop: 0 };
  logs.forEach((l) => {
    const dev = (l.device_type || "desktop") as "mobile" | "tablet" | "desktop";
    if (deviceMap[dev] !== undefined) deviceMap[dev]++;
    else deviceMap.desktop++;
  });

  const deviceDistribution = [
    {
      device: "Mobile Smartphone",
      count: deviceMap.mobile,
      percentage: totalPageviews > 0 ? Math.round((deviceMap.mobile / totalPageviews) * 100) : 0,
    },
    {
      device: "Desktop / PC",
      count: deviceMap.desktop,
      percentage: totalPageviews > 0 ? Math.round((deviceMap.desktop / totalPageviews) * 100) : 0,
    },
    {
      device: "Tablet",
      count: deviceMap.tablet,
      percentage: totalPageviews > 0 ? Math.round((deviceMap.tablet / totalPageviews) * 100) : 0,
    },
  ];

  // Daily views last 7 days
  const dailyViews: { date: string; label: string; views: number; visitors: number }[] = [];
  const dayNames = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const label = `${dayNames[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}`;

    const matchingLogs = logs.filter((l) => {
      try {
        return new Date(l.created_at).toISOString().split("T")[0] === dateStr;
      } catch {
        return false;
      }
    });

    const dayUnique = new Set<string>();
    matchingLogs.forEach((l) => dayUnique.add(l.session_id));

    dailyViews.push({
      date: dateStr,
      label,
      views: matchingLogs.length,
      visitors: dayUnique.size,
    });
  }

  // Recent visits (latest 20)
  const recentVisits = [...logs].slice(0, 25);

  return {
    totalPageviews,
    uniqueVisitors,
    todayPageviews,
    todayUniqueVisitors,
    qrScansTotal,
    todayQrScans,
    topPages,
    sourceDistribution,
    deviceDistribution,
    dailyViews,
    recentVisits,
  };
}
