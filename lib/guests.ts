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
}

export function isValidWhatsAppPhone(phone: string): boolean {
  const trimmed = phone.trim();
  return /^\+\d{1,3}[\s-]?\d{4,5}[\s-]?\d{4,6}$/.test(trimmed);
}

export const INITIAL_GUESTS: Guest[] = [
  {
    id: "g-1",
    name: "Meera Sharma",
    phone: "+91 98290 11234",
    side: "bride",
    group: "Family",
    rsvpStatus: "Yes",
    lastWhatsappSent: "Today, 10:15 AM (T-7d)",
    rsvpToken: "meera-sharma-101",
  },
  {
    id: "g-2",
    name: "Kavita Singhania",
    phone: "+91 98111 45092",
    side: "bride",
    group: "VIP",
    rsvpStatus: "Yes",
    lastWhatsappSent: "Today, 10:15 AM (T-7d)",
    rsvpToken: "kavita-singhania-102",
  },
  {
    id: "g-3",
    name: "Neha Agarwal",
    phone: "+91 99200 77810",
    side: "bride",
    group: "Friend",
    rsvpStatus: "Pending",
    lastWhatsappSent: "Today, 10:15 AM (T-7d)",
    rsvpToken: "neha-agarwal-103",
  },
  {
    id: "g-4",
    name: "Rajeshwari Devi",
    phone: "+91 94140 33219",
    side: "bride",
    group: "Family",
    rsvpStatus: "Yes",
    lastWhatsappSent: "Today, 10:15 AM (T-7d)",
    rsvpToken: "rajeshwari-devi-104",
  },
  {
    id: "g-5",
    name: "Ananya Kapoor",
    phone: "+91 98201 66540",
    side: "bride",
    group: "Friend",
    rsvpStatus: "No",
    lastWhatsappSent: "Today, 10:15 AM (T-7d)",
    rsvpToken: "ananya-kapoor-105",
  },
  {
    id: "g-6",
    name: "Vikramaditya Rao",
    phone: "+91 97650 88421",
    side: "bride",
    group: "VIP",
    rsvpStatus: "Pending",
    lastWhatsappSent: "Today, 10:15 AM (T-7d)",
    rsvpToken: "vikramaditya-rao-106",
  },
  {
    id: "g-7",
    name: "Pooja Malhotra",
    phone: "9810234567",
    side: "bride",
    group: "Friend",
    rsvpStatus: "Pending",
    lastWhatsappSent: null,
    rsvpToken: "pooja-malhotra-107",
  },
  {
    id: "g-8",
    name: "Siddharth Verma",
    phone: "+91 98100 22314",
    side: "groom",
    group: "Family",
    rsvpStatus: "Yes",
    lastWhatsappSent: "Today, 10:20 AM (T-7d)",
    rsvpToken: "siddharth-verma-201",
  },
  {
    id: "g-9",
    name: "Arjun Malhotra",
    phone: "+91 98990 44120",
    side: "groom",
    group: "Friend",
    rsvpStatus: "Yes",
    lastWhatsappSent: "Today, 10:20 AM (T-7d)",
    rsvpToken: "arjun-malhotra-202",
  },
  {
    id: "g-10",
    name: "Harshvardhan Joshi",
    phone: "+91 99102 67890",
    side: "groom",
    group: "VIP",
    rsvpStatus: "Pending",
    lastWhatsappSent: "Today, 10:20 AM (T-7d)",
    rsvpToken: "harshvardhan-joshi-203",
  },
  {
    id: "g-11",
    name: "Devika Nair",
    phone: "+91 97111 33445",
    side: "groom",
    group: "Friend",
    rsvpStatus: "No",
    lastWhatsappSent: "Today, 10:20 AM (T-7d)",
    rsvpToken: "devika-nair-204",
  },
];

export function parseGuestCsv(csvText: string, side: GuestSide): Guest[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  const startIdx = /^name\s*,/i.test(lines[0]) ? 1 : 0;
  const imported: Guest[] = [];

  for (let i = startIdx; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.trim());
    const name = cols[0];
    const phone = cols[1] ?? "";
    const rawGroup = cols[2] ?? "Family";
    const group: GuestGroup =
      rawGroup === "VIP" || rawGroup === "Friend" ? rawGroup : "Family";

    if (!name) continue;
    imported.push({
      id: `csv-${Date.now()}-${i}`,
      name,
      phone,
      side,
      group,
      rsvpStatus: "Pending",
      lastWhatsappSent: null,
      rsvpToken: `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${i}`,
    });
  }

  return imported;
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
