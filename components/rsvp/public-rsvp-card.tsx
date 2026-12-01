"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Calendar, Check, MapPin, Sparkles, X } from "lucide-react";
import { formatShortDate, formatTimeRange12h } from "@/lib/ceremonies";
import { GuestGroup, GuestSide, RsvpStatus } from "@/lib/guests";

export interface PublicRsvpCeremony {
  id: string;
  name: string;
  date: string;
  startTime: string;
  endTime: string;
  venueName: string;
  venueAddress: string;
  isMuhurat: boolean;
}

interface PublicRsvpCardProps {
  token: string;
  guestName: string;
  guestSide: GuestSide;
  guestGroup: GuestGroup;
  initialStatus: RsvpStatus;
  initialDeclineReason?: string | null;
  coupleNames: string;
  city: string;
  dateRange: string;
  hashtag: string | null;
  ceremonies: PublicRsvpCeremony[];
}

export function PublicRsvpCard({
  token,
  guestName,
  guestSide,
  guestGroup,
  initialStatus,
  initialDeclineReason,
  coupleNames,
  city,
  dateRange,
  hashtag,
  ceremonies,
}: PublicRsvpCardProps) {
  const [status, setStatus] = useState<RsvpStatus>(initialStatus);
  const [declineReason, setDeclineReason] = useState(
    initialDeclineReason ?? ""
  );
  const [showDeclineForm, setShowDeclineForm] = useState(false);
  const [submitting, setSubmitting] = useState<"Yes" | "No" | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleRespond(nextStatus: "Yes" | "No", reason?: string) {
    setSubmitting(nextStatus);
    setErrorMsg(null);
    setFeedback(null);

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          rsvpStatus: nextStatus,
          declineReason: nextStatus === "No" ? reason?.trim() || "" : "",
        }),
      });
      const payload = (await res.json()) as {
        ok?: boolean;
        rsvpStatus?: RsvpStatus;
        declineReason?: string | null;
        error?: string;
      };

      if (!res.ok || !payload.ok) {
        throw new Error(payload.error || "Could not save your RSVP.");
      }

      setStatus(payload.rsvpStatus ?? nextStatus);
      if (nextStatus === "Yes") {
        setDeclineReason("");
        setShowDeclineForm(false);
      } else {
        setDeclineReason(payload.declineReason ?? (reason?.trim() || ""));
        setShowDeclineForm(false);
      }
      setFeedback(
        nextStatus === "Yes"
          ? "Thank you! We're thrilled to celebrate with you."
          : "Thank you for letting us know. You'll be missed!"
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not save your RSVP."
      );
    } finally {
      setSubmitting(null);
    }
  }

  const locationLine =
    city.trim() && dateRange.trim()
      ? `${city.trim()} · ${dateRange.trim()}`
      : city.trim() || dateRange.trim() || "Celebration details";

  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-6 px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-heading text-[22px] text-primary"
        >
          <Image
            src="/images/landing/brand-mark.svg"
            alt="Vows & Hours mark"
            width={22}
            height={22}
            className="size-5.5"
          />
          <span>vows &amp; hours</span>
        </Link>
        <span className="rounded-full bg-card px-3 py-1 text-[11px] font-medium text-muted-foreground border border-border">
          Personal Invitation
        </span>
      </div>

      <section className="rounded-[18px] bg-primary p-6 text-primary-foreground sm:p-8">
        <p className="text-[11px] font-medium text-border-strong">
          The wedding of
        </p>
        <h1 className="mt-1.5 font-heading text-3xl font-normal leading-tight sm:text-[40px]">
          {coupleNames || "Our Wedding Celebration"}
        </h1>
        <p className="mt-2 text-[14px] text-border">{locationLine}</p>
        {hashtag && (
          <span className="mt-4 inline-flex items-center rounded-[8px] bg-primary-muted px-3 py-1 text-[12px] font-medium text-primary-foreground">
            {hashtag}
          </span>
        )}
      </section>

      <section className="flex flex-col gap-5 rounded-[18px] border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-muted-foreground">
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-primary">
                {guestSide === "bride" ? "Bride's Side" : "Groom's Side"}
              </span>
              <span>·</span>
              <span>{guestGroup}</span>
            </div>
            <h2 className="mt-2 font-heading text-[28px] font-normal text-foreground">
              Namaste, {guestName}
            </h2>
            <p className="mt-1 text-[14px] text-muted-foreground">
              Please confirm whether you will be able to join the celebrations.
            </p>
          </div>

          {status === "Yes" ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-success px-3 py-1 text-[12px] font-medium text-success-foreground">
              <Check className="size-3.5" />
              Confirmed
            </span>
          ) : status === "No" ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-[12px] font-medium text-primary">
              <X className="size-3.5" />
              Declined
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-muhurat px-3 py-1 text-[12px] font-medium text-muhurat-foreground">
              Awaiting RSVP
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={submitting !== null}
            onClick={() => handleRespond("Yes")}
            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border px-5 py-3 text-[14px] font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
              status === "Yes"
                ? "border-success-foreground bg-success text-success-foreground"
                : "border-primary bg-primary text-primary-foreground hover:opacity-90"
            }`}
          >
            <Check className="size-4" />
            <span>
              {submitting === "Yes" ? "Saving..." : "Yes, I'll be there"}
            </span>
          </button>

          <button
            type="button"
            disabled={submitting !== null}
            onClick={() => {
              setShowDeclineForm(true);
              setFeedback(null);
              setErrorMsg(null);
            }}
            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border px-5 py-3 text-[14px] font-medium transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
              status === "No" || showDeclineForm
                ? "border-primary bg-secondary text-primary"
                : "border-border-strong bg-background text-foreground hover:bg-secondary/50"
            }`}
          >
            <X className="size-4" />
            <span>Sorry, can&apos;t make it</span>
          </button>
        </div>

        {showDeclineForm && (
          <div className="flex flex-col gap-3 rounded-[14px] border border-border bg-background p-4">
            <label
              htmlFor="decline-reason"
              className="text-[13px] font-medium text-foreground"
            >
              Could you share a reason? (Optional)
            </label>
            <textarea
              id="decline-reason"
              rows={3}
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              placeholder="e.g. Prior family commitment, travel schedule..."
              className="w-full rounded-[10px] border border-border bg-card px-3 py-2 text-[13px] text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                disabled={submitting !== null}
                onClick={() => setShowDeclineForm(false)}
                className="cursor-pointer rounded-full border border-border bg-card px-4 py-2 text-[12px] font-medium text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting !== null}
                onClick={() => void handleRespond("No", declineReason)}
                className="cursor-pointer rounded-full bg-primary px-5 py-2 text-[12px] font-semibold text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting === "No" ? "Saving..." : "Confirm Decline"}
              </button>
            </div>
          </div>
        )}

        {feedback && (
          <div className="rounded-[12px] border border-border bg-success px-4 py-3 text-[13px] font-medium text-success-foreground">
            {feedback}
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="rounded-[12px] border border-destructive/30 bg-destructive/10 px-4 py-3 text-[13px] font-medium text-destructive"
          >
            {errorMsg}
          </div>
        )}
      </section>

      {ceremonies.length > 0 && (
        <section className="flex flex-col gap-4 rounded-[18px] border border-border bg-card p-6 sm:p-8">
          <h3 className="font-heading text-[22px] font-normal text-foreground">
            Wedding Schedule
          </h3>
          <div className="flex flex-col divide-y divide-border">
            {ceremonies.map((c) => (
              <div
                key={c.id}
                className="flex flex-col gap-1.5 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-semibold text-foreground">
                      {c.name}
                    </span>
                    {c.isMuhurat && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-muhurat-border bg-muhurat px-2.5 py-0.5 text-[11px] font-medium text-muhurat-foreground">
                        <Sparkles className="size-3" />
                        Auspicious Muhurat
                      </span>
                    )}
                  </div>
                  {c.venueName && (
                    <p className="mt-1 flex items-center gap-1.5 text-[12px] text-muted-foreground">
                      <MapPin className="size-3.5 shrink-0" />
                      <span>
                        {c.venueName}
                        {c.venueAddress ? ` · ${c.venueAddress}` : ""}
                      </span>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 text-[12px] font-medium text-primary tabular-nums">
                  <Calendar className="size-3.5 shrink-0" />
                  <span>
                    {formatShortDate(c.date)} ·{" "}
                    {formatTimeRange12h(c.startTime, c.endTime)} IST
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
