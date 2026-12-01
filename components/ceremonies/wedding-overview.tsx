"use client";

import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import {
  Ceremony,
  WeddingProfile,
  computeMuhuratCountdown,
  deriveDateRangeFromCeremonies,
  formatShortDate,
  formatTimeRange12h,
  isWeddingProfileConfigured,
} from "@/lib/ceremonies";

interface WeddingOverviewProps {
  wedding: WeddingProfile;
  ceremonies: Ceremony[];
  onEditMuhurat: () => void;
  onEditWedding: () => void;
}

export function WeddingOverview({
  wedding,
  ceremonies,
  onEditMuhurat,
  onEditWedding,
}: WeddingOverviewProps) {
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    const initialId = window.setTimeout(() => setNowMs(Date.now()), 0);
    const intervalId = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => {
      window.clearTimeout(initialId);
      window.clearInterval(intervalId);
    };
  }, []);

  const configured = isWeddingProfileConfigured(wedding);
  const muhurat = ceremonies.find((c) => c.isMuhurat);
  const uniqueDays = new Set(ceremonies.map((c) => c.date)).size;
  const formattedCount = String(ceremonies.length).padStart(2, "0");

  const derivedDates =
    wedding.dateRange.trim() || deriveDateRangeFromCeremonies(ceremonies);

  const locationAndDateLine =
    wedding.city.trim() && derivedDates
      ? `${wedding.city.trim()} · ${derivedDates}`
      : wedding.city.trim() || derivedDates || "Add your city & celebration dates";

  const muhuratSummary = muhurat
    ? `${formatShortDate(muhurat.date)} · ${formatTimeRange12h(
        muhurat.startTime,
        muhurat.endTime
      )} IST`
    : "No Muhurat set yet";

  const countdownLabel = !muhurat
    ? "Set Muhurat"
    : nowMs === null
    ? "—"
    : computeMuhuratCountdown(muhurat.date, muhurat.startTime, nowMs);

  return (
    <section aria-label="Wedding overview and stats" className="flex flex-col gap-5">
      <div className="flex flex-col justify-between gap-6 rounded-[16px] bg-primary p-6 sm:p-7 lg:flex-row lg:items-end">
        <div
          data-tour="ceremonies-wedding-banner"
          className="flex flex-col items-start gap-2.5"
        >
          <span className="text-[11px] font-medium text-border-strong">
            The wedding of
          </span>
          <h2 className="font-heading text-3xl font-normal leading-tight text-primary-foreground sm:text-[36px]">
            {configured ? wedding.coupleNames : "Your Wedding"}
          </h2>
          <p className="text-[14px] font-normal text-border">
            {locationAndDateLine}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            {wedding.hashtag ? (
              <span className="inline-flex items-center rounded-[8px] bg-primary-muted px-3 py-1 text-[12px] font-medium text-primary-foreground">
                {wedding.hashtag}
              </span>
            ) : (
              <span className="inline-flex items-center rounded-[8px] bg-primary-muted/60 px-3 py-1 text-[12px] font-normal text-border">
                No hashtag set yet
              </span>
            )}
            <button
              type="button"
              onClick={onEditWedding}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border border-border-strong/40 bg-primary-muted/50 px-3 py-1 text-[12px] font-medium text-primary-foreground transition-colors hover:bg-primary-muted"
            >
              <Pencil className="size-3" />
              <span>{configured ? "Edit wedding details" : "Set up wedding details"}</span>
            </button>
          </div>
        </div>

        <div
          data-tour="ceremonies-muhurat-countdown"
          className="flex flex-col items-start gap-2.5 lg:min-w-[290px]"
        >
          <span className="text-[11px] font-medium text-border-strong">
            Countdown to Muhurat
          </span>
          <p className="font-heading text-[26px] font-normal leading-tight text-primary-foreground tabular-nums sm:text-[28px]">
            {countdownLabel}
          </p>
          <p className="text-[13px] font-normal text-border tabular-nums">
            {muhuratSummary}
          </p>
          <button
            type="button"
            onClick={onEditMuhurat}
            className="mt-2 inline-flex cursor-pointer items-center justify-center rounded-[8px] border border-border-subtle bg-card px-4 py-2.5 text-[14px] font-medium text-primary transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {muhurat ? "Edit Muhurat" : "Set Muhurat"}
          </button>
        </div>
      </div>

      <div
        data-tour="ceremonies-stats-strip"
        className="grid grid-cols-1 gap-5 sm:grid-cols-3"
      >
        <div className="flex flex-col justify-between gap-2 rounded-[14px] bg-card px-5 py-4">
          <p className="text-[12px] font-normal text-muted-foreground">
            Total ceremonies
          </p>
          <div className="flex items-baseline gap-4">
            <p className="font-heading text-[30px] font-normal leading-none text-foreground tabular-nums">
              {formattedCount}
            </p>
            <p className="text-[12px] font-normal text-muted-foreground">
              {uniqueDays > 0
                ? `Across ${uniqueDays} ${uniqueDays === 1 ? "day" : "beautiful days"}`
                : "Start with your Muhurat"}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 rounded-[14px] bg-card px-5 py-4">
          <p className="text-[12px] font-normal text-muted-foreground">
            Confirmed guests
          </p>
          <div className="flex items-baseline gap-4">
            <p className="font-heading text-[30px] font-normal leading-none text-foreground tabular-nums">
              {wedding.confirmedGuests}
            </p>
            <p className="text-[12px] font-normal text-muted-foreground tabular-nums">
              {wedding.totalInvited > 0
                ? `of ${wedding.totalInvited} invited`
                : "Add guests in 04"}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 rounded-[14px] bg-card px-5 py-4">
          <p className="text-[12px] font-normal text-muted-foreground">
            Pending RSVPs
          </p>
          <div className="flex items-baseline gap-4">
            <p className="font-heading text-[30px] font-normal leading-none text-foreground tabular-nums">
              {wedding.pendingRsvps}
            </p>
            <p className="text-[12px] font-normal text-muted-foreground">
              {wedding.rsvpDueLabel || "Set RSVP due date"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
