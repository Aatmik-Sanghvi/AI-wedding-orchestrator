"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { WeddingProfile } from "@/lib/ceremonies";

interface WeddingProfileModalProps {
  open: boolean;
  initialWedding: WeddingProfile;
  onClose: () => void;
  onSave: (wedding: WeddingProfile) => void;
}

export function WeddingProfileModal({
  open,
  initialWedding,
  onClose,
  onSave,
}: WeddingProfileModalProps) {
  const [coupleNames, setCoupleNames] = useState(initialWedding.coupleNames);
  const [nicknames, setNicknames] = useState(initialWedding.nicknames);
  const [city, setCity] = useState(initialWedding.city);
  const [dateRange, setDateRange] = useState(initialWedding.dateRange);
  const [hashtag, setHashtag] = useState(initialWedding.hashtag);
  const [rsvpDueLabel, setRsvpDueLabel] = useState(initialWedding.rsvpDueLabel);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  function handleSave() {
    if (!coupleNames.trim()) {
      setErrorMsg("Please enter the couple's names (e.g., Priya & Kabir).");
      return;
    }

    const cleanTag = hashtag.trim();
    const normalizedTag = cleanTag
      ? cleanTag.startsWith("#")
        ? cleanTag
        : `#${cleanTag}`
      : "";

    onSave({
      ...initialWedding,
      coupleNames: coupleNames.trim(),
      nicknames: nicknames.trim(),
      city: city.trim(),
      dateRange: dateRange.trim(),
      shortDateRange: dateRange.trim(),
      hashtag: normalizedTag,
      rsvpDueLabel: rsvpDueLabel.trim(),
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wedding-profile-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4"
    >
      <div className="max-h-[92vh] w-full max-w-[600px] overflow-y-auto rounded-[14px] bg-card p-6 shadow-[var(--shadow-card)] sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="wedding-profile-modal-title"
              className="font-heading text-[26px] font-normal leading-tight text-foreground"
            >
              Wedding details
            </h2>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Synced automatically across your workspace, sidebar, and AI Creative Studio.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wedding details editor"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[8px] text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="wedding-couple-names"
                className="block text-[12px] font-medium text-muted-foreground"
              >
                Couple names *
              </label>
              <input
                id="wedding-couple-names"
                type="text"
                value={coupleNames}
                placeholder="e.g., Priya & Kabir"
                onChange={(e) => {
                  setCoupleNames(e.target.value);
                  setErrorMsg(null);
                }}
                className="mt-1.5 h-11 w-full rounded-[8px] bg-background px-3 text-[14px] text-foreground placeholder:text-muted-foreground/70 focus:outline-2 focus:outline-ring"
              />
            </div>

            <div>
              <label
                htmlFor="wedding-nicknames"
                className="block text-[12px] font-medium text-muted-foreground"
              >
                Nicknames / Couple blend (optional)
              </label>
              <input
                id="wedding-nicknames"
                type="text"
                value={nicknames}
                placeholder="e.g., PriBir"
                onChange={(e) => setNicknames(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[8px] bg-background px-3 text-[14px] text-foreground placeholder:text-muted-foreground/70 focus:outline-2 focus:outline-ring"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="wedding-city"
                className="block text-[12px] font-medium text-muted-foreground"
              >
                City / Destination
              </label>
              <input
                id="wedding-city"
                type="text"
                value={city}
                placeholder="e.g., Udaipur, Rajasthan"
                onChange={(e) => setCity(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[8px] bg-background px-3 text-[14px] text-foreground placeholder:text-muted-foreground/70 focus:outline-2 focus:outline-ring"
              />
            </div>

            <div>
              <label
                htmlFor="wedding-date-range"
                className="block text-[12px] font-medium text-muted-foreground"
              >
                Celebration dates
              </label>
              <input
                id="wedding-date-range"
                type="text"
                value={dateRange}
                placeholder="e.g., 12–14 Dec 2027"
                onChange={(e) => setDateRange(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[8px] bg-background px-3 text-[14px] text-foreground placeholder:text-muted-foreground/70 focus:outline-2 focus:outline-ring"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="wedding-hashtag"
                className="block text-[12px] font-medium text-muted-foreground"
              >
                Official hashtag (optional)
              </label>
              <input
                id="wedding-hashtag"
                type="text"
                value={hashtag}
                placeholder="e.g., #PriyaWedsKabir"
                onChange={(e) => setHashtag(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[8px] bg-background px-3 text-[14px] text-foreground placeholder:text-muted-foreground/70 focus:outline-2 focus:outline-ring"
              />
            </div>

            <div>
              <label
                htmlFor="wedding-rsvp-due"
                className="block text-[12px] font-medium text-muted-foreground"
              >
                RSVP deadline note (optional)
              </label>
              <input
                id="wedding-rsvp-due"
                type="text"
                value={rsvpDueLabel}
                placeholder="e.g., Responses due 15 Nov"
                onChange={(e) => setRsvpDueLabel(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[8px] bg-background px-3 text-[14px] text-foreground placeholder:text-muted-foreground/70 focus:outline-2 focus:outline-ring"
              />
            </div>
          </div>

          {errorMsg && (
            <p className="rounded-[8px] bg-destructive/10 px-3.5 py-2.5 text-[13px] font-medium text-destructive">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-[8px] border border-border-subtle bg-card px-5 py-2.5 text-[14px] font-medium text-primary transition-colors hover:bg-background"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="cursor-pointer rounded-[8px] bg-primary px-6 py-2.5 text-[14px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Save wedding details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
