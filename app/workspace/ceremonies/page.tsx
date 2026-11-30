"use client";

import { useState } from "react";
import { CeremoniesTour } from "@/components/ceremonies/ceremonies-tour";
import { CeremonyEditorModal } from "@/components/ceremonies/ceremony-editor-modal";
import { CeremonyTimeline } from "@/components/ceremonies/ceremony-timeline";
import { CeremonyPageHeader } from "@/components/ceremonies/page-header";
import { WeddingOverview } from "@/components/ceremonies/wedding-overview";
import { WeddingProfileModal } from "@/components/ceremonies/wedding-profile-modal";
import { Ceremony, WeddingProfile } from "@/lib/ceremonies";
import { useGuideSeen, useWorkspaceData } from "@/lib/workspace-store";

const TOUR_SEEN_KEY = "vows_tour_seen_ceremonies_v1";

export default function CeremoniesPage() {
  const {
    wedding,
    ceremonies,
    dbError,
    setWedding,
    saveCeremony,
    deleteCeremony,
  } = useWorkspaceData();
  const [tourSeen, markTourSeen] = useGuideSeen(TOUR_SEEN_KEY);
  const [tourManualOverride, setTourManualOverride] = useState<boolean | null>(
    null
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [weddingModalOpen, setWeddingModalOpen] = useState(false);
  const [editingCeremony, setEditingCeremony] = useState<Ceremony | null>(null);
  const [defaultIsMuhurat, setDefaultIsMuhurat] = useState(false);

  const tourOpen = tourManualOverride ?? !tourSeen;

  function handleCloseTour() {
    setTourManualOverride(false);
    markTourSeen();
  }

  function handleStartTour() {
    setTourManualOverride(true);
  }

  function openAddModal(asMuhurat = false) {
    setEditingCeremony(null);
    setDefaultIsMuhurat(asMuhurat);
    setModalOpen(true);
  }

  function openEditModal(ceremony: Ceremony) {
    setEditingCeremony(ceremony);
    setDefaultIsMuhurat(ceremony.isMuhurat);
    setModalOpen(true);
  }

  function handleEditMuhurat() {
    const muhurat = ceremonies.find((c) => c.isMuhurat);
    if (muhurat) {
      openEditModal(muhurat);
    } else {
      openAddModal(true);
    }
  }

  function handleSaveCeremony(saved: Ceremony) {
    void saveCeremony(saved);
    setModalOpen(false);
  }

  function handleDeleteCeremony(id: string) {
    void deleteCeremony(id);
    setModalOpen(false);
  }

  function handleSaveWedding(updated: WeddingProfile) {
    setWedding(updated);
    setWeddingModalOpen(false);
  }

  return (
    <div className="mx-auto flex w-full max-w-[1132px] flex-col gap-6">
      <CeremonyPageHeader tourOpen={tourOpen} onStartTour={handleStartTour} />

      {dbError && (
        <div className="rounded-[10px] border border-muhurat-border bg-muhurat px-4 py-3 text-[13px] font-medium text-muhurat-foreground">
          Database sync notice: {dbError}
        </div>
      )}

      <WeddingOverview
        wedding={wedding}
        ceremonies={ceremonies}
        onEditMuhurat={handleEditMuhurat}
        onEditWedding={() => setWeddingModalOpen(true)}
      />

      <CeremonyTimeline
        ceremonies={ceremonies}
        onAddCeremony={() => openAddModal(false)}
        onSetMuhurat={() => openAddModal(true)}
        onEditCeremony={openEditModal}
      />

      {modalOpen && (
        <CeremonyEditorModal
          key={editingCeremony?.id ?? `new-${defaultIsMuhurat}`}
          open={modalOpen}
          initialCeremony={editingCeremony}
          defaultIsMuhurat={defaultIsMuhurat}
          existingCeremonies={ceremonies}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveCeremony}
          onDelete={handleDeleteCeremony}
        />
      )}

      {weddingModalOpen && (
        <WeddingProfileModal
          open={weddingModalOpen}
          initialWedding={wedding}
          onClose={() => setWeddingModalOpen(false)}
          onSave={handleSaveWedding}
        />
      )}

      <CeremoniesTour open={tourOpen} onClose={handleCloseTour} />
    </div>
  );
}
