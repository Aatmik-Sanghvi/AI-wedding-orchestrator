"use client";

import { useEffect, useState } from "react";
import { CreativeBriefPanel } from "@/components/studio/creative-brief-panel";
import { StudioPageHeader } from "@/components/studio/page-header";
import { PosterCanvasPanel } from "@/components/studio/poster-canvas-panel";
import { StudioTour } from "@/components/studio/studio-tour";
import {
  deriveDateRangeFromCeremonies,
  formatShortDate,
  formatTime12h,
} from "@/lib/ceremonies";
import {
  PosterStyle,
  StudioVibe,
  extractCoupleParts,
  generateHashtagSuggestions,
  getSelectedCeremonyDetails,
} from "@/lib/studio";
import { useGuideSeen, useWorkspaceData } from "@/lib/workspace-store";

const STUDIO_TOUR_SEEN_KEY = "vows_tour_seen_studio_v1";

export default function StudioPage() {
  const { wedding, ceremonies, studio, dbError, updateStudio } =
    useWorkspaceData();
  const [tourSeen, markTourSeen] = useGuideSeen(STUDIO_TOUR_SEEN_KEY);
  const [tourManualOverride, setTourManualOverride] = useState<boolean | null>(
    null
  );

  const [isGeneratingHashtags, setIsGeneratingHashtags] = useState(false);
  const [isGeneratingPoster, setIsGeneratingPoster] = useState(false);
  const [posterError, setPosterError] = useState<string | null>(null);
  const [todayIst, setTodayIst] = useState("");

  useEffect(() => {
    const id = window.setTimeout(() => {
      setTodayIst(
        new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Kolkata",
        }).format(new Date())
      );
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const usedToday =
    todayIst && studio.posterQuotaDate === todayIst
      ? studio.posterQuotaCount ?? 0
      : 0;
  const remainingToday = Math.max(0, 2 - usedToday);
  const dailyLimitReached = todayIst !== "" && remainingToday <= 0;

  const syncedCoupleNames = wedding.coupleNames.trim()
    ? wedding.nicknames.trim()
      ? `${wedding.coupleNames.trim()} (Nicknames: ${wedding.nicknames.trim()})`
      : wedding.coupleNames.trim()
    : "";

  const coupleNamesInput = studio.coupleNamesInput || syncedCoupleNames;
  const selectedCeremony =
    studio.selectedCeremony || ceremonies[0]?.name || "Sangeet";
  const syncedHashtag = wedding.hashtag.trim();
  const hashtags =
    studio.hashtags.length > 0
      ? studio.hashtags
      : syncedHashtag
      ? [syncedHashtag]
      : [];
  const activeHashtag = studio.activeHashtag || syncedHashtag;
  const tourOpen = tourManualOverride ?? !tourSeen;

  function handleCloseTour() {
    setTourManualOverride(false);
    markTourSeen();
  }

  function handleStartTour() {
    setTourManualOverride(true);
  }

  async function handleGenerateHashtags() {
    if (!coupleNamesInput.trim()) return;
    setIsGeneratingHashtags(true);

    try {
      const res = await fetch("/api/studio/generate-hashtags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          coupleNames: coupleNamesInput,
          vibe: studio.selectedVibe,
          city: wedding.city,
          year:
            ceremonies[0]?.date.slice(0, 4) ||
            wedding.dateRange.match(/\d{4}/)?.[0] ||
            "",
        }),
      });
      const data = (await res.json()) as { hashtags?: string[] | null };
      if (res.ok && data.hashtags && data.hashtags.length > 0) {
        updateStudio(
          {
            coupleNamesInput,
            hashtags: data.hashtags,
            activeHashtag: data.hashtags[0],
          },
          true
        );
        return;
      }
    } catch {
      // Fall back to local generator
    } finally {
      setIsGeneratingHashtags(false);
    }

    const fallback = generateHashtagSuggestions(
      coupleNamesInput,
      studio.selectedVibe,
      wedding.city,
      ceremonies[0]?.date.slice(0, 4) || ""
    );
    if (fallback.length > 0) {
      updateStudio(
        {
          coupleNamesInput,
          hashtags: fallback,
          activeHashtag: fallback[0],
        },
        true
      );
    }
  }

  function handleAddCustomHashtag(tag: string) {
    const nextTags = hashtags.includes(tag) ? hashtags : [tag, ...hashtags];
    updateStudio({ hashtags: nextTags, activeHashtag: tag }, true);
  }

  async function handleGeneratePoster(mode: "ceremony" | "full") {
    if (!coupleNamesInput.trim()) return;
    if (dailyLimitReached) {
      setPosterError(
        "Daily limit reached: you can generate up to 2 posters per day."
      );
      return;
    }

    updateStudio({ posterMode: mode, coupleNamesInput }, false);
    setPosterError(null);
    setIsGeneratingPoster(true);

    const { displayNames } = extractCoupleParts(coupleNamesInput);
    const ceremonyDetails = getSelectedCeremonyDetails(
      selectedCeremony,
      ceremonies
    );
    const muhurat = ceremonies.find((c) => c.isMuhurat);
    const derivedDates =
      wedding.dateRange.trim() || deriveDateRangeFromCeremonies(ceremonies);

    const dateLine =
      mode === "ceremony" && ceremonyDetails
        ? formatShortDate(ceremonyDetails.date)
        : [derivedDates, wedding.city.trim()].filter(Boolean).join(" • ");

    const venueLine =
      mode === "ceremony" && ceremonyDetails
        ? ceremonyDetails.venueName
        : muhurat?.venueName || wedding.city || "";

    const muhuratLine =
      mode === "ceremony" && ceremonyDetails
        ? `${formatShortDate(ceremonyDetails.date)} at ${formatTime12h(
            ceremonyDetails.startTime
          )} IST`
        : muhurat
        ? `${formatShortDate(muhurat.date)} at ${formatTime12h(
            muhurat.startTime
          )} IST`
        : "";

    try {
      const res = await fetch("/api/studio/generate-poster", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          coupleNames: displayNames || coupleNamesInput.trim(),
          ceremonyName: selectedCeremony,
          mode,
          vibe: studio.selectedVibe,
          posterStyle: studio.posterStyle,
          hashtag: activeHashtag,
          dateLine,
          venueLine,
          muhuratLine,
          customNotes: studio.customNotes,
        }),
      });

      const data = (await res.json()) as {
        imageDataUrl?: string;
        modelUsed?: string;
        quotaDate?: string;
        quotaCount?: number;
        error?: string;
      };

      if (!res.ok || !data.imageDataUrl) {
        if (
          typeof data.quotaDate === "string" &&
          typeof data.quotaCount === "number"
        ) {
          updateStudio(
            {
              posterQuotaDate: data.quotaDate,
              posterQuotaCount: data.quotaCount,
            },
            false
          );
        }
        setPosterError(
          data.error ||
            "Could not generate poster with Cloudflare Worker. You can still use the Template preview."
        );
        return;
      }

      updateStudio(
        {
          posterMode: mode,
          generatedPosterUrl: data.imageDataUrl,
          generatedModelUsed: data.modelUsed ?? "Cloudflare Workers AI",
          posterQuotaDate: data.quotaDate ?? todayIst,
          posterQuotaCount: data.quotaCount ?? usedToday + 1,
        },
        true
      );
    } catch {
      setPosterError(
        "Network error while contacting Cloudflare Worker poster service. Please try again."
      );
    } finally {
      setIsGeneratingPoster(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[1132px] flex-col">
      <StudioPageHeader tourOpen={tourOpen} onStartTour={handleStartTour} />

      {dbError && (
        <div className="mb-4 rounded-[10px] border border-muhurat-border bg-muhurat px-4 py-3 text-[13px] font-medium text-muhurat-foreground">
          Database sync notice: {dbError}
        </div>
      )}

      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <CreativeBriefPanel
          wedding={wedding}
          ceremonies={ceremonies}
          coupleNamesInput={coupleNamesInput}
          onCoupleNamesChange={(val) =>
            updateStudio({ coupleNamesInput: val }, false)
          }
          selectedCeremony={selectedCeremony}
          onSelectCeremony={(val) =>
            updateStudio({ selectedCeremony: val }, true)
          }
          selectedVibe={studio.selectedVibe}
          onSelectVibe={(val: StudioVibe) =>
            updateStudio({ selectedVibe: val }, true)
          }
          hashtags={hashtags}
          activeHashtag={activeHashtag}
          onSelectHashtag={(tag) => updateStudio({ activeHashtag: tag }, true)}
          onAddCustomHashtag={handleAddCustomHashtag}
          onGenerateHashtags={handleGenerateHashtags}
          isGeneratingHashtags={isGeneratingHashtags}
        />
        <PosterCanvasPanel
          wedding={wedding}
          ceremonies={ceremonies}
          coupleNamesInput={coupleNamesInput}
          selectedCeremony={selectedCeremony}
          activeHashtag={activeHashtag}
          posterMode={studio.posterMode}
          posterStyle={studio.posterStyle}
          isGeneratingPoster={isGeneratingPoster}
          generatedPosterUrl={studio.generatedPosterUrl}
          posterError={posterError}
          remainingToday={remainingToday}
          dailyLimitReached={dailyLimitReached}
          customNotes={studio.customNotes}
          onCustomNotesChange={(val) =>
            updateStudio({ customNotes: val }, false)
          }
          onSelectStyle={(val: PosterStyle) =>
            updateStudio({ posterStyle: val }, true)
          }
          onGeneratePoster={handleGeneratePoster}
        />
      </div>

      <StudioTour open={tourOpen} onClose={handleCloseTour} />
    </div>
  );
}
