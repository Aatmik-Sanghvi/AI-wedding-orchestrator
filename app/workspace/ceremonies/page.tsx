"use client";

import { useState } from "react";
import { CeremonyEditorModal } from "@/components/ceremonies/ceremony-editor-modal";
import { CeremonyPageHeader } from "@/components/ceremonies/page-header";
import { CeremonyTimeline } from "@/components/ceremonies/ceremony-timeline";
import { WeddingOverview } from "@/components/ceremonies/wedding-overview";
import {
  Ceremony,
  INITIAL_CEREMONIES,
  INITIAL_WEDDING,
} from "@/lib/ceremonies";

export default function CeremoniesPage() {
  const [ceremonies, setCeremonies] = useState<Ceremony[]>(INITIAL_CEREMONIES);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCeremony, setEditingCeremony] = useState<Ceremony | null>(null);
  const [defaultIsMuhurat, setDefaultIsMuhurat] = useState(false);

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
    setCeremonies((prev) => {
      const exists = prev.some((c) => c.id === saved.id);
      const updatedList = exists
        ? prev.map((c) => (c.id === saved.id ? saved : c))
        : [...prev, saved];

      // Ensure at most one ceremony holds the primary Muhurat highlight
      if (saved.isMuhurat) {
        return updatedList.map((c) =>
          c.id === saved.id
            ? c
            : c.isMuhurat
            ? {
                ...c,
                isMuhurat: false,
                reminderChannel: "WhatsApp + SMS · T−24h",
              }
            : c
        );
      }
      return updatedList;
    });
    setModalOpen(false);
  }

  function handleDeleteCeremony(id: string) {
    setCeremonies((prev) => prev.filter((c) => c.id !== id));
    setModalOpen(false);
  }

  return (
    <div className="mx-auto flex w-full max-w-[1132px] flex-col gap-6">
      <CeremonyPageHeader />
      <WeddingOverview
        wedding={INITIAL_WEDDING}
        ceremonies={ceremonies}
        onEditMuhurat={handleEditMuhurat}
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
    </div>
  );
}
