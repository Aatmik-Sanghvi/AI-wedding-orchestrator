"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Plus } from "lucide-react";
import {
  Ceremony,
  WeddingProfile,
  deriveDateRangeFromCeremonies,
  formatShortDate,
  formatTime12h,
} from "@/lib/ceremonies";
import {
  STUDIO_CEREMONIES,
  STUDIO_VIBES,
  StudioVibe,
} from "@/lib/studio";

interface CreativeBriefPanelProps {
  wedding: WeddingProfile;
  ceremonies: Ceremony[];
  coupleNamesInput: string;
  onCoupleNamesChange: (value: string) => void;
  selectedCeremony: string;
  onSelectCeremony: (ceremony: string) => void;
  selectedVibe: StudioVibe;
  onSelectVibe: (vibe: StudioVibe) => void;
  hashtags: string[];
  activeHashtag: string;
  onSelectHashtag: (tag: string) => void;
  onAddCustomHashtag: (tag: string) => void;
  onGenerateHashtags: () => void;
  isGeneratingHashtags: boolean;
}

export function CreativeBriefPanel({
  wedding,
  ceremonies,
  coupleNamesInput,
  onCoupleNamesChange,
  selectedCeremony,
  onSelectCeremony,
  selectedVibe,
  onSelectVibe,
  hashtags,
  activeHashtag,
  onSelectHashtag,
  onAddCustomHashtag,
  onGenerateHashtags,
  isGeneratingHashtags,
}: CreativeBriefPanelProps) {
  const [customTagInput, setCustomTagInput] = useState("");

  const ceremonyOptions =
    ceremonies.length > 0
      ? ceremonies.map((c) => c.name)
      : [...STUDIO_CEREMONIES];

  const muhurat = ceremonies.find((c) => c.isMuhurat);
  const derivedDates =
    wedding.dateRange.trim() || deriveDateRangeFromCeremonies(ceremonies);
  const primaryVenue =
    muhurat?.venueName || ceremonies[0]?.venueName || wedding.city || "";

  function handleAddCustomTag() {
    const trimmed = customTagInput.trim();
    if (!trimmed) return;
    const normalized = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
    onAddCustomHashtag(normalized);
    setCustomTagInput("");
  }

  return (
    <section
      aria-label="Creative brief and hashtags"
      className="flex w-full flex-col gap-4 rounded-[16px] border border-border bg-card p-6 lg:w-[448px] lg:shrink-0"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-[12px] font-medium text-primary-muted">
          01 / Creative brief &amp; hashtags
        </span>
        <span className="inline-flex items-center rounded-full bg-success px-3 py-1 text-[11px] font-medium leading-none text-success-foreground">
          {ceremonies.length > 0 ? "Synced with 01" : "Ready"}
        </span>
      </div>

      <h2 className="font-heading text-[22px] font-semibold leading-snug text-foreground">
        Couple &amp; Wedding Details
      </h2>

      <div data-tour="studio-couple-names" className="flex flex-col gap-1.5">
        <label
          htmlFor="couple-names-input"
          className="text-[12px] font-medium text-foreground"
        >
          Couple Names &amp; Nicknames *
        </label>
        <input
          id="couple-names-input"
          type="text"
          value={coupleNamesInput}
          placeholder="e.g., Priya & Kabir (Nicknames: PriBir)"
          onChange={(e) => onCoupleNamesChange(e.target.value)}
          className="h-11 w-full rounded-[10px] border border-border-strong bg-background px-4 text-[13px] font-medium text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
        />
      </div>

      <div data-tour="studio-ceremony-vibe" className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-[12px] font-medium text-foreground">
            Select Ceremony / Function (Optional)
          </p>
          <div className="flex flex-wrap gap-2">
            {ceremonyOptions.map((ceremony) => {
              const active = selectedCeremony === ceremony;
              return (
                <button
                  key={ceremony}
                  type="button"
                  onClick={() => onSelectCeremony(ceremony)}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    active
                      ? "border-primary bg-secondary text-primary"
                      : "border-border bg-background text-muted-foreground hover:text-primary"
                  }`}
                >
                  {ceremony}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-[12px] font-medium text-foreground">Vibe / Theme</p>
          <div className="flex flex-wrap gap-2">
            {STUDIO_VIBES.map((vibe) => {
              const active = selectedVibe === vibe;
              return (
                <button
                  key={vibe}
                  type="button"
                  onClick={() => onSelectVibe(vibe)}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-primary"
                  }`}
                >
                  {vibe}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div
        data-tour="studio-muhurat-sync"
        className="flex flex-col gap-1.5 rounded-[12px] border border-muhurat-border bg-muhurat p-4"
      >
        <span className="text-[11px] font-medium text-muhurat-foreground">
          Auto-pulled from 01 / Ceremony &amp; Muhurat
        </span>
        {muhurat ? (
          <>
            <p className="text-[13px] font-semibold text-foreground tabular-nums">
              Muhurat: {formatShortDate(muhurat.date)},{" "}
              {formatTime12h(muhurat.startTime)} IST
            </p>
            <p className="text-[12px] text-muted-foreground tabular-nums">
              {derivedDates ? `Dates: ${derivedDates} • ` : ""}
              Venue: {muhurat.venueName}
            </p>
          </>
        ) : (
          <div className="flex flex-col gap-1">
            <p className="text-[13px] font-medium text-foreground">
              {derivedDates || primaryVenue
                ? `${derivedDates}${derivedDates && primaryVenue ? " • " : ""}${primaryVenue}`
                : "No ceremonies or Muhurat scheduled yet."}
            </p>
            <Link
              href="/workspace/ceremonies"
              className="text-[12px] font-semibold text-muhurat-foreground underline-offset-2 hover:underline"
            >
              Add Muhurat &amp; ceremonies in 01 →
            </Link>
          </div>
        )}
      </div>

      <div data-tour="studio-hashtags" className="flex flex-col gap-3">
        <div className="h-px w-full bg-border" />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[13px] font-semibold text-foreground tabular-nums">
            Select Active Hashtag ({hashtags.length} available)
          </p>
          <span className="text-[11px] font-medium text-success-foreground">
            Included in every invite
          </span>
        </div>

        {hashtags.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {hashtags.map((tag) => {
              const active = activeHashtag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onSelectHashtag(tag)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    active
                      ? "border-primary bg-secondary text-primary"
                      : "border-border bg-background text-foreground hover:border-border-strong"
                  }`}
                >
                  {active && <Check className="size-3.5" />}
                  <span>{tag}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-[12px] text-muted-foreground">
            Enter couple names above and add your own hashtag or generate ideas below.
          </p>
        )}

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={customTagInput}
            onChange={(e) => setCustomTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddCustomTag();
              }
            }}
            placeholder="Add custom hashtag (e.g., #PriyaWedsKabir)"
            className="h-9 flex-1 rounded-full border border-border bg-background px-3.5 text-[12px] text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddCustomTag}
            disabled={!customTagInput.trim()}
            className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-border-strong bg-background px-3 text-[12px] font-medium text-primary transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="size-3.5" />
            <span>Add</span>
          </button>
        </div>

        <div className="flex items-center gap-3 py-0.5">
          <div className="h-px flex-1 bg-border" />
          <span className="text-[11px] font-medium text-muted-foreground uppercase">
            Or
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <button
          type="button"
          onClick={onGenerateHashtags}
          disabled={isGeneratingHashtags || !coupleNamesInput.trim()}
          className="inline-flex w-full cursor-pointer items-center justify-center rounded-full bg-primary px-5 py-3 text-[14px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isGeneratingHashtags ? "Generating Hashtags..." : "Generate Hashtags"}
        </button>
      </div>
    </section>
  );
}
