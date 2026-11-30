"use client";

import { ProductTour, TourStep } from "@/components/workspace/product-tour";

const STUDIO_TOUR_STEPS: TourStep[] = [
  {
    target: "studio-couple-names",
    title: "Couple Names & Nicknames",
    badge: "Click / Input",
    description:
      "Auto-synced from Page 01 when set, or type your names & nicknames here to personalize the poster headline and hashtag suggestions.",
  },
  {
    target: "studio-ceremony-vibe",
    title: "Ceremony & Vibe / Theme",
    badge: "View Toggle",
    description:
      "Pick a specific ceremony (for single-event cards) and select a Vibe / Theme (Royal, Minimalist, Floral, etc.) to guide the poster's visual direction.",
  },
  {
    target: "studio-muhurat-sync",
    title: "Auto-Synced Muhurat & Venue",
    badge: "Event / Status",
    description:
      "Pulls your live Muhurat timing, dates, and venue directly from 01 / Ceremony & Muhurat so every invite stays accurate.",
  },
  {
    target: "studio-hashtags",
    title: "Select, Add, or Generate Hashtags",
    badge: "Click / Action",
    description:
      "Select an active hashtag chip, add your own custom hashtag, or click 'Generate Hashtags' to get tailored ideas. The active hashtag is embedded in every poster and share caption.",
  },
  {
    target: "studio-design-notes",
    title: "Design Notes (Optional)",
    badge: "Click / Input",
    description:
      "Add optional visual instructions (like marigold arches, ivory & gold palette, or palace courtyard motifs) to guide the Cloudflare Worker's image prompt.",
  },
  {
    target: "studio-generate-actions",
    title: "Generate Ceremony vs Full Event Poster",
    badge: "Click / Action",
    description:
      "Calls your Cloudflare Worker (using CLOUDFLARE_WORKER_URL and CLOUDFLARE_WORKER_SECRET) to design either a single-ceremony invite or a full-wedding invitation.",
  },
  {
    target: "studio-canvas-share",
    title: "Share & Download Actions",
    badge: "Click / Action",
    description:
      "Send a pre-filled Muhurat + hashtag invite via WhatsApp, download the poster as PNG, or copy the formatted Instagram / FB caption.",
  },
];

interface StudioTourProps {
  open: boolean;
  onClose: () => void;
}

export function StudioTour({ open, onClose }: StudioTourProps) {
  return (
    <ProductTour
      open={open}
      tourName="02 · AI Creative Studio Product Tour"
      steps={STUDIO_TOUR_STEPS}
      onClose={onClose}
    />
  );
}
