export type LeadHours = 24 | 12 | 6 | 4 | 2;

export interface ReminderRule {
  id: string;
  ceremonyName: string;
  dateTimeIso: string; // e.g. 2027-02-14T10:00
  displayDateTime: string;
  leadHours: LeadHours;
  isMuhurat?: boolean;
}

export type DeliveryStatus = "Queued" | "Sent" | "Failed";

export interface ReminderLogEntry {
  id: string;
  guestName: string;
  ceremonyLabel: string;
  channel: "WhatsApp";
  status: DeliveryStatus;
  timestamp: string;
}

export const LEAD_HOUR_OPTIONS: LeadHours[] = [24, 12, 6, 4, 2];

export const INITIAL_REMINDER_RULES: ReminderRule[] = [
  {
    id: "rem-haldi",
    ceremonyName: "Haldi & Phoolon Ki Holi",
    dateTimeIso: "2027-02-14T10:00",
    displayDateTime: "14 Feb · 10:00 AM IST",
    leadHours: 24,
  },
  {
    id: "rem-mehendi",
    ceremonyName: "Mehendi Afternoon",
    dateTimeIso: "2027-02-14T16:00",
    displayDateTime: "14 Feb · 4:00 PM IST",
    leadHours: 6,
  },
  {
    id: "rem-sangeet",
    ceremonyName: "Sangeet Night",
    dateTimeIso: "2027-02-15T19:30",
    displayDateTime: "15 Feb · 7:30 PM IST",
    leadHours: 12,
  },
  {
    id: "rem-muhurat",
    ceremonyName: "Muhurat / Pheras",
    dateTimeIso: "2027-02-16T19:30",
    displayDateTime: "16 Feb · 7:30 PM IST",
    leadHours: 4,
    isMuhurat: true,
  },
  {
    id: "rem-reception",
    ceremonyName: "Grand Reception",
    dateTimeIso: "2027-02-16T21:00",
    displayDateTime: "16 Feb · 9:00 PM IST",
    leadHours: 2,
  },
];

export const INITIAL_REMINDER_LOGS: ReminderLogEntry[] = [
  {
    id: "log-1",
    guestName: "Meera Sharma",
    ceremonyLabel: "Haldi (24h)",
    channel: "WhatsApp",
    status: "Queued",
    timestamp: "13 Feb, 10:00 AM",
  },
  {
    id: "log-2",
    guestName: "Kavita Singhania",
    ceremonyLabel: "T-7d RSVP",
    channel: "WhatsApp",
    status: "Sent",
    timestamp: "Today, 10:15 AM",
  },
  {
    id: "log-3",
    guestName: "Neha Agarwal",
    ceremonyLabel: "T-7d RSVP",
    channel: "WhatsApp",
    status: "Sent",
    timestamp: "Today, 10:15 AM",
  },
  {
    id: "log-4",
    guestName: "Vikramaditya Rao",
    ceremonyLabel: "T-7d RSVP",
    channel: "WhatsApp",
    status: "Sent",
    timestamp: "Today, 10:15 AM",
  },
  {
    id: "log-5",
    guestName: "Rajeshwari Devi",
    ceremonyLabel: "Muhurat (4h)",
    channel: "WhatsApp",
    status: "Queued",
    timestamp: "16 Feb, 3:30 PM",
  },
];

export function computeSendTimeLabel(
  dateTimeIso: string,
  leadHours: LeadHours
): string {
  const [datePart, timePart] = dateTimeIso.split("T");
  const [y, m, d] = datePart.split("-").map(Number);
  const [h, min] = timePart.split(":").map(Number);

  const utcMs = Date.UTC(y, m - 1, d, h, min) - leadHours * 60 * 60 * 1000;
  const sendDate = new Date(utcMs);

  const dayStr = sendDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  const hour24 = sendDate.getUTCHours();
  const mins = String(sendDate.getUTCMinutes()).padStart(2, "0");
  const suffix = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;

  return `${dayStr}, ${hour12}:${mins} ${suffix}`;
}
