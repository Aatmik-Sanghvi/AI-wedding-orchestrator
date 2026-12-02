"use client";

import Image from "next/image";
import { useState } from "react";
import { AlertCircle, ChevronDown, Sparkles } from "lucide-react";
import {
  Ceremony,
  WeddingProfile,
  deriveDateRangeFromCeremonies,
  formatShortDate,
  formatTime12h,
} from "@/lib/ceremonies";
import {
  POSTER_STYLES,
  PosterStyle,
  buildWhatsAppShareUrl,
  downloadDataUrlAsPng,
  downloadPosterAsPng,
  extractCoupleParts,
  getSelectedCeremonyDetails,
  renderPosterToPngBlob,
} from "@/lib/studio";

interface PosterCanvasPanelProps {
  wedding: WeddingProfile;
  ceremonies: Ceremony[];
  coupleNamesInput: string;
  selectedCeremony: string;
  activeHashtag: string;
  posterMode: "ceremony" | "full";
  posterStyle: PosterStyle;
  isGeneratingPoster: boolean;
  generatedPosterUrl: string | null;
  posterError: string | null;
  remainingToday: number;
  dailyLimitReached: boolean;
  customNotes: string;
  onCustomNotesChange: (notes: string) => void;
  onSelectStyle: (style: PosterStyle) => void;
  onGeneratePoster: (mode: "ceremony" | "full") => void;
}

