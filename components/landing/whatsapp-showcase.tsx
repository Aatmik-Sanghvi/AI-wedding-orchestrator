"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const REMINDER_HIGHLIGHTS = [
  {
    title: "T-7 Days RSVP Check-In",
    description:
      "Send zero-login personal RSVP links and one-tap Yes/No replies directly to each family.",
  },
  {
    title: "Muhurat-Anchored Nudges",
    description:
      "Trigger ceremony reminders with exact start times, auspicious windows, and venue details.",
  },
];

export function WhatsappShowcase() {
  const [rsvpChoice, setRsvpChoice] = useState<"yes" | "no" | null>(null);

  return (
    <section id="rsvps-preview" className="w-full border-y border-border bg-card">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-12 px-6 py-14 md:px-12 lg:flex-row lg:px-20 lg:py-[72px]">
        <div className="flex w-full flex-1 flex-col items-start gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center justify-center rounded-full border border-border bg-secondary px-3 py-1.5 text-[12px] font-medium leading-none text-primary">
              WhatsApp &amp; SMS Orchestration
            </span>
          </div>

          <h2 className="font-heading text-[28px] font-semibold leading-tight text-foreground sm:text-[30px]">
            Zero-Login RSVPs &amp; Ceremony Reminders on WhatsApp
          </h2>

          <p className="text-[14px] font-normal leading-[1.5] text-muted-foreground">
            Guests confirm attendance in one tap without downloading an app, and
            every response updates your live couple dashboard automatically.
          </p>

          <div className="flex w-full flex-col gap-3">
            {REMINDER_HIGHLIGHTS.map((item) => (
              <div
                key={item.title}
                className="flex w-full flex-col gap-1.5 rounded-[14px] border border-border bg-background px-5 py-4"
              >
                <p className="text-[15px] font-semibold text-foreground">
                  {item.title}
                </p>
                <p className="text-[13px] font-normal leading-[1.45] text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <Button
            render={<Link href="/workspace/guests" />}
            nativeButton={false}
            className="mt-1 h-auto rounded-full bg-primary px-5 py-2.5 text-[13px] font-semibold leading-none text-primary-foreground hover:bg-primary/90"
          >
            Manage Guest RSVPs →
          </Button>
        </div>

        <div className="flex w-full flex-col gap-4 rounded-[20px] bg-primary p-6 sm:p-7 lg:w-[540px] lg:shrink-0">
          <span className="inline-flex w-fit items-center justify-center rounded-full bg-muhurat px-3 py-1.5 text-[11px] font-medium leading-none text-muhurat-foreground">
            Live WhatsApp &amp; SMS preview
          </span>

          <h3 className="font-heading text-[24px] font-semibold leading-tight text-primary-foreground">
            T-7 Days RSVP &amp; Ceremony Reminder
          </h3>

          <div className="flex w-full flex-col gap-3 rounded-[14px] bg-card px-5 py-4">
            <p className="text-[12px] font-medium text-success-foreground">
              Vows &amp; Hours • WhatsApp
            </p>

            <div className="space-y-2 text-[13px] font-normal leading-[1.5] text-foreground">
              <p>
                Namaste Priya Ji,
                <br />
                We are 1 week away from Aarav &amp; Meera&apos;s wedding
                (#MeeraKiAarav).
              </p>
              <p className="tabular-nums">
                • Haldi: Nov 20, 10:00 AM — Courtyard Lawn
                <br />
                • Sangeet: Nov 20, 7:30 PM — Darbar Ballroom
                <br />• Muhurat (Pheras): Nov 21, 7:15 AM — Lakefront Mandap
              </p>
              <p>
                Please confirm your attendance by replying YES or NO, or tap
                your personal RSVP link below.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setRsvpChoice("yes")}
                className={`inline-flex cursor-pointer items-center justify-center rounded-full px-3.5 py-2 text-[12px] font-medium leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  rsvpChoice === "yes"
                    ? "bg-success-foreground text-primary-foreground"
                    : "bg-success text-success-foreground hover:opacity-85"
                }`}
              >
                ✓ Yes, I&apos;ll be there
              </button>
              <button
                type="button"
                onClick={() => setRsvpChoice("no")}
                className={`inline-flex cursor-pointer items-center justify-center rounded-full px-3.5 py-2 text-[12px] font-medium leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  rsvpChoice === "no"
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-primary hover:opacity-85"
                }`}
              >
                ✕ Can&apos;t make it
              </button>
            </div>

            {rsvpChoice && (
              <p className="text-[12px] font-medium text-muted-foreground">
                {rsvpChoice === "yes"
                  ? "Confirmed — you'll receive WhatsApp reminders before each ceremony"
                  : "RSVP recorded as declined. Couple dashboard updated"}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
