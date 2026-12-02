"use client";

import { useState } from "react";

interface VenuePackage {
  id: string;
  name: string;
  pricePerPlate: number;
  summary: string;
  dietaryLabel: string;
  isJainFriendly: boolean;
}

const VENUE_PACKAGES: VenuePackage[] = [
  {
    id: "royal-orchid",
    name: "Royal Orchid Banquet • Jaipur",
    pricePerPlate: 1650,
    summary:
      "Starters: Paneer Tikka, Hara Bhara Kabab • Mains: Dal Makhani, Paneer Lababdar • Desserts: Moong Dal Halwa",
    dietaryLabel: "Pure Veg • 14 Items Included",
    isJainFriendly: true,
  },
  {
    id: "udaivilas",
    name: "Udaivilas Courtyard • Udaipur",
    pricePerPlate: 1780,
    summary:
      "Starters: Crispy Corn, Dahi Ke Kabab • Mains: Dum Aloo, Malai Kofta • Live: Jalebi & Rabri Counter",
    dietaryLabel: "Pure Veg • 14 Items Included",
    isJainFriendly: false,
  },
];

export function MenuWhatsappShowcase() {
  const [jainOnly, setJainOnly] = useState(false);
  const [requestedIds, setRequestedIds] = useState<Record<string, boolean>>({
    udaivilas: true,
  });
  const [rsvpChoice, setRsvpChoice] = useState<"yes" | "no" | null>(null);

  const visiblePackages = jainOnly
    ? VENUE_PACKAGES.filter((pkg) => pkg.isJainFriendly)
    : VENUE_PACKAGES;

  function toggleTasting(id: string) {
    setRequestedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <section id="menus" className="w-full border-y border-border bg-card">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-start gap-12 px-6 py-14 md:px-12 lg:flex-row lg:px-20 lg:py-[72px]">
        <div className="flex w-full flex-1 flex-col items-start gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center justify-center rounded-full border border-border bg-secondary px-3 py-1.5 text-[12px] font-medium leading-none text-primary">
              Budget-filtered catering
            </span>
            <span className="inline-flex items-center justify-center rounded-full border border-muhurat-border bg-muhurat px-3 py-1.5 text-[12px] font-medium leading-none text-muhurat-foreground">
              Coming Soon
            </span>
          </div>

          <h2 className="font-heading text-[28px] font-semibold leading-tight text-foreground sm:text-[30px]">
            Compare Veg &amp; Jain Menus by Plate Budget
          </h2>

          <p className="text-[14px] font-normal leading-[1.5] text-muted-foreground">
            Upcoming module: Filter curated banquet &amp; hotel packages or
            upload a venue PDF quote to compare exact dishes per plate.
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center justify-center rounded-full bg-primary px-3.5 py-2 text-[12px] font-medium leading-none text-primary-foreground tabular-nums">
              Max Budget: ₹1,800 / plate
            </span>
            <button
              type="button"
              onClick={() => setJainOnly(false)}
              className={`inline-flex cursor-pointer items-center justify-center rounded-full px-3 py-2 text-[12px] font-medium leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                !jainOnly
                  ? "bg-success text-success-foreground"
                  : "border border-border bg-background text-muted-foreground hover:text-primary"
              }`}
            >
              Pure Veg
            </button>
            <button
              type="button"
              onClick={() => setJainOnly((prev) => !prev)}
              className={`inline-flex cursor-pointer items-center justify-center rounded-full px-3 py-2 text-[12px] font-medium leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                jainOnly
                  ? "bg-success text-success-foreground"
                  : "border border-border bg-background text-muted-foreground hover:text-primary"
              }`}
            >
              Jain Friendly
            </button>
          </div>

          <div className="flex w-full flex-col gap-3">
            {visiblePackages.map((pkg) => {
              const isRequested = Boolean(requestedIds[pkg.id]);
              return (
                <div
                  key={pkg.id}
                  className="flex w-full flex-col gap-2.5 rounded-[14px] border border-border bg-background px-5 py-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[15px] font-semibold text-foreground">
                      {pkg.name}
                    </p>
                    <span className="inline-flex items-center justify-center rounded-full border border-border-strong bg-card px-2.5 py-1.5 text-[12px] font-medium leading-none text-primary tabular-nums">
                      ₹{pkg.pricePerPlate.toLocaleString("en-IN")} / plate
                    </span>
                  </div>

                  <p className="text-[13px] font-normal leading-[1.45] text-muted-foreground">
                    {pkg.summary}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[12px] font-medium text-success-foreground">
                      {pkg.dietaryLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleTasting(pkg.id)}
                      className={
                        isRequested
                          ? "inline-flex cursor-pointer items-center justify-center rounded-full bg-success px-3 py-1.5 text-[12px] font-medium leading-none text-success-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                          : "inline-flex cursor-pointer items-center justify-center rounded-full bg-primary px-3.5 py-1.5 text-[12px] font-medium leading-none text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      }
                    >
                      {isRequested ? "Tasting Requested ✓" : "Request Tasting"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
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
