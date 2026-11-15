import { CafeSettings } from "./types";

export interface CafeLiveStatus {
  isOpen: boolean;
  statusText: string;
  subtext: string;
  isOutsideHours: boolean;
  currentSchedule: string;
  openLabel?: string;
  closeLabel?: string;
}

/**
 * Parses a time range string like "10:00 - 23:00 WIB" or "09:00 - 24:00"
 */
export function parseOpeningHours(hoursStr?: string): {
  openMinutes: number;
  closeMinutes: number;
  openLabel: string;
  closeLabel: string;
} | null {
  if (!hoursStr) return null;
  const match = hoursStr.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
  if (!match) return null;

  const openH = parseInt(match[1], 10);
  const openM = parseInt(match[2], 10);
  const closeH = parseInt(match[3], 10);
  const closeM = parseInt(match[4], 10);

  const openMinutes = openH * 60 + openM;
  // If closeHour is 24 or 0 (when open > 0), treat as 1440 (midnight)
  const closeMinutes =
    closeH === 24 || (closeH === 0 && openH > 0) ? 1440 : closeH * 60 + closeM;

  const pad = (n: number) => n.toString().padStart(2, "0");
  const openLabel = `${pad(openH)}:${pad(openM)}`;
  const closeLabel = `${pad(closeH)}:${pad(closeM)}`;

  return { openMinutes, closeMinutes, openLabel, closeLabel };
}

/**
 * Evaluates live cafe status considering WIB (+7) timezone and configured opening hours.
 */
export function getCafeLiveStatus(
  settings?: Partial<CafeSettings> | null,
  nowDate?: Date
): CafeLiveStatus {
  // 1. If admin manually set cafe as closed for the day
  if (settings?.is_open_today === false) {
    return {
      isOpen: false,
      statusText: settings.status_badge_text || "Tutup Sementara",
      subtext: settings.status_badge_subtext || "Libur / Tutup Hari Ini",
      isOutsideHours: false,
      currentSchedule: "Tutup",
    };
  }

  // 2. Current time in Asia/Jakarta (WIB, UTC+7)
  const now = nowDate || new Date();
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    hour12: false,
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
  });

  const parts = formatter.formatToParts(now);
  let weekdayStr = "Mon";
  let hourStr = "12";
  let minuteStr = "0";

  for (const part of parts) {
    if (part.type === "weekday") weekdayStr = part.value;
    if (part.type === "hour") hourStr = part.value;
    if (part.type === "minute") minuteStr = part.value;
  }

  const currentMinutes = parseInt(hourStr, 10) * 60 + parseInt(minuteStr, 10);
  const isWeekend = weekdayStr === "Sat" || weekdayStr === "Sun";

  const scheduleStr = isWeekend
    ? settings?.opening_hours?.weekends || "09:00 - 24:00 WIB"
    : settings?.opening_hours?.weekdays || "10:00 - 23:00 WIB";

  const parsed = parseOpeningHours(scheduleStr);

  if (!parsed) {
    return {
      isOpen: true,
      statusText: settings?.status_badge_text || "Buka Hari Ini",
      subtext: settings?.status_badge_subtext || scheduleStr,
      isOutsideHours: false,
      currentSchedule: scheduleStr,
    };
  }

  const { openMinutes, closeMinutes, openLabel, closeLabel } = parsed;

  // Check if current time is within open hours
  if (currentMinutes >= openMinutes && currentMinutes < closeMinutes) {
    // CURRENTLY OPEN
    return {
      isOpen: true,
      statusText: settings?.status_badge_text || "Buka Hari Ini",
      subtext:
        !settings?.status_badge_subtext ||
        settings.status_badge_subtext.toLowerCase().includes("tutup")
          ? `${openLabel} - ${closeLabel} WIB`
          : settings.status_badge_subtext,
      isOutsideHours: false,
      currentSchedule: scheduleStr,
      openLabel,
      closeLabel,
    };
  } else if (currentMinutes < openMinutes) {
    // NOT OPEN YET TODAY (MORNING BEFORE OPENING)
    return {
      isOpen: false,
      statusText: "Tutup",
      subtext: `Buka pukul ${openLabel} WIB`,
      isOutsideHours: true,
      currentSchedule: scheduleStr,
      openLabel,
      closeLabel,
    };
  } else {
    // ALREADY CLOSED FOR TODAY (LATE NIGHT AFTER CLOSING)
    return {
      isOpen: false,
      statusText: "Tutup",
      subtext: "Buka kembali besok",
      isOutsideHours: true,
      currentSchedule: scheduleStr,
      openLabel,
      closeLabel,
    };
  }
}

