"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import {
  Guest,
  GuestGroup,
  GuestSide,
  isValidWhatsAppPhone,
} from "@/lib/guests";

interface GuestTableProps {
  side: GuestSide;
  guests: Guest[];
  onAddFirstGuest: () => void;
  onEditGuest: (guest: Guest) => void;
}

export function GuestTable({
  side,
  guests,
  onAddFirstGuest,
  onEditGuest,
}: GuestTableProps) {
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<"All" | GuestGroup>("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const familyCount = guests.filter((g) => g.group === "Family").length;
  const friendCount = guests.filter((g) => g.group === "Friend").length;
  const vipCount = guests.filter((g) => g.group === "VIP").length;

  const filtered = guests.filter((guest) => {
    if (groupFilter !== "All" && guest.group !== groupFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        guest.name.toLowerCase().includes(q) ||
        guest.phone.toLowerCase().includes(q)
      );
    }
    return true;
  });

  async function handleCopyLink(guest: Guest) {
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

  if (guests.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-[16px] border border-border bg-card p-6 sm:max-w-md">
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

        <div className="flex flex-wrap items-center gap-2">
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
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-[11px] font-medium tabular-nums transition-colors ${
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

              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 font-medium text-primary">
                  {guest.side === "bride" ? "Bride's List" : "Groom's List"}
                </span>
                <span className="inline-flex items-center rounded-full bg-background px-2.5 py-0.5 font-medium text-foreground">
                  {guest.group}
                </span>
                <span
                  className={`tabular-nums ${
                    validPhone ? "text-muted-foreground" : "text-destructive"
                  }`}
                >
                  {validPhone
                    ? guest.lastWhatsappSent ?? "Not sent yet"
                    : "Not sent — Fix phone"}
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleCopyLink(guest)}
                className="w-full cursor-pointer rounded-full border border-border-strong bg-background px-3 py-2 text-[12px] font-medium text-primary transition-colors hover:bg-secondary/60"
              >
                {isCopied ? "Copied ✓" : "Copy RSVP Link"}
              </button>
            </div>
          );
        })}
      </div>

      <div className="hidden xl:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-y border-border bg-background text-[11px] font-medium text-muted-foreground">
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Phone</th>
              <th className="px-4 py-3 font-medium">Guest list</th>
              <th className="px-4 py-3 font-medium">Group</th>
              <th className="px-4 py-3 font-medium">RSVP status</th>
              <th className="px-4 py-3 font-medium">Last WhatsApp sent</th>
              <th className="px-5 py-3 font-medium">Personal RSVP link</th>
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

                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-primary">
                      {guest.side === "bride" ? "Bride's List" : "Groom's List"}
                    </span>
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

                  <td
                    className={`px-4 py-3.5 text-[12px] tabular-nums ${
                      validPhone ? "text-muted-foreground" : "text-destructive"
                    }`}
                  >
                    {validPhone
                      ? guest.lastWhatsappSent ?? "Not sent yet"
                      : "Not sent — Fix phone"}
                  </td>

                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleCopyLink(guest)}
                      className="cursor-pointer rounded-full border border-border-strong bg-background px-3 py-1 text-[11px] font-medium text-primary transition-colors hover:bg-secondary/60"
                    >
                      {isCopied ? "Copied ✓" : "Copy RSVP Link"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
