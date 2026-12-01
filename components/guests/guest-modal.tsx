"use client";

import { useState } from "react";
import { Info, X } from "lucide-react";
import {
  Guest,
  GuestGroup,
  GuestSide,
  RsvpStatus,
  isValidWhatsAppPhone,
} from "@/lib/guests";

interface GuestModalProps {
  open: boolean;
  side: GuestSide;
  initialGuest: Guest | null;
  onClose: () => void;
  onSave: (guest: Guest) => void;
}

export function GuestModal({
  open,
  side,
  initialGuest,
  onClose,
  onSave,
}: GuestModalProps) {
  const [name, setName] = useState(initialGuest?.name ?? "");
  const [phone, setPhone] = useState(initialGuest?.phone ?? "+91 ");
  const [group, setGroup] = useState<GuestGroup>(
    initialGuest?.group ?? "Family"
  );
  const [rsvpStatus, setRsvpStatus] = useState<RsvpStatus>(
    initialGuest?.rsvpStatus ?? "Pending"
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  function handleSave() {
    if (!name.trim()) {
      setErrorMsg("Guest name is required.");
      return;
    }
    if (!isValidWhatsAppPhone(phone)) {
      setErrorMsg(
        "Include a valid country code (e.g. +91 98290 11234) for WhatsApp delivery."
      );
      return;
    }

    onSave({
      id: initialGuest?.id ?? `guest-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      side: initialGuest?.side ?? side,
      group,
      rsvpStatus,
      lastWhatsappSent: initialGuest?.lastWhatsappSent ?? null,
      rsvpToken:
        initialGuest?.rsvpToken ??
        `${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
    });
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guest-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4"
    >
      <div className="w-full max-w-[480px] rounded-[16px] border border-border bg-card p-6 shadow-[var(--shadow-card)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="guest-modal-title"
              className="font-heading text-[24px] font-normal text-foreground"
            >
              {initialGuest ? "Edit guest details" : "Add guest"}
            </h2>
            <p className="mt-0.5 text-[13px] text-muted-foreground">
              {side === "bride" ? "Bride's Guest List" : "Groom's Guest List"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guest dialog"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[8px] text-muted-foreground hover:bg-background hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-4">
          <div>
            <label
              htmlFor="guest-name"
              className="block text-[12px] font-medium text-muted-foreground"
            >
              Full name *
            </label>
            <input
              id="guest-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrorMsg(null);
              }}
              placeholder="e.g. Priya Sharma"
              className="mt-1.5 h-10 w-full rounded-[8px] border border-border bg-background px-3 text-[13px] text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="guest-phone"
              className="flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground"
            >
              <span>WhatsApp phone (with country code) *</span>
              <span className="group relative inline-flex items-center">
                <button
                  type="button"
                  aria-label="Country code 91 is required when uploading a sheet"
                  className="inline-flex cursor-help items-center text-muted-foreground hover:text-foreground focus:outline-none"
                >
                  <Info className="size-3.5" />
                </button>
                <span
                  role="tooltip"
                  className="pointer-events-none absolute left-0 top-full z-20 mt-1.5 hidden w-60 rounded-[8px] border border-border bg-card px-3 py-2 text-[11px] font-normal leading-relaxed text-foreground shadow-[var(--shadow-card)] group-hover:block group-focus-within:block"
                >
                  Country code <strong className="font-semibold">91</strong> is
                  required when uploading a sheet (e.g.{" "}
                  <span className="tabular-nums">91 98290 55112</span>).{" "}
                  <strong className="font-semibold">+</strong> is added
                  automatically if missing.
                </span>
              </span>
            </label>
            <input
              id="guest-phone"
              type="text"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setErrorMsg(null);
              }}
              placeholder="+91 98290 11234"
              className="mt-1.5 h-10 w-full rounded-[8px] border border-border bg-background px-3 text-[13px] text-foreground tabular-nums focus:border-primary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="guest-group"
                className="block text-[12px] font-medium text-muted-foreground"
              >
                Group
              </label>
              <select
                id="guest-group"
                value={group}
                onChange={(e) => setGroup(e.target.value as GuestGroup)}
                className="mt-1.5 h-10 w-full rounded-[8px] border border-border bg-background px-3 text-[13px] text-foreground focus:border-primary focus:outline-none"
              >
                <option value="Family">Family</option>
                <option value="Friend">Friend</option>
                <option value="VIP">VIP</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="guest-rsvp"
                className="block text-[12px] font-medium text-muted-foreground"
              >
                RSVP status
              </label>
              <select
                id="guest-rsvp"
                value={rsvpStatus}
                onChange={(e) => setRsvpStatus(e.target.value as RsvpStatus)}
                className="mt-1.5 h-10 w-full rounded-[8px] border border-border bg-background px-3 text-[13px] text-foreground focus:border-primary focus:outline-none"
              >
                <option value="Pending">Pending</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>
          </div>

          {errorMsg && (
            <p className="rounded-[8px] bg-destructive/10 px-3 py-2 text-[12px] font-medium text-destructive">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-[8px] border border-border bg-card px-4 py-2 text-[13px] font-medium text-primary hover:bg-background"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="cursor-pointer rounded-[8px] bg-primary px-5 py-2 text-[13px] font-semibold text-primary-foreground hover:opacity-90"
            >
              Save guest
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
