"use client";

import { ProductTour, TourStep } from "@/components/workspace/product-tour";

const CEREMONIES_TOUR_STEPS: TourStep[] = [
  {
    target: "ceremonies-wedding-banner",
    title: "Wedding Overview & Setup",
    badge: "Click / Action",
    description:
      "Click 'Set up wedding details' (or 'Edit wedding details') to add your couple names, nicknames, city, dates, and official hashtag. Changes sync automatically to the sidebar and AI Creative Studio.",
  },
  {
    target: "ceremonies-muhurat-countdown",
    title: "Live Muhurat Countdown & Button",
    badge: "Event / Status",
    description:
      "Shows a live India Standard Time (IST) countdown to your primary auspicious ritual. Click 'Set Muhurat' or 'Edit Muhurat' to designate which ceremony drives this countdown and gold highlight.",
  },
  {
    target: "ceremonies-stats-strip",
    title: "Celebration & RSVP Summary",
    badge: "Event / Status",
    description:
      "Tracks your total scheduled ceremonies, unique celebration days, confirmed guests, and pending RSVPs at a glance.",
  },
  {
    target: "ceremonies-view-toggle",
    title: "Timeline / Calendar View Toggle",
    badge: "View Toggle",
    description:
      "Switch between Timeline (chronological day-by-day list with reminder badges) and Calendar (multi-day column grid).",
  },
  {
    target: "ceremonies-add-button",
    title: "+ Add Ceremony",
    badge: "Click / Action",
    description:
      "Opens the ceremony editor with presets (Haldi, Mehendi, Sangeet, Baraat, Reception) or Custom. Automatically checks for IST time overlaps and lets you 'Adjust time' or 'Save with overlap'.",
  },
  {
    target: "ceremonies-timeline-area",
    title: "Ceremony Cards & Reminder Events",
    badge: "Event / Status",
    description:
      "Each card displays IST timings, venue, and its automated 'WhatsApp + SMS · T−24h' reminder schedule (or gold 'Auspicious Muhurat' badge). Click 'Edit' on any card to update or delete it.",
  },
];

interface CeremoniesTourProps {
  open: boolean;
  onClose: () => void;
}

export function CeremoniesTour({ open, onClose }: CeremoniesTourProps) {
  return (
    <ProductTour
      open={open}
      tourName="01 · Ceremony & Muhurat Product Tour"
      steps={CEREMONIES_TOUR_STEPS}
      onClose={onClose}
    />
  );
}
