export interface WeddingProfile {
  coupleNames: string;
  nicknames: string;
  city: string;
  dateRange: string;
  shortDateRange: string;
  hashtag: string;
  confirmedGuests: number;
  totalInvited: number;
  pendingRsvps: number;
  rsvpDueLabel: string;
}

export interface Ceremony {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM (24h)
  endTime: string; // HH:MM (24h)
  venueName: string;
  venueAddress: string;
  isMuhurat: boolean;
  reminderChannel: string;
}

export const EMPTY_WEDDING: WeddingProfile = {
  coupleNames: "",
  nicknames: "",
  city: "",
  dateRange: "",
  shortDateRange: "",
  hashtag: "",
  confirmedGuests: 0,
  totalInvited: 0,
  pendingRsvps: 0,
  rsvpDueLabel: "",
};

export function isWeddingProfileConfigured(wedding: WeddingProfile): boolean {
  return Boolean(wedding.coupleNames.trim());
}

export const CEREMONY_PRESETS = [
  "Haldi",
  "Mehendi",
  "Sangeet",
  "Baraat",
  "Muhurat / Pheras",
  "Reception",
  "Custom",
] as const;

export function toMinutes(time24: string): number {
  const [h, m] = time24.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function isEndAfterStart(startTime: string, endTime: string): boolean {
  return toMinutes(endTime) > toMinutes(startTime);
}

/**
 * Compares on the same date; touching end/start times do NOT overlap.
 */
export function findOverlappingCeremonies(
  candidate: Pick<Ceremony, "date" | "startTime" | "endTime">,
  ceremonies: Ceremony[],
  excludeId?: string
): Ceremony[] {
  const cStart = toMinutes(candidate.startTime);
  const cEnd = toMinutes(candidate.endTime);
  if (cEnd <= cStart) return [];

  return ceremonies.filter((existing) => {
    if (excludeId && existing.id === excludeId) return false;
    if (existing.date !== candidate.date) return false;
    const eStart = toMinutes(existing.startTime);
    const eEnd = toMinutes(existing.endTime);
    return cStart < eEnd && eStart < cEnd;
  });
}

export function formatTime12h(time24: string): string {
  const [hRaw, mRaw] = time24.split(":").map(Number);
  if (Number.isNaN(hRaw) || Number.isNaN(mRaw)) return time24;
  const suffix = hRaw >= 12 ? "PM" : "AM";
  const hour12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
  const mins = String(mRaw).padStart(2, "0");
  return `${hour12}:${mins} ${suffix}`;
}

export function formatTimeRange12h(startTime: string, endTime: string): string {
  const [sh] = startTime.split(":").map(Number);
  const [eh] = endTime.split(":").map(Number);
  const startSuffix = sh >= 12 ? "PM" : "AM";
  const endSuffix = eh >= 12 ? "PM" : "AM";

  const startFormatted = formatTime12h(startTime);
  const endFormatted = formatTime12h(endTime);

  if (startSuffix === endSuffix) {
    return `${startFormatted.replace(` ${startSuffix}`, "")}–${endFormatted}`;
  }
  return `${startFormatted}–${endFormatted}`;
}

export function getTimeOfDayLabel(startTime: string): string {
  const [h] = startTime.split(":").map(Number);
  if (h < 12) return "Morning";
  if (h < 16) return "Afternoon";
  return "Evening";
}

export function formatDayHeading(dateIso: string): string {
  const [y, m, d] = dateIso.split("-").map(Number);
  const dateObj = new Date(Date.UTC(y, m - 1, d));
  const weekday = dateObj.toLocaleDateString("en-IN", {
    weekday: "long",
    timeZone: "UTC",
  });
  const day = dateObj.toLocaleDateString("en-IN", {
    day: "numeric",
    timeZone: "UTC",
  });
  const month = dateObj.toLocaleDateString("en-IN", {
    month: "long",
    timeZone: "UTC",
  });
  return `${weekday}, ${day} ${month}`;
}

export function formatShortDate(dateIso: string): string {
  const [y, m, d] = dateIso.split("-").map(Number);
  const dateObj = new Date(Date.UTC(y, m - 1, d));
  return dateObj.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export function formatShortDateWithYear(dateIso: string): string {
  const [y, m, d] = dateIso.split("-").map(Number);
  const dateObj = new Date(Date.UTC(y, m - 1, d));
  return dateObj.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function getPreviousDayShortDate(dateIso: string): string {
  const [y, m, d] = dateIso.split("-").map(Number);
  const dateObj = new Date(Date.UTC(y, m - 1, d - 1));
  return dateObj.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export function computeMuhuratCountdown(
  dateIso: string,
  startTime: string,
  nowMs: number = Date.now()
): string {
  if (!dateIso || !startTime) return "Set Muhurat";
  const target = new Date(`${dateIso}T${startTime}:00+05:30`);
  const diffMs = target.getTime() - nowMs;
  if (Number.isNaN(diffMs)) return "Set Muhurat";
  if (diffMs <= 0) return "Celebration time";

  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const mins = totalMinutes % 60;

  return `${days} ${days === 1 ? "day" : "days"}  ${String(hours).padStart(
    2,
    "0"
  )}h  ${String(mins).padStart(2, "0")}m`;
}

export function deriveDateRangeFromCeremonies(ceremonies: Ceremony[]): string {
  if (ceremonies.length === 0) return "";
  const sorted = sortCeremoniesChronologically(ceremonies);
  const first = sorted[0].date;
  const last = sorted[sorted.length - 1].date;
  if (first === last) return formatShortDateWithYear(first);
  return `${formatShortDate(first)} – ${formatShortDateWithYear(last)}`;
}

export function sortCeremoniesChronologically(ceremonies: Ceremony[]): Ceremony[] {
  return [...ceremonies].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return toMinutes(a.startTime) - toMinutes(b.startTime);
  });
}

export function groupCeremoniesByDate(
  ceremonies: Ceremony[]
): Array<{ date: string; heading: string; items: Ceremony[] }> {
  const sorted = sortCeremoniesChronologically(ceremonies);
  const map = new Map<string, Ceremony[]>();
  for (const item of sorted) {
    const list = map.get(item.date) ?? [];
    list.push(item);
    map.set(item.date, list);
  }
  return Array.from(map.entries()).map(([date, items]) => ({
    date,
    heading: formatDayHeading(date),
    items,
  }));
}
