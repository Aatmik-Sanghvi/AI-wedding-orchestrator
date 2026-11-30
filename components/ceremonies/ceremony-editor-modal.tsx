"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import {
  CEREMONY_PRESETS,
  Ceremony,
  findOverlappingCeremonies,
  formatShortDate,
  formatTimeRange12h,
  isEndAfterStart,
} from "@/lib/ceremonies";

interface CeremonyEditorModalProps {
  open: boolean;
  initialCeremony: Ceremony | null;
  defaultIsMuhurat?: boolean;
  existingCeremonies: Ceremony[];
  onClose: () => void;
  onSave: (ceremony: Ceremony) => void;
  onDelete?: (id: string) => void;
}

export function CeremonyEditorModal({
  open,
  initialCeremony,
  defaultIsMuhurat = false,
  existingCeremonies,
  onClose,
  onSave,
  onDelete,
}: CeremonyEditorModalProps) {
  const isEditing = Boolean(initialCeremony);
  const startTimeInputRef = useRef<HTMLInputElement>(null);

  const [selectedPreset, setSelectedPreset] = useState<string>(
    initialCeremony
      ? CEREMONY_PRESETS.includes(
          initialCeremony.name as (typeof CEREMONY_PRESETS)[number]
        )
        ? initialCeremony.name
        : "Custom"
      : defaultIsMuhurat
      ? "Muhurat / Pheras"
      : "Sangeet"
  );
  const [name, setName] = useState(
    initialCeremony?.name ??
      (defaultIsMuhurat ? "Muhurat / Pheras" : "Sangeet")
  );
  const [date, setDate] = useState(
    initialCeremony?.date ?? existingCeremonies[0]?.date ?? ""
  );
  const [startTime, setStartTime] = useState(
    initialCeremony?.startTime ?? "18:00"
  );
  const [endTime, setEndTime] = useState(initialCeremony?.endTime ?? "20:00");
  const [venueName, setVenueName] = useState(
    initialCeremony?.venueName ?? ""
  );
  const [venueAddress, setVenueAddress] = useState(
    initialCeremony?.venueAddress ?? ""
  );
  const [isMuhurat, setIsMuhurat] = useState(
    initialCeremony?.isMuhurat ?? defaultIsMuhurat
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const initialSignature = JSON.stringify({
    name:
      initialCeremony?.name ??
      (defaultIsMuhurat ? "Muhurat / Pheras" : "Sangeet"),
    date: initialCeremony?.date ?? existingCeremonies[0]?.date ?? "",
    startTime: initialCeremony?.startTime ?? "18:00",
    endTime: initialCeremony?.endTime ?? "20:00",
    venueName: initialCeremony?.venueName ?? "",
    venueAddress: initialCeremony?.venueAddress ?? "",
    isMuhurat: initialCeremony?.isMuhurat ?? defaultIsMuhurat,
  });

  const isDirty =
    JSON.stringify({
      name,
      date,
      startTime,
      endTime,
      venueName,
      venueAddress,
      isMuhurat,
    }) !== initialSignature;

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && open) {
        if (isDirty && !confirmDiscard) {
          setConfirmDiscard(true);
        } else {
          onClose();
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, isDirty, confirmDiscard, onClose]);

  if (!open) return null;

  const validTimes = isEndAfterStart(startTime, endTime);
  const overlapping = validTimes
    ? findOverlappingCeremonies(
        { date, startTime, endTime },
        existingCeremonies,
        initialCeremony?.id
      )
    : [];
  const primaryOverlap = overlapping[0];

  function handleSelectPreset(preset: string) {
    setSelectedPreset(preset);
    if (preset !== "Custom") {
      setName(preset);
      if (preset === "Muhurat / Pheras") {
        setIsMuhurat(true);
      }
    } else {
      setName("");
    }
    setErrorMsg(null);
  }

  function handleRequestClose() {
    if (isDirty && !confirmDiscard) {
      setConfirmDiscard(true);
      return;
    }
    onClose();
  }

  function handleSave() {
    if (
      !name.trim() ||
      !date ||
      !startTime ||
      !endTime ||
      !venueName.trim() ||
      !venueAddress.trim()
    ) {
      setErrorMsg("Name, date, start/end time, and venue are required.");
      return;
    }
    if (!isEndAfterStart(startTime, endTime)) {
      setErrorMsg("End time must be after start time. Use IST consistently.");
      return;
    }

    onSave({
      id: initialCeremony?.id ?? `ceremony-${Date.now()}`,
      name: name.trim(),
      date,
      startTime,
      endTime,
      venueName: venueName.trim(),
      venueAddress: venueAddress.trim(),
      isMuhurat,
      reminderChannel: isMuhurat
        ? "Auspicious Muhurat"
        : initialCeremony?.reminderChannel ?? "WhatsApp + SMS · T−24h",
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ceremony-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4"
    >
      <div className="max-h-[92vh] w-full max-w-[760px] overflow-y-auto rounded-[14px] bg-card p-6 shadow-[var(--shadow-card)] sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="ceremony-modal-title"
              className="font-heading text-[28px] font-normal leading-tight text-foreground"
            >
              {isEditing ? `Edit ${initialCeremony?.name}` : "Add a ceremony"}
            </h2>
            <p className="mt-1 text-[14px] text-muted-foreground">
              Every celebration deserves its moment
            </p>
          </div>
          <button
            type="button"
            onClick={handleRequestClose}
            aria-label="Close ceremony editor"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[8px] text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-5">
          <div>
            <label className="block text-[12px] font-medium text-muted-foreground">
              Ceremony name *
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {CEREMONY_PRESETS.map((preset) => {
                const active = selectedPreset === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`cursor-pointer rounded-[7px] px-3 py-1.5 text-[12px] font-medium transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-background text-muted-foreground hover:text-primary"
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
            {selectedPreset === "Custom" && (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter custom ceremony name (e.g., Welcome Lunch)"
                className="mt-2.5 h-11 w-full rounded-[8px] border border-border bg-background px-3 text-[14px] text-foreground focus:border-primary focus:outline-none"
              />
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ceremony-date"
                className="block text-[12px] font-medium text-muted-foreground"
              >
                Date *
              </label>
              <input
                id="ceremony-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setErrorMsg(null);
                }}
                className="mt-1.5 h-11 w-full rounded-[8px] bg-background px-3 text-[14px] text-foreground focus:outline-2 focus:outline-ring"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-muted-foreground">
                Time zone
              </label>
              <div className="mt-1.5 flex h-11 w-full items-center rounded-[8px] bg-background px-3 text-[14px] text-muted-foreground">
                IST · Asia/Kolkata
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ceremony-start"
                className="block text-[12px] font-medium text-muted-foreground"
              >
                Start time *
              </label>
              <input
                ref={startTimeInputRef}
                id="ceremony-start"
                type="time"
                value={startTime}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  setErrorMsg(null);
                }}
                className="mt-1.5 h-11 w-full rounded-[8px] bg-background px-3 text-[14px] text-foreground tabular-nums focus:outline-2 focus:outline-ring"
              />
            </div>

            <div>
              <label
                htmlFor="ceremony-end"
                className="block text-[12px] font-medium text-muted-foreground"
              >
                End time *
              </label>
              <input
                id="ceremony-end"
                type="time"
                value={endTime}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  setErrorMsg(null);
                }}
                className="mt-1.5 h-11 w-full rounded-[8px] bg-background px-3 text-[14px] text-foreground tabular-nums focus:outline-2 focus:outline-ring"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="ceremony-venue"
              className="block text-[12px] font-medium text-muted-foreground"
            >
              Venue name *
            </label>
            <input
              id="ceremony-venue"
              type="text"
              value={venueName}
              placeholder="e.g., Lotus Mandap or Main Lawn"
              onChange={(e) => {
                setVenueName(e.target.value);
                setErrorMsg(null);
              }}
              className="mt-1.5 h-11 w-full rounded-[8px] bg-background px-3 text-[14px] text-foreground placeholder:text-muted-foreground/70 focus:outline-2 focus:outline-ring"
            />
          </div>

          <div>
            <label
              htmlFor="ceremony-address"
              className="block text-[12px] font-medium text-muted-foreground"
            >
              Venue address *
            </label>
            <input
              id="ceremony-address"
              type="text"
              value={venueAddress}
              placeholder="Street, city, and pin code for guests"
              onChange={(e) => {
                setVenueAddress(e.target.value);
                setErrorMsg(null);
              }}
              className="mt-1.5 h-11 w-full rounded-[8px] bg-background px-3 text-[14px] text-foreground placeholder:text-muted-foreground/70 focus:outline-2 focus:outline-ring"
            />
          </div>

          <div className="flex items-center justify-between gap-4 rounded-[10px] bg-background p-4">
            <div>
              <p className="text-[15px] font-semibold text-foreground">
                Is this the Muhurat?
              </p>
              <p className="mt-0.5 text-[12px] text-muted-foreground">
                Highlight this ceremony with an auspicious gold badge and update
                the countdown.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isMuhurat}
              onClick={() => setIsMuhurat((prev) => !prev)}
              className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors ${
                isMuhurat ? "bg-muhurat-foreground" : "bg-border-strong"
              }`}
            >
              <span
                className={`inline-block size-5 rounded-full bg-card transition-transform ${
                  isMuhurat ? "translate-x-7" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {isMuhurat && (
            <div className="rounded-[10px] border border-muhurat-border bg-muhurat px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex rounded-[7px] bg-muhurat-border px-2.5 py-1 text-[11px] font-medium text-muhurat-foreground">
                  Auspicious Muhurat
                </span>
                <span className="text-[12px] font-medium text-muhurat-foreground tabular-nums">
                  {formatShortDate(date)} · {formatTimeRange12h(startTime, endTime)}{" "}
                  IST
                </span>
              </div>
            </div>
          )}

          {errorMsg && (
            <p className="rounded-[8px] bg-destructive/10 px-3.5 py-2.5 text-[13px] font-medium text-destructive">
              {errorMsg}
            </p>
          )}

          {!validTimes && !errorMsg && (
            <p className="rounded-[8px] bg-destructive/10 px-3.5 py-2.5 text-[13px] font-medium text-destructive">
              End time must be after start time. Use IST consistently.
            </p>
          )}

          {primaryOverlap && (
            <div className="rounded-[10px] bg-muhurat px-4 py-3.5 text-muhurat-foreground">
              <p className="text-[14px] font-semibold">
                This ceremony overlaps {primaryOverlap.name}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed tabular-nums">
                {primaryOverlap.name} · {formatShortDate(primaryOverlap.date)},{" "}
                {formatTimeRange12h(
                  primaryOverlap.startTime,
                  primaryOverlap.endTime
                )}{" "}
                IST. Adjust the time, or save with an overlap if both events are
                intentional.
              </p>
            </div>
          )}

          {confirmDiscard && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-border bg-background px-4 py-3">
              <p className="text-[13px] font-medium text-foreground">
                Discard unsaved ceremony changes?
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDiscard(false)}
                  className="cursor-pointer rounded-[7px] px-3 py-1.5 text-[12px] font-medium text-primary hover:bg-secondary"
                >
                  Keep editing
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-[7px] bg-primary px-3 py-1.5 text-[12px] font-medium text-primary-foreground"
                >
                  Discard
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRequestClose}
                className="cursor-pointer rounded-[8px] border border-border-subtle bg-card px-5 py-2.5 text-[14px] font-medium text-primary transition-colors hover:bg-background"
              >
                Cancel
              </button>
              {isEditing && initialCeremony && onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(initialCeremony.id)}
                  className="cursor-pointer rounded-[8px] px-3.5 py-2.5 text-[13px] font-medium text-destructive transition-colors hover:bg-destructive/10"
                >
                  Delete
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {primaryOverlap ? (
                <>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="cursor-pointer rounded-[8px] border border-border-subtle bg-card px-5 py-2.5 text-[14px] font-medium text-primary transition-colors hover:bg-background"
                  >
                    Save with overlap
                  </button>
                  <button
                    type="button"
                    onClick={() => startTimeInputRef.current?.focus()}
                    className="cursor-pointer rounded-[8px] bg-primary px-5 py-2.5 text-[14px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    Adjust time
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleSave}
                  className="cursor-pointer rounded-[8px] bg-primary px-6 py-2.5 text-[14px] font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  {isEditing ? "Save changes" : "Save ceremony"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
