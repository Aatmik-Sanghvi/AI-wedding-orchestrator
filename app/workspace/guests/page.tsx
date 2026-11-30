"use client";

import { useRef, useState } from "react";
import { GuestKpiBar } from "@/components/guests/guest-kpi-bar";
import { GuestModal } from "@/components/guests/guest-modal";
import { GuestTable } from "@/components/guests/guest-table";
import { GuestsPageHeader } from "@/components/guests/page-header";
import {
  Guest,
  GuestSide,
  INITIAL_GUESTS,
  downloadSampleGuestCsv,
  isValidWhatsAppPhone,
  parseGuestCsv,
} from "@/lib/guests";

export default function GuestsPage() {
  const csvInputRef = useRef<HTMLInputElement>(null);
  const [guests, setGuests] = useState<Guest[]>(INITIAL_GUESTS);
  const [activeSide, setActiveSide] = useState<GuestSide>("bride");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const brideGuests = guests.filter((g) => g.side === "bride");
  const groomGuests = guests.filter((g) => g.side === "groom");
  const activeGuests = activeSide === "bride" ? brideGuests : groomGuests;

  function handleOpenAdd() {
    setEditingGuest(null);
    setModalOpen(true);
  }

  function handleOpenEdit(guest: Guest) {
    setEditingGuest(guest);
    setModalOpen(true);
  }

  function handleSaveGuest(saved: Guest) {
    setGuests((prev) => {
      const exists = prev.some((g) => g.id === saved.id);
      return exists
        ? prev.map((g) => (g.id === saved.id ? saved : g))
        : [saved, ...prev];
    });
  }

  async function handleCsvUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseGuestCsv(text, activeSide);
    if (parsed.length > 0) {
      const invalidCount = parsed.filter(
        (g) => !isValidWhatsAppPhone(g.phone)
      ).length;
      setGuests((prev) => [...parsed, ...prev]);
      setStatusBanner(
        invalidCount > 0
          ? `Imported ${parsed.length} guests. ${invalidCount} ${
              invalidCount === 1 ? "row needs" : "rows need"
            } a country code (+91) before sending WhatsApp RSVPs.`
          : `${parsed.length} guests imported into ${
              activeSide === "bride" ? "Bride's" : "Groom's"
            } Guest List.`
      );
    }
    e.target.value = "";
  }

  function handleTriggerRsvpBlast() {
    const validCount = activeGuests.filter((g) =>
      isValidWhatsAppPhone(g.phone)
    ).length;
    const skippedCount = activeGuests.length - validCount;

    setGuests((prev) =>
      prev.map((g) =>
        g.side === activeSide && isValidWhatsAppPhone(g.phone)
          ? { ...g, lastWhatsappSent: "Just now (T-7d)" }
          : g
      )
    );

    setStatusBanner(
      skippedCount > 0
        ? `Sent T-7d WhatsApp RSVP to ${validCount} guests in ${
            activeSide === "bride" ? "Bride's" : "Groom's"
          } list (${skippedCount} skipped due to missing country code).`
        : `Sent T-7d WhatsApp RSVP to all ${validCount} guests in ${
            activeSide === "bride" ? "Bride's" : "Groom's"
          } list.`
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1132px] flex-col gap-5">
      <GuestsPageHeader />

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
        <div
          role="tablist"
          aria-label="Individual guest lists"
          className="grid w-full grid-cols-2 items-center gap-1.5 rounded-full border border-border bg-card p-1 sm:inline-flex sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSide === "bride"}
            onClick={() => {
              setActiveSide("bride");
              setStatusBanner(null);
            }}
            className={`cursor-pointer rounded-full px-3 py-2 text-[12px] font-medium tabular-nums transition-colors sm:px-4 sm:text-[13px] ${
              activeSide === "bride"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-primary"
            }`}
          >
            Bride&apos;s Guest List ({brideGuests.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSide === "groom"}
            onClick={() => {
              setActiveSide("groom");
              setStatusBanner(null);
            }}
            className={`cursor-pointer rounded-full px-3 py-2 text-[12px] font-medium tabular-nums transition-colors sm:px-4 sm:text-[13px] ${
              activeSide === "groom"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-primary"
            }`}
          >
            Groom&apos;s Guest List ({groomGuests.length})
          </button>
        </div>

        <p className="text-[12px] font-medium text-primary-muted">
          Invitations &amp; WhatsApp RSVPs are managed and sent per individual
          guest list.
        </p>
      </div>

      <GuestKpiBar side={activeSide} guests={activeGuests} />

      <div className="flex flex-col gap-4 rounded-[14px] border border-border bg-card px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={csvInputRef}
            type="file"
            accept=".csv,.txt"
            onChange={handleCsvUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => csvInputRef.current?.click()}
            className="cursor-pointer rounded-full border border-border-strong bg-background px-4 py-2.5 text-[12px] font-medium text-foreground transition-colors hover:bg-secondary/50"
          >
            ↑ Upload CSV ({activeSide === "bride" ? "Bride's" : "Groom's"} List)
          </button>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="cursor-pointer rounded-full border border-border-strong bg-secondary px-4 py-2.5 text-[12px] font-medium text-primary transition-colors hover:bg-secondary/80"
          >
            + Add Guest
          </button>

          <button
            type="button"
            onClick={downloadSampleGuestCsv}
            className="cursor-pointer text-[12px] font-medium text-primary-muted transition-opacity hover:opacity-80"
          >
            Download sample CSV
          </button>
        </div>

        <button
          type="button"
          onClick={handleTriggerRsvpBlast}
          className="w-full cursor-pointer rounded-full bg-success-foreground px-5 py-2.5 text-center text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 lg:w-auto"
        >
          Trigger T-7d WhatsApp RSVP Blast (Sandbox)
        </button>
      </div>

      {statusBanner && (
        <div className="flex items-center justify-between gap-3 rounded-[12px] border border-border bg-success px-4 py-3 text-[13px] font-medium text-success-foreground">
          <span>{statusBanner}</span>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="cursor-pointer text-[12px] font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <GuestTable
        side={activeSide}
        guests={activeGuests}
        onAddFirstGuest={handleOpenAdd}
        onEditGuest={handleOpenEdit}
      />

      {modalOpen && (
        <GuestModal
          key={editingGuest?.id ?? `new-${activeSide}`}
          open={modalOpen}
          side={activeSide}
          initialGuest={editingGuest}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveGuest}
        />
      )}
    </div>
  );
}