export function PosterCanvasPanel({
  wedding,
  ceremonies,
  coupleNamesInput,
  selectedCeremony,
  activeHashtag,
  posterMode,
  posterStyle,
  isGeneratingPoster,
  generatedPosterUrl,
  posterError,
  remainingToday,
  dailyLimitReached,
  customNotes,
  onCustomNotesChange,
  onSelectStyle,
  onGeneratePoster,
}: PosterCanvasPanelProps) {
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [shareHint, setShareHint] = useState<string | null>(null);
  const [isSharingWhatsApp, setIsSharingWhatsApp] = useState(false);
  const [viewMode, setViewMode] = useState<"ai" | "artwork" | "template">("ai");

  const { displayNames } = extractCoupleParts(coupleNamesInput);
  const ceremonyDetails = getSelectedCeremonyDetails(
    selectedCeremony,
    ceremonies
  );
  const muhurat = ceremonies.find((c) => c.isMuhurat);

  const isIvoryStyle = posterStyle === "Ivory Minimal";
  const showAiComposite = Boolean(generatedPosterUrl) && viewMode === "ai";
  const showArtworkOnly = Boolean(generatedPosterUrl) && viewMode === "artwork";

  const subtitleLine =
    posterMode === "ceremony"
      ? `Invite you to celebrate their ${selectedCeremony}`
      : "Invite you to celebrate their wedding festivities";

  const derivedDates =
    wedding.dateRange.trim() || deriveDateRangeFromCeremonies(ceremonies);
  const cityUpper = wedding.city.trim().toUpperCase();

  const dateCityLine =
    posterMode === "ceremony" && ceremonyDetails
      ? `${formatShortDate(ceremonyDetails.date).toUpperCase()}  •  ${ceremonyDetails.venueName.toUpperCase()}`
      : [derivedDates.toUpperCase(), cityUpper].filter(Boolean).join("  •  ");

  const muhuratTitle =
    posterMode === "ceremony" && ceremonyDetails
      ? `${ceremonyDetails.name.toUpperCase()} TIMING`
      : "AUSPICIOUS MUHURAT (PHERAS)";

  const muhuratDetails =
    posterMode === "ceremony" && ceremonyDetails
      ? `${formatShortDate(ceremonyDetails.date)} at ${formatTime12h(
          ceremonyDetails.startTime
        )} IST  •  ${ceremonyDetails.venueName}`
      : muhurat
      ? `${formatShortDate(muhurat.date)} at ${formatTime12h(
          muhurat.startTime
        )} IST  •  ${muhurat.venueName}`
      : "";

  const venueLine =
    posterMode === "ceremony" && ceremonyDetails
      ? ceremonyDetails.venueName
      : muhurat?.venueName || wedding.city || "";

  const whatsappUrl = buildWhatsAppShareUrl({
    displayNames: displayNames || wedding.coupleNames,
    hashtag: activeHashtag,
    muhuratLine: muhuratDetails,
    venueLine,
    mode: posterMode,
    ceremonyName: selectedCeremony,
  });

  function handleDownloadPng() {
    if (showArtworkOnly && generatedPosterUrl) {
      const cleanName = activeHashtag.replace(/^#/, "") || "wedding-artwork";
      downloadDataUrlAsPng(generatedPosterUrl, `${cleanName}.png`);
      return;
    }

    void downloadPosterAsPng({
      displayNames: displayNames || "Your Names",
      hashtag: activeHashtag,
      subtitleLine,
      dateCityLine,
      muhuratTitle,
      muhuratDetails,
      style: posterStyle,
      backgroundImageUrl: showAiComposite ? generatedPosterUrl : null,
    });
  }

  async function handleShareWhatsApp() {
    setIsSharingWhatsApp(true);
    setShareHint(null);

    try {
      const renderParams = {
        displayNames: displayNames || "Your Names",
        hashtag: activeHashtag,
        subtitleLine,
        dateCityLine,
        muhuratTitle,
        muhuratDetails,
        style: posterStyle,
        backgroundImageUrl: generatedPosterUrl,
      };

      const blob = await renderPosterToPngBlob(renderParams);
      const cleanName = activeHashtag.replace(/^#/, "") || "wedding-invite";
      const file = blob
        ? new File([blob], `${cleanName}.png`, { type: "image/png" })
        : null;

      const shareText = [
        `${displayNames || "Our Wedding"} — ${subtitleLine}`,
        muhuratDetails,
        activeHashtag,
      ]
        .filter(Boolean)
        .join("\n");

      if (
        file &&
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        try {
          await navigator.share({
            title: `${displayNames || "Wedding"} Invitation`,
            text: shareText,
            files: [file],
          });
          return;
        } catch (err) {
          if (err instanceof Error && err.name === "AbortError") {
            return;
          }
          // Fall through to download + WhatsApp web link
        }
      }

      if (blob) {
        const url = URL.createObjectURL(blob);
        downloadDataUrlAsPng(url, `${cleanName}.png`);
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        setShareHint("Invitation PNG downloaded — attach it in the WhatsApp window.");
        window.setTimeout(() => setShareHint(null), 6000);
      }

      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    } finally {
      setIsSharingWhatsApp(false);
    }
  }

  async function handleCopyCaption() {
    const caption = [
      `${displayNames || "Our Wedding"} — ${subtitleLine}`,
      muhuratDetails,
      activeHashtag,
    ]
      .filter(Boolean)
      .join("\n");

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

        <div className="flex flex-wrap items-center gap-2">
          {generatedPosterUrl && (
            <div
              role="group"
              aria-label="Canvas display mode"
              className="flex items-center rounded-full border border-border bg-background p-0.5"
            >
              <button
                type="button"
                onClick={() => setViewMode("ai")}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                  viewMode === "ai"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-primary"
                }`}
              >
                AI Poster
              </button>
              <button
                type="button"
                onClick={() => setViewMode("artwork")}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                  viewMode === "artwork"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-primary"
                }`}
              >
                Artwork Only
              </button>
              <button
                type="button"
                onClick={() => setViewMode("template")}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                  viewMode === "template"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-primary"
                }`}
              >
                Template
              </button>
            </div>
          )}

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
      </div>

      <div
        data-tour="studio-design-notes"
        className="flex flex-col gap-1.5 rounded-[12px] border border-border bg-background p-3.5"
      >
        <label
          htmlFor="poster-custom-notes"
          className="text-[12px] font-semibold text-foreground"
        >
          Design notes for poster generation (optional)
        </label>
        <textarea
          id="poster-custom-notes"
          rows={2}
          value={customNotes}
          onChange={(e) => onCustomNotesChange(e.target.value)}
          placeholder="e.g., Include marigold arch border, warm ivory & gold tones, palace courtyard backdrop"
          className="w-full resize-none rounded-[8px] border border-border bg-card px-3 py-2 text-[12px] text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
        />
      </div>

      <div
        data-tour="studio-generate-actions"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
      >
        <button
          type="button"
          onClick={() => {
            setViewMode("ai");
            onGeneratePoster("ceremony");
          }}
          disabled={
            isGeneratingPoster || dailyLimitReached || !coupleNamesInput.trim()
          }
          className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border px-4 py-2.5 text-[12px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
            posterMode === "ceremony"
              ? "border-primary bg-secondary text-primary"
              : "border-border bg-background text-primary hover:bg-secondary/60"
          }`}
        >
          <Sparkles className="size-3.5" />
          <span>Generate {selectedCeremony} Invite</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setViewMode("ai");
            onGeneratePoster("full");
          }}
          disabled={
            isGeneratingPoster || dailyLimitReached || !coupleNamesInput.trim()
          }
          className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-[12px] font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 ${
            posterMode === "full"
              ? "bg-primary text-primary-foreground"
              : "border border-primary bg-primary/90 text-primary-foreground"
          }`}
        >
          <Sparkles className="size-3.5" />
          <span>Generate Entire Event Invitation</span>
        </button>
      </div>

      {dailyLimitReached ? (
        <div className="rounded-[12px] border border-muhurat-border bg-muhurat px-4 py-3 text-[12px] leading-relaxed text-muhurat-foreground">
          You&apos;ve used both of today&apos;s 2 AI poster generations. Fresh
          generations unlock tomorrow — in the meantime, you can still customize
          your details, switch to Template view, or download and share your
          invite.
        </div>
      ) : (
        <p className="text-[12px] font-medium text-muted-foreground tabular-nums">
          {remainingToday} of 2 AI poster{" "}
          {remainingToday === 1 ? "generation" : "generations"} remaining today
        </p>
      )}

      {posterError && (
        <div className="flex items-start gap-2.5 rounded-[12px] border border-muhurat-border bg-muhurat px-4 py-3 text-[12px] text-muhurat-foreground">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <div className="flex flex-col gap-0.5">
            <p className="font-semibold">Cloudflare Poster Generation Notice</p>
            <p className="leading-relaxed">{posterError}</p>
          </div>
        </div>
      )}

      {isGeneratingPoster ? (
        <div className="flex min-h-[440px] w-full flex-col items-center justify-center gap-4 rounded-[16px] border-2 border-muhurat-border bg-background p-8 text-center">
          <div className="flex w-full max-w-[288px] flex-col gap-3">
            <div className="h-8 w-full animate-pulse rounded-[6px] bg-secondary" />
            <div className="mx-auto h-8 w-3/4 animate-pulse rounded-[6px] bg-secondary" />
            <div className="h-8 w-full animate-pulse rounded-[6px] bg-secondary" />
          </div>
          <p className="font-heading text-[22px] text-foreground">
            Designing with Cloudflare Workers AI
          </p>
          <p className="text-[13px] text-muted-foreground">
            Composing your {posterStyle} invitation
            {activeHashtag ? ` with ${activeHashtag}` : ""}
          </p>
        </div>
      ) : showAiComposite && generatedPosterUrl ? (
        <div className="relative flex w-full items-center justify-center overflow-hidden rounded-[16px] border border-muhurat-border">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={generatedPosterUrl}
            alt={`AI wedding backdrop for ${displayNames || "the couple"}`}
            className="h-auto w-full object-contain"
          />
          <div className="absolute inset-0 flex items-center justify-center px-6 py-8 sm:px-16 sm:py-16">
            <div className="flex w-full max-w-[74%] flex-col items-center justify-center gap-1.5 text-center sm:max-w-[330px] sm:gap-3">
              <p className="text-[8px] font-semibold tracking-[0.14em] text-muhurat-foreground uppercase sm:text-[10px] sm:tracking-[0.16em]">
                Together with their families
              </p>

              <h3 className="font-heading text-[18px] font-semibold leading-tight text-foreground sm:text-[26px]">
                {displayNames || "Your Names Here"}
              </h3>

              {activeHashtag && (
                <span className="inline-flex items-center rounded-full border border-muhurat-border bg-muhurat/95 px-2.5 py-0.5 text-[9px] font-medium text-muhurat-foreground sm:px-3 sm:text-[11px]">
                  {activeHashtag}
                </span>
              )}

              <div className="space-y-0.5 text-[10px] font-medium text-primary sm:text-[12px]">
                <p>{subtitleLine}</p>
                {dateCityLine && (
                  <p className="text-[9px] text-muted-foreground tabular-nums sm:text-[11px]">
                    {dateCityLine}
                  </p>
                )}
              </div>

              {muhuratDetails && (
                <div className="mt-0.5 flex max-w-full flex-col items-center gap-0.5 rounded-[10px] border border-muhurat-border/90 bg-muhurat/90 px-2.5 py-1.5 sm:mt-1 sm:px-3 sm:py-2">
                  <span className="text-[8px] font-semibold tracking-wider text-muhurat-foreground uppercase sm:text-[9px]">
                    {muhuratTitle}
                  </span>
                  <span className="text-[9px] font-medium text-foreground tabular-nums sm:text-[11px]">
                    {muhuratDetails}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : showArtworkOnly && generatedPosterUrl ? (
        <div className="flex w-full items-center justify-center overflow-hidden rounded-[16px] border border-border">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={generatedPosterUrl}
            alt={`AI generated wedding artwork for ${displayNames || "the couple"}`}
            className="w-full object-contain"
          />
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
              {displayNames || "Your Names Here"}
            </h3>

            {activeHashtag && (
              <span className="inline-flex items-center rounded-full border border-muhurat-border bg-muhurat px-4 py-1.5 text-[13px] font-medium text-muhurat-foreground">
                {activeHashtag}
              </span>
            )}

            <div
              className={`space-y-1 text-[14px] font-medium ${
                isIvoryStyle ? "text-muted-foreground" : "text-secondary"
              }`}
            >
              <p>{subtitleLine}</p>
              {dateCityLine && <p className="tabular-nums">{dateCityLine}</p>}
            </div>

            {muhuratDetails && (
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
            )}
          </div>
        </div>
      )}

      <div
        data-tour="studio-canvas-share"
        className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
      >
        <button
          type="button"
          onClick={handleShareWhatsApp}
          disabled={isSharingWhatsApp}
          className="inline-flex w-full cursor-pointer items-center justify-center rounded-full bg-success-foreground px-4 py-3 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60 whitespace-nowrap sm:w-auto sm:flex-1"
        >
          {isSharingWhatsApp
            ? "Preparing Invitation..."
            : "Share to WhatsApp (Guest List)"}
        </button>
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

      {shareHint && (
        <p className="rounded-[8px] bg-success px-3.5 py-2 text-[12px] font-medium text-success-foreground">
          {shareHint}
        </p>
      )}

      <p className="text-[12px] font-normal text-muted-foreground">
        {activeHashtag
          ? `Selected hashtag (${activeHashtag}) is embedded in every ceremony and full-event invitation. Auto-copied on IG/FB share.`
          : "Select or add a hashtag to embed it into your invitations and share captions."}
      </p>
    </section>
  );
}
