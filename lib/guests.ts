export type GuestSide = "bride" | "groom";
export type GuestGroup = "Family" | "Friend" | "VIP";
export type RsvpStatus = "Yes" | "No" | "Pending";

export interface Guest {
  id: string;
  name: string;
  phone: string;
  side: GuestSide;
  group: GuestGroup;
  rsvpStatus: RsvpStatus;
  lastWhatsappSent: string | null;
  rsvpToken: string;
  declineReason?: string | null;
}

export function isValidWhatsAppPhone(phone: string): boolean {
  const trimmed = phone.trim();
  return /^\+\d{1,3}[\s-]?\d{4,5}[\s-]?\d{4,6}$/.test(trimmed);
}

export function normalizePhoneKey(phone: string): string {
  return phone.replace(/[^\d+]/g, "");
}

export const EMPTY_GUESTS: Guest[] = [];

export function getGuestSideTitle(side: GuestSide): string {
  return side === "bride" ? "Bride's Guest List" : "Groom's Guest List";
}

export interface ParsedGuestCsvResult {
  imported: Guest[];
  duplicateCount: number;
}

export function parseGuestCsv(
  csvText: string,
  side: GuestSide,
  existingGuests: Guest[] = []
): ParsedGuestCsvResult {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return { imported: [], duplicateCount: 0 };

  const seenPhones = new Set(
    existingGuests
      .map((g) => normalizePhoneKey(g.phone))
      .filter((key) => key.length > 0)
  );

  const startIdx = /^name\s*,/i.test(lines[0]) ? 1 : 0;
  const imported: Guest[] = [];
  let duplicateCount = 0;

  for (let i = startIdx; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.trim());
    const name = cols[0];
    const rawPhone = cols[1] ?? "";
    const phone =
      rawPhone && !rawPhone.startsWith("+") ? `+${rawPhone}` : rawPhone;
    const rawGroup = cols[2] ?? "Family";
    const group: GuestGroup =
      rawGroup === "VIP" || rawGroup === "Friend" ? rawGroup : "Family";

    if (!name) continue;

    const phoneKey = normalizePhoneKey(phone);
    if (phoneKey && seenPhones.has(phoneKey)) {
      duplicateCount += 1;
      continue;
    }
    if (phoneKey) {
      seenPhones.add(phoneKey);
    }

    const suffix = Math.random().toString(36).slice(2, 6);
    imported.push({
      id: `csv-${Date.now()}-${i}-${suffix}`,
      name,
      phone,
      side,
      group,
      rsvpStatus: "Pending",
      lastWhatsappSent: null,
      rsvpToken: `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}-${i}-${suffix}`,
    });
  }

  return { imported, duplicateCount };
}

export function downloadSampleGuestCsv() {
  const sample = [
    "Name,Phone,Group",
    "Ritu Bansal,+91 98290 55112,Family",
    "Kabir Khanna,+91 98112 77889,Friend",
    "Maharaj Devendra,+91 99280 11002,VIP",
  ].join("\n");

  const blob = new Blob([sample], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "vows-hours-sample-guests.csv";
  link.click();
  URL.revokeObjectURL(url);
}
