"use client";

import { useRef, useState } from "react";
import { GuestKpiBar } from "@/components/guests/guest-kpi-bar";
import { GuestModal } from "@/components/guests/guest-modal";
import { GuestSideSelector } from "@/components/guests/guest-side-selector";
import { GuestTable } from "@/components/guests/guest-table";
import { GuestsTour } from "@/components/guests/guests-tour";
import { GuestsPageHeader } from "@/components/guests/page-header";
import {
  Guest,
  downloadSampleGuestCsv,
  getGuestSideTitle,
  isValidWhatsAppPhone,
  parseGuestCsv,
} from "@/lib/guests";
import { useGuideSeen, useWorkspaceData } from "@/lib/workspace-store";

const TOUR_SEEN_KEY = "vows_tour_seen_guests_v1";

export default function GuestsPage() {
  const csvInputRef = useRef<HTMLInputElement>(null);
  const {
    wedding,
    ceremonies,
    guests,
    guestSide,
    dbError,
    setGuestSide,
    saveGuest,
    importGuests,
    markWhatsappSent,
    deleteGuest,
  } = useWorkspaceData();
  const [tourSeen, markTourSeen] = useGuideSeen(TOUR_SEEN_KEY);
  const [tourManualOverride, setTourManualOverride] = useState<boolean | null>(
    null
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const tourOpen = tourManualOverride ?? !tourSeen;

  function handleCloseTour() {
    setTourManualOverride(false);
    markTourSeen();
  }

  function handleStartTour() {
    setTourManualOverride(true);
  }

  const activeGuests = guestSide
    ? guests.filter((g) => g.side === guestSide)
    : [];

  function handleOpenAdd() {
    setEditingGuest(null);
    setModalOpen(true);
  }

  function handleOpenEdit(guest: Guest) {
    setEditingGuest(guest);
    setModalOpen(true);
  }

  function handleSaveGuest(saved: Guest) {
    void saveGuest(saved);
  }

  async function handleCsvUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !guestSide) return;
    const text = await file.text();
    const { imported, duplicateCount } = parseGuestCsv(
      text,
      guestSide,
      activeGuests
    );

    if (imported.length > 0) {
      const invalidCount = imported.filter(
        (g) => !isValidWhatsAppPhone(g.phone)
      ).length;
      await importGuests(imported);

      const parts = [
        `Imported ${imported.length} ${
          imported.length === 1 ? "guest" : "guests"
        } into ${getGuestSideTitle(guestSide)}`,
      ];
      if (duplicateCount > 0) {
        parts.push(
          `${duplicateCount} duplicate ${
            duplicateCount === 1 ? "number" : "numbers"
          } skipped`
        );
      }
      if (invalidCount > 0) {
        parts.push(
          `${invalidCount} ${
            invalidCount === 1 ? "row needs" : "rows need"
          } country code 91 before sending WhatsApp RSVPs`
        );
      }
      setStatusBanner(`${parts.join(". ")}.`);
    } else if (duplicateCount > 0) {
      setStatusBanner(
        `No new guests imported — ${duplicateCount} duplicate phone ${
          duplicateCount === 1 ? "number was" : "numbers were"
        } skipped.`
      );
    }
    e.target.value = "";
  }

  function handleTriggerRsvpBlast() {
    if (!guestSide) return;
    const validGuests = activeGuests.filter((g) =>
      isValidWhatsAppPhone(g.phone)
    );
    const validCount = validGuests.length;
    const skippedCount = activeGuests.length - validCount;

    void markWhatsappSent(
      validGuests.map((g) => g.id),
      "Just now (T-7d)"
    );

    const listTitle = getGuestSideTitle(guestSide);
    setStatusBanner(
      skippedCount > 0
        ? `Sent T-7d WhatsApp RSVP to ${validCount} guests in ${listTitle} (${skippedCount} skipped due to missing country code).`
        : `Sent T-7d WhatsApp RSVP to all ${validCount} guests in ${listTitle}.`
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[1132px] flex-col gap-5">
      <GuestsPageHeader
        side={guestSide}
        tourOpen={tourOpen}
        onStartTour={handleStartTour}
        onSwitchSide={
          guestSide
            ? () => {
                setGuestSide(guestSide === "bride" ? "groom" : "bride");
                setStatusBanner(null);
              }
            : undefined
        }
      />

      {dbError && (
        <div
          role="alert"
          className="rounded-[12px] border border-destructive/30 bg-destructive/10 px-4 py-3 text-[13px] font-medium text-destructive"
        >
          Database sync notice: {dbError}
        </div>
      )}

      {!guestSide ? (
        <GuestSideSelector
          onSelectSide={(side) => {
            setGuestSide(side);
            setStatusBanner(null);
          }}
        />
      ) : (
        <>
          <GuestKpiBar side={guestSide} guests={activeGuests} />

          <div className="flex flex-col gap-4 rounded-[14px] border border-border bg-card px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
            <div
              data-tour="guests-actions-bar"
              className="flex flex-wrap items-center gap-3"
            >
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
                ↑ Upload CSV ({guestSide === "bride" ? "Bride's" : "Groom's"}{" "}
                List)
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

            {/* <button
              type="button"
              data-tour="guests-rsvp-blast"
              onClick={handleTriggerRsvpBlast}
              disabled={activeGuests.length === 0}
              className="w-full cursor-pointer rounded-full bg-success-foreground px-5 py-2.5 text-center text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 lg:w-auto"
            >
              Trigger T-7d WhatsApp RSVP Blast (Sandbox)
            </button> */}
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
            side={guestSide}
            guests={activeGuests}
            ceremonies={ceremonies}
            weddingName={wedding.coupleNames}
            onAddFirstGuest={handleOpenAdd}
            onEditGuest={handleOpenEdit}
            onDeleteGuest={(id) => void deleteGuest(id)}
            onShareWhatsApp={(guest) =>
              void markWhatsappSent([guest.id], "Shared on WhatsApp")
            }
          />

          {modalOpen && (
            <GuestModal
              key={editingGuest?.id ?? `new-${guestSide}`}
              open={modalOpen}
              side={guestSide}
              initialGuest={editingGuest}
              onClose={() => setModalOpen(false)}
              onSave={handleSaveGuest}
            />
          )}
        </>
      )}

      <GuestsTour open={tourOpen} onClose={handleCloseTour} />
    </div>
  );
}
