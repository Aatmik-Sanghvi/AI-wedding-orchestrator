"use client";

import { useState } from "react";
import { AlertTriangle, Info, Pencil, Trash2, X } from "lucide-react";
import { Ceremony } from "@/lib/ceremonies";
import {
  Guest,
  GuestGroup,
  GuestSide,
  RsvpStatus,
  isValidWhatsAppPhone,
} from "@/lib/guests";
import { ShareRsvpModal } from "./share-rsvp-modal";

interface GuestTableProps {
  side: GuestSide;
  guests: Guest[];
  ceremonies: Ceremony[];
  weddingName?: string;
  onAddFirstGuest: () => void;
  onEditGuest: (guest: Guest) => void;
  onDeleteGuest: (guestId: string) => void;
  onShareWhatsApp: (guest: Guest) => void;
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.08c-.24.68-1.42 1.3-1.96 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.2-1.18-1.57-1.18-3 0-1.43.75-2.13 1.02-2.42.27-.29.59-.36.79-.36h.56c.18 0 .42-.07.66.5.24.58.82 2.01.89 2.16.07.15.12.32.02.52-.1.2-.15.32-.29.49-.14.17-.31.38-.44.51-.14.14-.29.3-.12.59.17.29.75 1.24 1.62 2.01 1.11.99 2.05 1.3 2.34 1.44.29.15.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.66-.14.27.1 1.7.8 1.99.95.29.15.49.22.56.34.07.12.07.7-.17 1.38z" />
    </svg>
  );
}

