"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { formatShortDate, formatTime12h } from "@/lib/ceremonies";
import {
  POSTER_STYLES,
  PosterStyle,
  StudioCeremonyOption,
  buildWhatsAppShareUrl,
  downloadPosterAsPng,
  extractCoupleParts,
  getSelectedCeremonyDetails,
} from "@/lib/studio";

interface PosterCanvasPanelProps {
  coupleNamesInput: string;
  selectedCeremony: StudioCeremonyOption;
  activeHashtag: string;
  posterMode: "ceremony" | "full";
  posterStyle: PosterStyle;
  isGeneratingPoster: boolean;
  onSelectStyle: (style: PosterStyle) => void;
  onGeneratePoster: (mode: "ceremony" | "full") => void;
}

export function PosterCanvasPanel({
  coupleNamesInput,
  selectedCeremony,
  activeHashtag,
  posterMode,
  posterStyle,
  isGeneratingPoster,
  onSelectStyle,
  onGeneratePoster,
}: PosterCanvasPanelProps) {
  const [copiedCaption, setCopiedCaption] = useState(false);
  const { displayNames } = extractCoupleParts(coupleNamesInput);
  const ceremonyDetails = getSelectedCeremonyDetails(selectedCeremony);

  const isIvoryStyle = posterStyle === "Ivory Minimal";

  const subtitleLine =
    posterMode === "ceremony"
      ? `Invite you to celebrate their ${selectedCeremony}`
      : "Invite you to celebrate their wedding festivities";

  const dateCityLine =
    posterMode === "ceremony" && ceremonyDetails
      ? `${formatShortDate(ceremonyDetails.date).toUpperCase()} 2027  •  ${ceremonyDetails.venueName.toUpperCase()}`
      : "14–16 FEBRUARY 2027  •  JAIPUR";

  const muhuratTitle =
    posterMode === "ceremony" && ceremonyDetails
      ? `${ceremonyDetails.name.toUpperCase()} TIMING`
      : "AUSPICIOUS MUHURAT (PHERAS)";

  const muhuratDetails =
    posterMode === "ceremony" && ceremonyDetails
      ? `${formatShortDate(ceremonyDetails.date)} 2027 at ${formatTime12h(
          ceremonyDetails.startTime
        )} IST  •  ${ceremonyDetails.venueName}`
      : "16 Feb 2027 at 7:30 PM IST  •  Samode Palace, Jaipur";

  const whatsappUrl = buildWhatsAppShareUrl({
    displayNames,
    hashtag: activeHashtag,
    muhuratLine: muhuratDetails,
    venueLine: "Samode Palace, Jaipur",
    mode: posterMode,
    ceremonyName: selectedCeremony,
  });

  function handleDownloadPng() {
    downloadPosterAsPng({
      displayNames,
      hashtag: activeHashtag,
      subtitleLine,
      dateCityLine,
      muhuratTitle,
      muhuratDetails,
      style: posterStyle,
    });
  }

  async function handleCopyCaption() {
    const caption = `${displayNames} — ${subtitleLine}\n${muhuratDetails}\n${activeHashtag}`;
    try {
      await navigator.clipboard.writeText(caption);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2500);
    } catch {
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2500);
    }
  }

  return (
    <section
      aria-label="AI invite poster and preview"
      className="flex w-full flex-1 flex-col gap-4 rounded-[16px] border border-border bg-card p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-[12px] font-medium text-primary-muted">
            02 / AI invite poster &amp; preview
          </span>
          <h2 className="font-heading text-[22px] font-semibold leading-snug text-foreground">
            Live Poster Canvas
          </h2>
        </div>

        <div className="relative">
          <select
            aria-label="Poster style"
            value={posterStyle}
            onChange={(e) => onSelectStyle(e.target.value as PosterStyle)}
            className="cursor-pointer appearance-none rounded-full border border-border-strong bg-background py-2 pr-8 pl-4 text-[12px] font-medium text-foreground focus:border-primary focus:outline-none"
          >
            {POSTER_STYLES.map((style) => (
              <option key={style} value={style}>
                Style: {style}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onGeneratePoster("ceremony")}
          disabled={isGeneratingPoster}
          className={`inline-flex cursor-pointer items-center justify-center rounded-full border px-4 py-2.5 text-[12px] font-medium transition-colors disabled:opacity-60 ${
            posterMode === "ceremony"
              ? "border-primary bg-secondary text-primary"
              : "border-border bg-background text-primary hover:bg-secondary/60"
          }`}
        >
          Generate {selectedCeremony} Invite
        </button>

        <button
          type="button"
          onClick={() => onGeneratePoster("full")}
          disabled={isGeneratingPoster}
          className={`inline-flex cursor-pointer items-center justify-center rounded-full px-4 py-2.5 text-[12px] font-semibold transition-opacity hover:opacity-90 disabled:opacity-60 ${
            posterMode === "full"
              ? "bg-primary text-primary-foreground"
              : "border border-primary bg-primary/90 text-primary-foreground"
          }`}
        >
          Generate Entire Event Invitation
        </button>
      </div>

      {isGeneratingPoster ? (
        <div className="flex min-h-[440px] w-full flex-col items-center justify-center gap-4 rounded-[16px] border-2 border-muhurat-border bg-background p-8 text-center">
          <div className="flex w-full max-w-[288px] flex-col gap-3">
            <div className="h-8 w-full rounded-[6px] bg-secondary" />
            <div className="mx-auto h-8 w-3/4 rounded-[6px] bg-secondary" />
            <div className="h-8 w-full rounded-[6px] bg-secondary" />
          </div>
          <p className="font-heading text-[22px] text-foreground">
            A little magic in progress
          </p>
          <p className="text-[13px] text-muted-foreground">
            Composing your {posterStyle} invitation with {activeHashtag}
          </p>
        </div>
      ) : (
        <div
          className={`flex w-full flex-col items-center justify-center rounded-[16px] border-2 border-muhurat-border p-4 sm:p-8 ${
            isIvoryStyle ? "bg-background" : "bg-primary"
          }`}
        >
          <div
            className={`flex w-full flex-col items-center justify-center gap-4 rounded-[12px] border border-muhurat-border px-4 py-8 text-center sm:px-9 sm:py-10 ${
              isIvoryStyle ? "bg-card" : "bg-primary"
            }`}
          >
            <Image
              src="/images/studio/crest.svg"
              alt="Wedding crest"
              width={44}
              height={44}
              className="size-11"
            />

            <p
              className={`text-[11px] font-medium tracking-wider uppercase ${
                isIvoryStyle ? "text-muhurat-foreground" : "text-muhurat-border"
              }`}
            >
              Together with their families
            </p>

            <h3
              className={`font-heading text-3xl font-semibold leading-tight sm:text-[44px] ${
                isIvoryStyle ? "text-foreground" : "text-primary-foreground"
              }`}
            >
              {displayNames}
            </h3>

            <span className="inline-flex items-center rounded-full border border-muhurat-border bg-muhurat px-4 py-1.5 text-[13px] font-medium text-muhurat-foreground">
              {activeHashtag}
            </span>

            <div
              className={`space-y-1 text-[14px] font-medium ${
                isIvoryStyle ? "text-muted-foreground" : "text-secondary"
              }`}
            >
              <p>{subtitleLine}</p>
              <p className="tabular-nums">{dateCityLine}</p>
            </div>

            <div
              className={`mt-1 flex flex-col items-center gap-1 rounded-[10px] border border-muhurat-border px-5 py-3 ${
                isIvoryStyle ? "bg-muhurat" : "bg-primary-muted/40"
              }`}
            >
              <span
                className={`text-[10px] font-semibold tracking-wider uppercase ${
                  isIvoryStyle
                    ? "text-muhurat-foreground"
                    : "text-muhurat-border"
                }`}
              >
                {muhuratTitle}
              </span>
              <span
                className={`text-[13px] font-medium tabular-nums ${
                  isIvoryStyle ? "text-foreground" : "text-primary-foreground"
                }`}
              >
                {muhuratDetails}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full cursor-pointer items-center justify-center rounded-full bg-success-foreground px-4 py-3 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 whitespace-nowrap sm:w-auto sm:flex-1"
        >
          Share to WhatsApp (Guest List)
        </a>
        <button
          type="button"
          onClick={handleDownloadPng}
          className="inline-flex w-full cursor-pointer items-center justify-center rounded-full border border-border-strong bg-background px-4 py-3 text-[13px] font-medium text-foreground transition-colors hover:bg-secondary/60 whitespace-nowrap sm:w-auto"
        >
          Download PNG
        </button>
        <button
          type="button"
          onClick={handleCopyCaption}
          className="inline-flex w-full cursor-pointer items-center justify-center rounded-full border border-border-strong bg-secondary px-4 py-3 text-[13px] font-medium text-primary transition-colors hover:bg-secondary/80 whitespace-nowrap sm:w-auto"
        >
          {copiedCaption ? "Caption Copied" : "Share to Instagram / FB"}
        </button>
      </div>

      <p className="text-[12px] font-normal text-muted-foreground">
        Selected hashtag ({activeHashtag}) is always embedded in every ceremony
        and full-event invitation. Auto-copied on IG/FB share.
      </p>
    </section>
  );
}
