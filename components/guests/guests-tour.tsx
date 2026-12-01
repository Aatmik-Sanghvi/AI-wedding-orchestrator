"use client";

import { ProductTour, TourStep } from "@/components/workspace/product-tour";

const GUESTS_TOUR_STEPS: TourStep[] = [
  {
    target: "guests-side-control",
    title: "Single-Side Guest List",
    badge: "Side Selection",
    description:
      "Choose whether you are planning for the Bride's side or Groom's side. Each side manages its own guests separately, and you can switch sides anytime from the header.",
  },
  {
    target: "guests-kpi-bar",
    title: "RSVP & WhatsApp Summary",
    badge: "Live Stats",
    description:
      "Tracks total invited guests, valid WhatsApp numbers (with country code), confirmed (Yes), declined (No), and pending RSVPs at a glance.",
  },
  {
    target: "guests-actions-bar",
    title: "Import CSV or Add Guests",
    badge: "Click / Action",
    description:
      "Upload a CSV file (use 'Download sample CSV' for the format) or click '+ Add Guest' to add households one by one.",
  },
  {
    target: "guests-rsvp-blast",
    title: "T-7d WhatsApp RSVP Blast",
    badge: "Automation",
    description:
      "Send T-7d WhatsApp RSVP reminders to all guests with valid country-coded phone numbers. Guests missing a country code are flagged to fix first.",
  },
  {
    target: "guests-table-area",
    title: "Guest List, Filters & Personal Links",
    badge: "Search & Copy",
    description:
      "Search by name or phone, filter by Family, Friend, or VIP, fix invalid phone numbers, and copy each guest's personal RSVP link.",
  },
];

interface GuestsTourProps {
  open: boolean;
  onClose: () => void;
}

export function GuestsTour({ open, onClose }: GuestsTourProps) {
  return (
    <ProductTour
      open={open}
      tourName="04 · Guest List & RSVPs Product Tour"
      steps={GUESTS_TOUR_STEPS}
      onClose={onClose}
    />
  );
}