export function GuestTable({
  side,
  guests,
  ceremonies,
  weddingName,
  onAddFirstGuest,
  onEditGuest,
  onDeleteGuest,
  onShareWhatsApp,
}: GuestTableProps) {
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<"All" | GuestGroup>("All");
  const [rsvpFilter, setRsvpFilter] = useState<"All" | RsvpStatus>("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [viewingReasonGuest, setViewingReasonGuest] = useState<Guest | null>(
    null
  );
  const [sharingGuest, setSharingGuest] = useState<Guest | null>(null);

  const familyCount = guests.filter((g) => g.group === "Family").length;
  const friendCount = guests.filter((g) => g.group === "Friend").length;
  const vipCount = guests.filter((g) => g.group === "VIP").length;

  const yesCount = guests.filter((g) => g.rsvpStatus === "Yes").length;
  const pendingCount = guests.filter((g) => g.rsvpStatus === "Pending").length;
  const noCount = guests.filter((g) => g.rsvpStatus === "No").length;

  const filtered = guests.filter((guest) => {
    if (groupFilter !== "All" && guest.group !== groupFilter) return false;
    if (rsvpFilter !== "All" && guest.rsvpStatus !== rsvpFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        guest.name.toLowerCase().includes(q) ||
        guest.phone.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const showRsvpLinkColumn = filtered.some((g) => g.rsvpStatus === "Pending");

  async function handleCopyLink(guest: Guest) {
    if (ceremonies.length > 0) {
      setSharingGuest(guest);
      return;
    }
    const origin =
      typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const link = `${origin}/rsvp/${guest.rsvpToken}`;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      // Clipboard fallback handled by feedback state
    }
    setCopiedId(guest.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  function handleWhatsAppShare(guest: Guest) {
    if (ceremonies.length > 0) {
      setSharingGuest(guest);
      return;
    }
    if (!isValidWhatsAppPhone(guest.phone)) {
      onEditGuest(guest);
      return;
    }
    const origin =
      typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const rsvpLink = `${origin}/rsvp/${guest.rsvpToken}`;
    const digits = guest.phone.replace(/\D/g, "");
    const celebrationLabel = weddingName?.trim()
      ? `${weddingName.trim()}'s wedding`
      : "our wedding";
    const message = [
      `Namaste ${guest.name}!`,
      `You're warmly invited to ${celebrationLabel}.`,
      `Please confirm your attendance using your personal RSVP link:`,
      rsvpLink,
    ].join("\n\n");

    const whatsappUrl = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    onShareWhatsApp(guest);
  }

  if (guests.length === 0) {
    return (
      <div
        data-tour="guests-table-area"
        className="flex flex-col items-start gap-4 rounded-[16px] border border-border bg-card p-6 sm:max-w-md"
      >
        <span className="font-heading text-[36px] leading-none text-muhurat-foreground tabular-nums">
          01
        </span>
        <h3 className="font-heading text-[24px] font-normal text-foreground">
          Make room for your people
        </h3>
        <p className="text-[14px] text-muted-foreground">
          Add your first guest or import a CSV. Every household gets a private
          RSVP link.
        </p>
        <button
          type="button"
          onClick={onAddFirstGuest}
          className="cursor-pointer rounded-[8px] bg-primary px-5 py-2.5 text-[14px] font-medium text-primary-foreground hover:opacity-90"
        >
          Add first guest
        </button>
      </div>
    );
  }

  return (
    <section
      aria-label="Guest list table"
      data-tour="guests-table-area"
      className="flex flex-col overflow-hidden rounded-[16px] border border-border bg-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${
            side === "bride" ? "Bride's" : "Groom's"
          } Guest List by name or +91...`}
          className="h-9 w-full rounded-[10px] border border-border bg-background px-3.5 text-[12px] text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none sm:w-[320px]"
        />

        <div className="flex w-full flex-col gap-2.5 lg:w-auto lg:flex-row lg:flex-wrap lg:items-center lg:gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
            <span className="mr-0.5 shrink-0 text-[11px] font-medium text-muted-foreground">
              Group:
            </span>
            {(
              [
                { label: "All", count: guests.length },
                { label: "Family", count: familyCount },
                { label: "Friend", count: friendCount },
                { label: "VIP", count: vipCount },
              ] as const
            ).map((pill) => {
              const active = groupFilter === pill.label;
              return (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => setGroupFilter(pill.label)}
                  className={`shrink-0 cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium tabular-nums transition-colors sm:px-3 sm:py-1.5 ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-primary"
                  }`}
                >
                  {pill.label} ({pill.count})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
            <span className="mr-0.5 shrink-0 text-[11px] font-medium text-muted-foreground">
              RSVP:
            </span>
            {(
              [
                { label: "All", count: guests.length },
                { label: "Yes", count: yesCount },
                { label: "Pending", count: pendingCount },
                { label: "No", count: noCount },
              ] as const
            ).map((pill) => {
              const active = rsvpFilter === pill.label;
              return (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => setRsvpFilter(pill.label)}
                  className={`shrink-0 cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium tabular-nums transition-colors sm:px-3 sm:py-1.5 ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-primary"
                  }`}
                >
                  {pill.label} ({pill.count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 border-t border-border px-5 py-10 text-center">
          <p className="text-[14px] font-medium text-foreground">
            No guests match the current filters
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setGroupFilter("All");
              setRsvpFilter("All");
            }}
            className="cursor-pointer text-[12px] font-medium text-primary underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>

      <div className="flex flex-col divide-y divide-border border-t border-border xl:hidden">
        {filtered.map((guest) => {
          const validPhone = isValidWhatsAppPhone(guest.phone);
          const isCopied = copiedId === guest.id;

          return (
            <div
              key={guest.id}
              className={`flex flex-col gap-3 p-4 ${
                validPhone ? "bg-card" : "bg-destructive/5"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[14px] font-semibold text-foreground">
                    {guest.name}
                  </p>
                  <p
                    className={`mt-0.5 text-[12px] tabular-nums ${
                      validPhone
                        ? "text-muted-foreground"
                        : "font-medium text-destructive"
                    }`}
                  >
                    {validPhone
                      ? guest.phone
                      : `${guest.phone || "Missing"} (Missing +91)`}
                  </p>
                </div>

                {!validPhone ? (
                  <button
                    type="button"
                    onClick={() => onEditGuest(guest)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-destructive/40 bg-card px-2.5 py-1 text-[11px] font-medium text-destructive hover:bg-destructive/10"
                  >
                    <AlertTriangle className="size-3" />
                    <span>Fix Phone</span>
                  </button>
                ) : guest.rsvpStatus === "Yes" ? (
                  <span className="inline-flex shrink-0 items-center rounded-full bg-success px-2.5 py-1 text-[11px] font-medium text-success-foreground">
                    ✓ Yes
                  </span>
                ) : guest.rsvpStatus === "No" ? (
                  <span className="inline-flex shrink-0 items-center rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-primary">
                    ✕ No
                  </span>
                ) : (
                  <span className="inline-flex shrink-0 items-center rounded-full bg-muhurat px-2.5 py-1 text-[11px] font-medium text-muhurat-foreground">
                    Pending
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px]">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="inline-flex shrink-0 items-center rounded-full bg-background px-2.5 py-0.5 font-medium text-foreground">
                    {guest.group}
                  </span>
                  <span
                    className={`truncate tabular-nums ${
                      validPhone ? "text-muted-foreground" : "text-destructive"
                    }`}
                  >
                    {validPhone
                      ? guest.lastWhatsappSent ?? "Not sent yet"
                      : "Not sent — Fix phone"}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onEditGuest(guest)}
                    aria-label={`Edit ${guest.name}`}
                    title={`Edit ${guest.name}`}
                    className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-primary transition-colors hover:bg-secondary/60"
                  >
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteGuest(guest.id)}
                    aria-label={`Delete ${guest.name}`}
                    title={`Delete ${guest.name}`}
                    className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-destructive/30 bg-background text-destructive transition-colors hover:border-destructive/60 hover:bg-destructive/10"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>

              {guest.rsvpStatus === "Pending" && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleWhatsAppShare(guest)}
                    title={
                      validPhone
                        ? `Send RSVP link to ${guest.name} on WhatsApp`
                        : "Add country code (+91) to send on WhatsApp"
                    }
                    className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-[12px] font-medium transition-opacity hover:opacity-90 ${
                      validPhone
                        ? "border-success-foreground/30 bg-success text-success-foreground"
                        : "border-border bg-background text-muted-foreground"
                    }`}
                  >
                    <WhatsAppIcon className="size-3.5 shrink-0" />
                    <span>WhatsApp</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyLink(guest)}
                    className="cursor-pointer rounded-full border border-border-strong bg-background px-3 py-2 text-[12px] font-medium text-primary transition-colors hover:bg-secondary/60"
                  >
                    {isCopied ? "Copied ✓" : "Copy Link"}
                  </button>
                </div>
              )}

              {guest.rsvpStatus === "No" && guest.declineReason && (
                <button
                  type="button"
                  onClick={() => setViewingReasonGuest(guest)}
                  className="w-full cursor-pointer rounded-full border border-border bg-background px-3 py-2 text-[12px] font-medium text-primary transition-colors hover:bg-secondary/60"
                >
                  View Decline Reason
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="hidden xl:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-y border-border bg-background text-[11px] font-medium text-muted-foreground">
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <span>Phone</span>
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
                </span>
              </th>
              <th className="px-4 py-3 font-medium">Group</th>
              <th className="px-4 py-3 font-medium">RSVP status</th>
              <th className="px-4 py-3 font-medium">Reason</th>
              <th className="px-4 py-3 font-medium">Last WhatsApp sent</th>
              {showRsvpLinkColumn && (
                <th className="px-4 py-3 font-medium">Personal RSVP link</th>
              )}
              <th className="px-5 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((guest) => {
              const validPhone = isValidWhatsAppPhone(guest.phone);
              const isCopied = copiedId === guest.id;

              return (
                <tr
                  key={guest.id}
                  className={`border-b border-border last:border-b-0 ${
                    validPhone ? "bg-card" : "bg-destructive/5"
                  }`}
                >
                  <td className="px-5 py-3.5 text-[13px] font-semibold text-foreground">
                    {guest.name}
                  </td>

                  <td
                    className={`px-4 py-3.5 text-[12px] tabular-nums ${
                      validPhone
                        ? "text-muted-foreground"
                        : "font-medium text-destructive"
                    }`}
                  >
                    {validPhone
                      ? guest.phone
                      : `${guest.phone || "Missing"} (Missing +91)`}
                  </td>

                  <td className="px-4 py-3.5 text-[12px] font-medium text-foreground">
                    {guest.group}
                  </td>

                  <td className="px-4 py-3.5">
                    {!validPhone ? (
                      <button
                        type="button"
                        onClick={() => onEditGuest(guest)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-destructive/40 bg-card px-2.5 py-1 text-[11px] font-medium text-destructive hover:bg-destructive/10"
                      >
                        <AlertTriangle className="size-3" />
                        <span>Fix Phone</span>
                      </button>
                    ) : guest.rsvpStatus === "Yes" ? (
                      <span className="inline-flex items-center rounded-full bg-success px-2.5 py-1 text-[11px] font-medium text-success-foreground">
                        ✓ Yes
                      </span>
                    ) : guest.rsvpStatus === "No" ? (
                      <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-primary">
                        ✕ No
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-muhurat px-2.5 py-1 text-[11px] font-medium text-muhurat-foreground">
                        Pending
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    {guest.rsvpStatus === "No" && guest.declineReason ? (
                      <button
                        type="button"
                        onClick={() => setViewingReasonGuest(guest)}
                        className="cursor-pointer rounded-full border border-border-strong bg-background px-3 py-1 text-[11px] font-medium text-primary transition-colors hover:bg-secondary/60"
                      >
                        View
                      </button>
                    ) : (
                      <span className="text-[12px] text-muted-foreground">
                        —
                      </span>
                    )}
                  </td>

                  <td
                    className={`px-4 py-3.5 text-[12px] tabular-nums ${
                      validPhone ? "text-muted-foreground" : "text-destructive"
                    }`}
                  >
                    {validPhone
                      ? guest.lastWhatsappSent ?? "Not sent yet"
                      : "Not sent — Fix phone"}
                  </td>

                  {showRsvpLinkColumn && (
                    <td className="px-4 py-3.5">
                      {guest.rsvpStatus === "Pending" ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleWhatsAppShare(guest)}
                            title={
                              validPhone
                                ? `Send RSVP link to ${guest.name} on WhatsApp`
                                : "Add country code (+91) to send on WhatsApp"
                            }
                            aria-label={`Send RSVP link to ${guest.name} on WhatsApp`}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-opacity hover:opacity-90 ${
                              validPhone
                                ? "border-success-foreground/30 bg-success text-success-foreground"
                                : "border-border bg-background text-muted-foreground"
                            }`}
                          >
                            <WhatsAppIcon className="size-3.5 shrink-0" />
                            <span>WhatsApp</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyLink(guest)}
                            className="cursor-pointer rounded-full border border-border-strong bg-background px-3 py-1 text-[11px] font-medium text-primary transition-colors hover:bg-secondary/60"
                          >
                            {isCopied ? "Copied ✓" : "Copy Link"}
                          </button>
                        </div>
                      ) : (
                        <span className="text-[12px] text-muted-foreground">
                          —
                        </span>
                      )}
                    </td>
                  )}

                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEditGuest(guest)}
                        aria-label={`Edit ${guest.name}`}
                        title={`Edit ${guest.name}`}
                        className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-primary transition-colors hover:bg-secondary/60"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteGuest(guest.id)}
                        aria-label={`Delete ${guest.name}`}
                        title={`Delete ${guest.name}`}
                        className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-destructive transition-colors hover:bg-destructive/10"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
        </>
      )}

      {viewingReasonGuest && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reason-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4"
        >
          <div className="w-full max-w-[440px] rounded-[16px] border border-border bg-card p-6 shadow-[var(--shadow-card)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="reason-modal-title"
                  className="font-heading text-[22px] font-normal text-foreground"
                >
                  Decline Reason
                </h3>
                <p className="mt-0.5 text-[13px] text-muted-foreground">
                  {viewingReasonGuest.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingReasonGuest(null)}
                aria-label="Close reason dialog"
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[8px] text-muted-foreground hover:bg-background hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 rounded-[12px] border border-border bg-background p-4 text-[14px] leading-relaxed text-foreground">
              {viewingReasonGuest.declineReason}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingReasonGuest(null)}
                className="cursor-pointer rounded-[8px] bg-primary px-4 py-2 text-[13px] font-medium text-primary-foreground hover:opacity-90"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      {sharingGuest && (
        <ShareRsvpModal
          key={sharingGuest.id}
          open={Boolean(sharingGuest)}
          guest={sharingGuest}
          ceremonies={ceremonies}
          weddingName={weddingName}
          onClose={() => setSharingGuest(null)}
          onEditGuest={onEditGuest}
          onShareWhatsApp={onShareWhatsApp}
        />
      )}
    </section>
  );
}
