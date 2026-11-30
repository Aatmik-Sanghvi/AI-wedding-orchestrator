export interface WeddingProfile {
  coupleNames: string;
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

export const INITIAL_WEDDING: WeddingProfile = {
  coupleNames: "Aanya & Rohan",
  city: "Jaipur, Rajasthan",
  dateRange: "14–16 February 2027",
  shortDateRange: "Jaipur · 14–16 Feb 2027",
  hashtag: "#RoFoundHisAanya",
  confirmedGuests: 184,
  totalInvited: 240,
  pendingRsvps: 56,
  rsvpDueLabel: "Responses due 31 Jan",
};

export const INITIAL_CEREMONIES: Ceremony[] = [
  {
    id: "haldi",
    name: "Haldi",
    date: "2027-02-14",
    startTime: "10:00",
    endTime: "12:00",
    venueName: "Courtyard, Samode Palace",
    venueAddress: "Village Samode, Chomu, Jaipur, Rajasthan 303806",
    isMuhurat: false,
    reminderChannel: "WhatsApp + SMS · T−24h",
  },
  {
    id: "mehendi",
    name: "Mehendi",
    date: "2027-02-14",
    startTime: "16:00",
    endTime: "19:00",
    venueName: "Mughal Gardens",
    venueAddress: "Samode Palace Grounds, Jaipur, Rajasthan 303806",
    isMuhurat: false,
    reminderChannel: "WhatsApp + SMS · T−24h",
  },
  {
    id: "sangeet",
    name: "Sangeet",
    date: "2027-02-15",
    startTime: "19:00",
    endTime: "22:00",
    venueName: "Sheesh Mahal",
    venueAddress: "Samode Palace, Jaipur, Rajasthan 303806",
    isMuhurat: false,
    reminderChannel: "WhatsApp + SMS · T−24h",
  },
  {
    id: "baraat",
    name: "Baraat",
    date: "2027-02-16",
    startTime: "17:30",
    endTime: "19:00",
    venueName: "Palace entrance · Samode Palace",
    venueAddress: "Village Samode, Chomu, Jaipur, Rajasthan 303806",
    isMuhurat: false,
    reminderChannel: "WhatsApp + SMS · T−24h",
  },
  {
    id: "muhurat-pheras",
    name: "Muhurat / Pheras",
    date: "2027-02-16",
    startTime: "19:30",
    endTime: "21:00",
    venueName: "Lotus Mandap · Samode Palace",
    venueAddress: "Village Samode, Chomu, Jaipur, Rajasthan 303806",
    isMuhurat: true,
    reminderChannel: "Auspicious Muhurat",
  },
  {
    id: "reception",
    name: "Reception",
    date: "2027-02-16",
    startTime: "21:30",
    endTime: "23:30",
    venueName: "Royal Ballroom · Samode Palace",
    venueAddress: "Village Samode, Chomu, Jaipur, Rajasthan 303806",
    isMuhurat: false,
    reminderChannel: "WhatsApp + SMS · T−24h",
  },
];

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

export function getPreviousDayShortDate(dateIso: string): string {
  const [y, m, d] = dateIso.split("-").map(Number);
  const dateObj = new Date(Date.UTC(y, m - 1, d - 1));
  return dateObj.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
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
