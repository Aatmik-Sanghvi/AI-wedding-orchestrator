"use client";

import { useRef, useState } from "react";
import { X } from "lucide-react";
import {
  MealType,
  ParsedQuoteDraft,
  SAMPLE_QUOTE_TEXT,
  VenueMenu,
  parseVenueQuoteText,
} from "@/lib/menus";

interface QuoteParserModalProps {
  open: boolean;
  onClose: () => void;
  onSaveMenu: (menu: VenueMenu) => void;
}

export function QuoteParserModal({
  open,
  onClose,
  onSaveMenu,
}: QuoteParserModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [rawText, setRawText] = useState(SAMPLE_QUOTE_TEXT);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [draft, setDraft] = useState<ParsedQuoteDraft>(() =>
    parseVenueQuoteText(SAMPLE_QUOTE_TEXT)
  );
  const [isExtracting, setIsExtracting] = useState(false);

  if (!open) return null;

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    const inferredVenue = file.name.replace(/\.pdf$/i, "").replace(/[-_]/g, " ");
    const nextText = `${inferredVenue}, Jaipur\nDinner · 7–11 pm\n₹2,450 per plate\nStarters: Paneer tikka, Corn chaat\nMains: Dal makhani, Paneer lababdar\nBreads: Butter naan; Rice: Jeera rice\nDesserts: Gulab jamun, Kulfi\nLive: Chaat counter`;
    setRawText(nextText);
    setDraft(parseVenueQuoteText(nextText));
  }

  function handleExtract() {
    setIsExtracting(true);
    setTimeout(() => {
      setDraft(parseVenueQuoteText(rawText));
      setIsExtracting(false);
    }, 250);
  }

  function handleSave() {
    const parsedPrice = Number(draft.pricePerPlate.replace(/[^0-9]/g, "")) || 2200;
    const normalizedCity = draft.city.includes(",")
      ? draft.city
      : `${draft.city}, Rajasthan`;

    const newMenu: VenueMenu = {
      id: `parsed-${Date.now()}`,
      venueName: draft.venueName.trim() || "Custom Banquet Venue",
      city: normalizedCity,
      sublocation: `${draft.city} · Custom uploaded quote`,
      meal: draft.meal,
      serviceHours: draft.serviceHours || "7–11 pm",
      pricePerPlate: parsedPrice,
      guestCapacity: 250,
      dietaryTag: "Pure Veg",
      secondaryTags: ["Custom Quote"],
      isShortlisted: true,
      imageUrl: null,
      plateItems: {
        starters: draft.starters,
        mains: draft.mains,
        breadsAndRice: draft.breadsAndRice,
        desserts: draft.desserts,
        liveCounters: draft.liveCounters,
      },
      footerNote: "Extracted from venue quote · Confirm final inclusions",
      sourceType: "parsed",
    };

    onSaveMenu(newMenu);
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quote-parser-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4"
    >
      <div className="max-h-[92vh] w-full max-w-[828px] overflow-y-auto rounded-[16px] border border-border-subtle bg-card p-6 shadow-[var(--shadow-card)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="quote-parser-title"
              className="font-heading text-[26px] font-normal leading-tight text-foreground"
            >
              Upload a venue quote
            </h2>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Turn a PDF or pasted menu into a plate-by-plate comparison
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quote parser"
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-[8px] border border-border-subtle bg-card text-primary transition-colors hover:bg-background"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="my-5 h-px w-full bg-border-subtle" />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <p className="text-[15px] font-semibold text-primary">
              1 &nbsp;Add your quote
            </p>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-border-strong bg-background p-6 text-center transition-colors hover:bg-secondary/40"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt"
                onChange={handleFileChange}
                className="hidden"
              />
              <span className="text-[15px] font-semibold text-primary">PDF</span>
              <p className="text-[15px] font-semibold text-foreground">
                {uploadedFileName ? uploadedFileName : "Drop a PDF here"}
              </p>
              <p className="text-[12px] text-muted-foreground">
                or choose a file · PDF up to 10 MB
              </p>
              <p className="text-[11px] text-muted-foreground">
                Menu details are reviewed before saving
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="raw-quote-text"
                className="text-[11px] font-medium text-muted-foreground"
              >
                Or paste raw menu text
              </label>
              <textarea
                id="raw-quote-text"
                rows={7}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                className="w-full rounded-[8px] border border-border-subtle bg-background p-3 text-[12px] leading-relaxed text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleExtract}
              disabled={isExtracting}
              className="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-[8px] border border-border-subtle bg-card px-4 text-[13px] font-semibold text-primary transition-colors hover:bg-secondary/50"
            >
              {isExtracting ? "Extracting..." : "Extract menu details"}
            </button>

            <p className="text-[12px] text-muted-foreground">
              AI can miss prices or dishes. Check every field against the
              original quote.
            </p>
          </div>

          <div className="flex flex-col gap-3 rounded-[10px] bg-background p-5">
            <div>
              <p className="text-[15px] font-semibold text-primary">
                2 &nbsp;Review extracted details
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Sample extraction · All fields are editable
              </p>
            </div>

            <div>
              <label
                htmlFor="parsed-venue"
                className="block text-[11px] font-medium text-muted-foreground"
              >
                Venue name
              </label>
              <input
                id="parsed-venue"
                type="text"
                value={draft.venueName}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, venueName: e.target.value }))
                }
                className="mt-1 h-9 w-full rounded-[6px] border border-border-subtle bg-card px-3 text-[13px] text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="parsed-city"
                  className="block text-[11px] font-medium text-muted-foreground"
                >
                  City
                </label>
                <input
                  id="parsed-city"
                  type="text"
                  value={draft.city}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, city: e.target.value }))
                  }
                  className="mt-1 h-9 w-full rounded-[6px] border border-border-subtle bg-card px-3 text-[13px] text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="parsed-price"
                  className="block text-[11px] font-medium text-muted-foreground"
                >
                  Price / plate (₹)
                </label>
                <input
                  id="parsed-price"
                  type="text"
                  value={draft.pricePerPlate}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, pricePerPlate: e.target.value }))
                  }
                  className="mt-1 h-9 w-full rounded-[6px] border border-border-subtle bg-card px-3 text-[13px] text-foreground tabular-nums focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="parsed-meal"
                  className="block text-[11px] font-medium text-muted-foreground"
                >
                  Meal
                </label>
                <select
                  id="parsed-meal"
                  value={draft.meal}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      meal: e.target.value as MealType,
                    }))
                  }
                  className="mt-1 h-9 w-full rounded-[6px] border border-border-subtle bg-card px-2.5 text-[13px] text-foreground focus:border-primary focus:outline-none"
                >
                  <option value="Dinner">Dinner</option>
                  <option value="Lunch">Lunch</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="parsed-hours"
                  className="block text-[11px] font-medium text-muted-foreground"
                >
                  Service hours
                </label>
                <input
                  id="parsed-hours"
                  type="text"
                  value={draft.serviceHours}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, serviceHours: e.target.value }))
                  }
                  className="mt-1 h-9 w-full rounded-[6px] border border-border-subtle bg-card px-3 text-[13px] text-foreground tabular-nums focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <p className="text-[11px] font-medium text-muted-foreground">
                Plate items
              </p>

              <div>
                <p className="text-[10px] font-semibold text-muted-foreground">
                  Starters
                </p>
                <p className="text-[12px] text-foreground">{draft.starters}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-muted-foreground">
                  Mains
                </p>
                <p className="text-[12px] text-foreground">{draft.mains}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-muted-foreground">
                  Breads / Rice
                </p>
                <p className="text-[12px] text-foreground">
                  {draft.breadsAndRice}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-muted-foreground">
                  Desserts
                </p>
                <p className="text-[12px] text-foreground">{draft.desserts}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-muted-foreground">
                  Live Counters
                </p>
                <p className="text-[12px] text-foreground">
                  {draft.liveCounters}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="my-5 h-px w-full bg-border-subtle" />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-[8px] border border-border-subtle bg-card px-5 py-2 text-[13px] font-semibold text-primary transition-colors hover:bg-background"
          >
            Cancel
          </button>

          <div className="flex flex-wrap items-center gap-4">
            <span className="text-[12px] text-muted-foreground">
              I&apos;ve checked the extracted details.
            </span>
            <button
              type="button"
              onClick={handleSave}
              className="cursor-pointer rounded-[8px] bg-primary px-6 py-2 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Save to comparison
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
