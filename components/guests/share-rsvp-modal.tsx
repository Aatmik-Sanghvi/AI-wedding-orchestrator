"use client";

import { useState } from "react";
import { Check, Copy, Sparkles, X } from "lucide-react";
import { Ceremony, formatShortDate, formatTimeRange12h } from "@/lib/ceremonies";
import { Guest, isValidWhatsAppPhone } from "@/lib/guests";

interface ShareRsvpModalProps {
  open: boolean;
  guest: Guest | null;
  ceremonies: Ceremony[];
  weddingName?: string;
  onClose: () => void;
  onEditGuest: (guest: Guest) => void;
  onShareWhatsApp: (guest: Guest) => void;
}

export function ShareRsvpModal({
  open,
  guest,
  ceremonies,
  weddingName,
  onClose,
  onEditGuest,
  onShareWhatsApp,
}: ShareRsvpModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    ceremonies.map((c) => c.id)
  );
  const [copied, setCopied] = useState(false);

  if (!open || !guest) return null;

  const validPhone = isValidWhatsAppPhone(guest.phone);
  const allSelected =
    ceremonies.length > 0 && selectedIds.length === ceremonies.length;

  function toggleAll() {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(ceremonies.map((c) => c.id));
    }
  }

  function toggleCeremony(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function buildRsvpLink(): string {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "http://localhost:3000";
    const base = `${origin}/rsvp/${guest!.rsvpToken}`;
    if (
      ceremonies.length === 0 ||
      selectedIds.length === 0 ||
      selectedIds.length === ceremonies.length
    ) {
      return base;
    }
    return `${base}?ceremonies=${encodeURIComponent(selectedIds.join(","))}`;
  }

  function buildMessage(link: string): string {
    const celebrationLabel = weddingName?.trim()
      ? `${weddingName.trim()}'s wedding`
      : "our wedding";
    const chosen = ceremonies.filter((c) => selectedIds.includes(c.id));
    const eventLine =
      chosen.length > 0 && chosen.length < ceremonies.length
        ? `You're warmly invited to ${chosen.map((c) => c.name).join(", ")} for ${celebrationLabel}.`
        : `You're warmly invited to ${celebrationLabel}.`;

    return [
      `Namaste ${guest!.name}!`,
      eventLine,
      `Please confirm your attendance using your personal RSVP link:`,
      link,
    ].join("\n\n");
  }

  async function handleCopy() {
    const link = buildRsvpLink();
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      // Clipboard fallback handled by feedback state
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleSendWhatsApp() {
    if (!guest) return;
    if (!validPhone) {
      onClose();
      onEditGuest(guest);
      return;
    }
    const link = buildRsvpLink();
    const message = buildMessage(link);
    const digits = guest.phone.replace(/\D/g, "");
    const whatsappUrl = `https://wa.me/${digits}?text=${encodeURIComponent(
      message
    )}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    onShareWhatsApp(guest);
    onClose();
  }

  const canShare = ceremonies.length === 0 || selectedIds.length > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-rsvp-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4"
    >
      <div className="w-full max-w-[500px] rounded-[16px] border border-border bg-card p-6 shadow-[var(--shadow-card)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="share-rsvp-title"
              className="font-heading text-[24px] font-normal text-foreground"
            >
              Share RSVP Invitation
            </h2>
            <p className="mt-0.5 text-[13px] text-muted-foreground">
              For <strong className="font-medium text-foreground">{guest.name}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[8px] text-muted-foreground hover:bg-background hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-3">
          {ceremonies.length > 0 ? (
            <>
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-medium text-muted-foreground">
                  Select functions / ceremonies to show in schedule
                </p>
                <button
                  type="button"
                  onClick={toggleAll}
                  className="cursor-pointer text-[12px] font-medium text-primary hover:underline"
                >
                  {allSelected ? "Clear all" : "Select all"}
                </button>
              </div>

              <div className="flex max-h-[240px] flex-col gap-2 overflow-y-auto pr-1">
                {ceremonies.map((c) => {
                  const checked = selectedIds.includes(c.id);
                  return (
                    <label
                      key={c.id}
                      className={`flex cursor-pointer items-start justify-between gap-3 rounded-[12px] border px-3.5 py-2.5 transition-colors ${
                        checked
                          ? "border-primary bg-secondary/40"
                          : "border-border bg-background hover:bg-secondary/20"
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCeremony(c.id)}
                          className="mt-1 size-4 accent-primary"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[13px] font-semibold text-foreground">
                              {c.name}
                            </span>
                            {c.isMuhurat && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-muhurat-border bg-muhurat px-2 py-0.5 text-[10px] font-medium text-muhurat-foreground">
                                <Sparkles className="size-2.5" />
                                Muhurat
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                            {formatShortDate(c.date)} ·{" "}
                            {formatTimeRange12h(c.startTime, c.endTime)} IST
                            {c.venueName ? ` · ${c.venueName}` : ""}
                          </p>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>

              {selectedIds.length === 0 && (
                <p className="text-[12px] font-medium text-destructive">
                  Select at least one ceremony to include in the invitation.
                </p>
              )}
            </>
          ) : (
            <p className="rounded-[12px] border border-border bg-background p-3.5 text-[13px] text-muted-foreground">
              No ceremonies added yet. You can still share this guest&apos;s
              personal RSVP link.
            </p>
          )}

          {!validPhone && (
            <div className="rounded-[10px] border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-[12px] text-destructive">
              Add a valid country code (e.g. +91) to send directly on WhatsApp.
            </div>
          )}

          <div className="mt-2 flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={!canShare}
              onClick={() => void handleCopy()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border-strong bg-background px-4 py-2 text-[12px] font-medium text-primary transition-colors hover:bg-secondary/60 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copied ? (
                <>
                  <Check className="size-3.5" />
                  <span>Copied ✓</span>
                </>
              ) : (
                <>
                  <Copy className="size-3.5" />
                  <span>Copy RSVP Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={!canShare}
              onClick={handleSendWhatsApp}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-success-foreground px-5 py-2 text-[12px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>
                {validPhone ? "Send on WhatsApp" : "Fix Phone for WhatsApp"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
